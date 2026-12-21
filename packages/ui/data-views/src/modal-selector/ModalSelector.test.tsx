import * as React from 'react';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Root } from 'react-dom/client';

import { ModalSelector } from './ModalSelector';

import type { DataTableColumn, DataTableState } from '../data-table/dataTableTypes';
import type { ModalSelectorLabels, ModalSelectorModeProps, StrictMultipleModalSelectorProps } from './modalSelectorTypes';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface Kind { readonly id: string; readonly code: string; readonly name: string }

const KINDS: readonly Kind[] = Array.from({ length: 6 }, (_, index) => ({
  id  : `k${index + 1}`,
  code: `T-${index + 1}`,
  name: `Type ${index + 1}`
}));

const [ K1, K2, K3, K4 ] = KINDS as [ Kind, Kind, Kind, Kind, Kind, Kind ];

const COLUMNS: readonly DataTableColumn<Kind>[] = [
  { name: 'code', header: 'Code', value: (kind) => kind.code },
  { name: 'name', header: 'Name', value: (kind) => kind.name }
];

const LABELS = {
  caption     : 'Vehicle types',
  dialog      : { close: 'Close', busySubmit: 'Adding' },
  table       : {
    pagination: {
      navigation: 'Pages',
      range     : ({ from, to, total }: { from: number; to: number; total: number }) => `${from}-${to} of ${total}`,
      previous  : 'Previous',
      next      : 'Next',
      first     : 'First',
      last      : 'Last'
    }
  },
  cancel      : 'Cancel',
  selected    : (chosen: number) => `${chosen} chosen`,
  confirmError: 'Not saved',
  selection   : { page: 'Choose the page', row: (name: string) => `Choose ${name}` },
  chosen      : { show: 'Only chosen', all: 'Every row' }
} as unknown as ModalSelectorLabels & Required<Pick<ModalSelectorLabels, 'selection'>>;

const DISCARD = { title: 'Discard the choice?', description: 'Lost', action: 'Discard', cancel: 'Keep', icon: null };

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches            : false,
    media              : query,
    addEventListener   : () => undefined,
    removeEventListener: () => undefined
  }));
  vi.stubGlobal('ResizeObserver', class {
    observe = (): void => undefined;

    unobserve = (): void => undefined;

    disconnect = (): void => undefined;
  });
  vi.stubGlobal('IntersectionObserver', class {
    observe = (): void => undefined;

    unobserve = (): void => undefined;

    disconnect = (): void => undefined;
  });

  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

function render(element: React.ReactNode): void {
  act(() => root.render(element));
}

/** The dialog renders in a portal: everything is looked for in the document */
function find(selector: string): HTMLElement | null {
  return document.body.querySelector<HTMLElement>(selector);
}

function count(): string | undefined {
  return find('[data-slot="modal-selector-count"]')?.textContent ?? undefined;
}

/** The box of a row, by the code of the row */
function boxOf(code: string): HTMLElement {
  const box = find(`[aria-label="Choose ${code}"]`);

  if (!box) {
    throw new Error(`No box for ${code}`);
  }

  return box;
}

function click(element: Element | null): void {
  act(() => {
    element?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
  });
}

/** A press on the second cell of the row of a code, away from its trigger */
function pressRow(code: string): void {
  const rows = [ ...document.body.querySelectorAll('tbody [data-slot="table-row"]') ];
  const row = rows.find((candidate) => candidate.textContent?.includes(code));

  click(row?.querySelectorAll('[data-slot="table-cell"]')[1] ?? null);
}

function confirmButton(): HTMLButtonElement {
  return find('[data-slot="modal-selector-confirm"]') as HTMLButtonElement;
}

function highlighted(): string[] {
  return [ ...document.body.querySelectorAll('tbody [data-slot="table-row"][data-highlighted]') ]
    .map((row) => row.querySelector('[data-slot="table-cell"]')?.textContent ?? '');
}

/** Settles the promises a confirmation waits on */
async function flush(): Promise<void> {
  await act(async () => {
    await Promise.resolve();
  });
}

type MultipleOptions = Partial<StrictMultipleModalSelectorProps<Kind>> & ModalSelectorModeProps;

function multiple(options: MultipleOptions = {}): React.ReactElement {
  return (
    <ModalSelector<Kind>
      multiple
      open
      onOpenChange={() => undefined}
      title={'Add vehicle types'}
      columns={COLUMNS}
      rows={KINDS}
      rowKey={(kind) => kind.id}
      rowName={(kind) => kind.code}
      value={[]}
      onConfirm={() => undefined}
      confirmLabel={(chosen) => `Add ${chosen}`}
      discard={DISCARD}
      empty={'No type'}
      labels={LABELS}
      {...options}
    />
  );
}


/* --------
 * Tests
 * -------- */

describe('ModalSelector, many rows', () => {
  it('opens on the value, counted and ticked, and hands the rows in the order chosen', () => {
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();

    render(multiple({ value: [ K1 ], onConfirm, onOpenChange }));

    expect(boxOf('T-1').getAttribute('aria-checked')).toBe('true');
    expect(count()).toBe('1 chosen');

    click(boxOf('T-3'));

    expect(count()).toBe('2 chosen');

    click(confirmButton());

    expect(onConfirm).toHaveBeenCalledWith([ K1, K3 ]);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('ticks and unticks a row pressed anywhere, its box still ticking it once', () => {
    render(multiple());
    pressRow('T-2');

    expect(boxOf('T-2').getAttribute('aria-checked')).toBe('true');
    expect(count()).toBe('1 chosen');

    click(boxOf('T-2'));

    expect(boxOf('T-2').getAttribute('aria-checked')).toBe('false');
    expect(count()).toBe('0 chosen');

    pressRow('T-2');
    pressRow('T-2');

    expect(count()).toBe('0 chosen');
  });

  it('cannot confirm an empty choice', () => {
    render(multiple());

    expect(confirmButton().disabled).toBe(true);
  });

  it('draws no bar of the table: the footer counts', () => {
    render(multiple({ value: [ K1 ] }));

    expect(find('[data-slot="selection-bar"]')).toBeNull();
  });

  it('closes once a confirmation resolves', async () => {
    const onOpenChange = vi.fn();

    render(multiple({ value: [ K1 ], onOpenChange, onConfirm: () => Promise.resolve() }));
    click(confirmButton());

    expect(onOpenChange).not.toHaveBeenCalled();

    await flush();

    expect(onOpenChange).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('keeps the choice and shows the error when a confirmation rejects', async () => {
    const onOpenChange = vi.fn();

    render(multiple({ value: [ K1 ], onOpenChange, onConfirm: () => Promise.reject(new Error('no')) }));
    click(boxOf('T-2'));
    click(confirmButton());
    await flush();

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Not saved');
    expect(boxOf('T-2').getAttribute('aria-checked')).toBe('true');
    expect(count()).toBe('2 chosen');
  });

  it('asks before closing on a changed choice, and closes at once on an unchanged one', () => {
    const onOpenChange = vi.fn();

    render(multiple({ value: [ K1 ], onOpenChange }));
    click([ ...document.body.querySelectorAll('button') ].find((button) => button.textContent === 'Cancel') ?? null);

    expect(onOpenChange).toHaveBeenCalledWith(false);

    onOpenChange.mockClear();
    click(boxOf('T-2'));
    click([ ...document.body.querySelectorAll('button') ].find((button) => button.textContent === 'Cancel') ?? null);

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(document.body.textContent).toContain('Discard the choice?');
  });

  it('starts again from the value at the next opening', () => {
    render(multiple({ value: [ K1 ] }));
    click(boxOf('T-2'));

    expect(count()).toBe('2 chosen');

    render(multiple({ value: [ K1 ], open: false }));
    render(multiple({ value: [ K1 ] }));

    expect(count()).toBe('1 chosen');
  });

  it('shows the error of loading and its retry inside the dialog', () => {
    const onRetry = vi.fn();

    const labels = { ...LABELS, table: { ...LABELS.table, retry: 'Retry' } };

    render(multiple({ error: 'The types did not load', onRetry, labels }));

    expect(find('[data-slot="data-table-error"]')?.textContent).toContain('The types did not load');

    click([ ...document.body.querySelectorAll('button') ].find((button) => button.textContent === 'Retry') ?? null);

    expect(onRetry).toHaveBeenCalled();
  });
});


describe('ModalSelector, one row', () => {
  interface SingleOptions {
    readonly value?: Kind | null;
    readonly onConfirm?: (kind: Kind) => void;
    readonly onOpenChange?: (open: boolean) => void;
  }

  function single(options: SingleOptions = {}): React.ReactElement {
    return (
      <ModalSelector
        open
        onOpenChange={options.onOpenChange ?? (() => undefined)}
        title={'Choose a type'}
        columns={COLUMNS}
        rows={KINDS}
        rowKey={(kind) => kind.id}
        rowName={(kind) => kind.code}
        value={options.value ?? null}
        onConfirm={options.onConfirm ?? (() => undefined)}
        confirmLabel={() => 'Choose'}
        unavailable={(kind) => (kind.id === 'k4' ? { note: 'Taken', reason: 'Already taken' } : undefined)}
        empty={'No type'}
        labels={LABELS}
      />
    );
  }

  it('chooses the row pressed, marked, and hands it', () => {
    const onConfirm = vi.fn();

    render(single({ onConfirm }));

    expect(confirmButton().disabled).toBe(true);
    expect(find('[role="checkbox"]')).toBeNull();

    pressRow('T-2');

    expect(highlighted()).toEqual([ 'T-2' ]);

    click(confirmButton());

    expect(onConfirm).toHaveBeenCalledWith(K2);
  });

  it('marks the value on opening, and one row alone', () => {
    render(single({ value: K1 }));

    expect(highlighted()).toEqual([ 'T-1' ]);

    pressRow('T-3');

    expect(highlighted()).toEqual([ 'T-3' ]);
  });

  it('closes without asking', () => {
    const onOpenChange = vi.fn();

    render(single({ value: K1, onOpenChange }));
    pressRow('T-3');
    click([ ...document.body.querySelectorAll('button') ].find((button) => button.textContent === 'Cancel') ?? null);

    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('chooses nothing from a row that cannot be chosen', () => {
    render(single());
    pressRow('T-4');

    expect(highlighted()).toEqual([]);
    expect(confirmButton().disabled).toBe(true);
  });
});


describe('ModalSelector, rows that cannot be chosen', () => {
  it('keeps them out of the choice, with the note and the reason', () => {
    const taken = { note: 'Already there', reason: 'Already on the service' };

    render(multiple({ unavailable: (kind) => (kind.id === 'k2' ? taken : undefined) }));

    expect(boxOf('T-2').hasAttribute('data-disabled')).toBe(true);

    click(boxOf('T-2'));
    pressRow('T-2');

    expect(count()).toBe('0 chosen');

    const row = boxOf('T-2').closest('[data-slot="table-row"]');

    expect(row?.querySelector('[data-slot="modal-selector-note"]')?.textContent).toBe('Already there');
    expect(row?.textContent).toContain('Already on the service');
  });

  it('leaves a row of the value choosable', () => {
    render(multiple({ value: [ K2 ], unavailable: () => ({ note: 'Already there', reason: 'Already on the service' }) }));

    expect(boxOf('T-2').getAttribute('aria-checked')).toBe('true');
    expect(boxOf('T-2').hasAttribute('data-disabled')).toBe(false);
    expect(boxOf('T-3').hasAttribute('data-disabled')).toBe(true);
  });
});


describe('ModalSelector, from a server', () => {
  const PAGE_SIZE = 3;

  interface ServerHarnessProps {
    readonly onRequest: (state: DataTableState, change: string) => void;
    readonly onConfirm: (kinds: readonly Kind[]) => void;
  }

  /** A caller keeping the request and answering a page of three at once */
  function ServerHarness(props: ServerHarnessProps): React.ReactNode {
    const [ state, setState ] = React.useState<DataTableState>({
      sort: [], page: 1, pageSize: PAGE_SIZE, columns: {}, selection: { all: false, ids: [] }, search: ''
    });

    return multiple({
      mode         : 'server',
      total        : KINDS.length,
      state,
      rows         : KINDS.slice((state.page - 1) * PAGE_SIZE, state.page * PAGE_SIZE),
      onConfirm    : props.onConfirm,
      onStateChange: (next, change) => {
        props.onRequest(next, change);
        setState(next);
      }
    });
  }

  function nextPage(): void {
    click(find('[data-slot="pagination"] button[aria-label="Next"]'));
  }

  it('keeps a row of page 1 chosen on page 2, and never tells the caller of the choice', () => {
    const onRequest = vi.fn();
    const onConfirm = vi.fn();

    render(<ServerHarness onRequest={onRequest} onConfirm={onConfirm} />);
    click(boxOf('T-1'));

    expect(onRequest).not.toHaveBeenCalled();

    nextPage();

    expect(onRequest).toHaveBeenCalledTimes(1);
    expect(onRequest.mock.calls[0]?.[0]).toMatchObject({ page: 2, selection: { all: false, ids: [] } });
    expect(onRequest.mock.calls[0]?.[1]).toBe('page');
    expect(find('[aria-label="Choose T-1"]')).toBeNull();
    expect(count()).toBe('1 chosen');

    click(boxOf('T-4'));
    click(confirmButton());

    expect(onConfirm).toHaveBeenCalledWith([ K1, K4 ]);
    expect(onRequest).toHaveBeenCalledTimes(1);
  });

  it('shows the rows chosen alone, and every row again when the choice empties', () => {
    render(<ServerHarness onRequest={() => undefined} onConfirm={() => undefined} />);
    click(boxOf('T-1'));
    nextPage();
    click(boxOf('T-4'));
    click(find('[data-slot="modal-selector-show-chosen"]'));

    const codes = (): string[] => [ ...document.body.querySelectorAll('tbody [data-slot="table-row"]') ]
      .map((row) => row.querySelectorAll('[data-slot="table-cell"]')[1]?.textContent ?? '');

    expect(codes()).toEqual([ 'T-1', 'T-4' ]);

    click(boxOf('T-1'));
    click(boxOf('T-4'));

    expect(count()).toBe('0 chosen');
    expect(codes()).toEqual([ 'T-4', 'T-5', 'T-6' ]);
    expect(find('[data-slot="modal-selector-show-chosen"]')?.textContent).toBe('Only chosen');
  });
});
