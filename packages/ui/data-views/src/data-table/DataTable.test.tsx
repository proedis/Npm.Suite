import * as React from 'react';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Root } from 'react-dom/client';
import { DataTable } from './DataTable';

import type { DataTableCardLayout } from './DataTableCards';
import type { DataTableColumn } from './dataTableTypes';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface Round { readonly id: string; readonly code: string; readonly driver: string; readonly cancelled?: boolean }

const ROUNDS: readonly Round[] = [
  { id: '1', code: 'RD-001', driver: 'Rossi Mario' },
  { id: '2', code: 'RD-002', driver: 'Bianchi Anna', cancelled: true },
  { id: '3', code: 'RD-003', driver: 'Verdi Luca' }
];

const COLUMNS: readonly DataTableColumn<Round>[] = [
  { name: 'code', header: 'Code', value: (round) => round.code },
  { name: 'driver', header: 'Driver', value: (round) => round.driver }
];

let container: HTMLDivElement;
let root: Root;
let open: ReturnType<typeof vi.fn>;

beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches            : false,
    media              : query,
    addEventListener   : () => undefined,
    removeEventListener: () => undefined
  }));
  vi.stubGlobal('ResizeObserver', class {
    observe = (): void => undefined;

    disconnect = (): void => undefined;
  });

  /** A new tab or window is asked of `window.open`, never followed: jsdom navigates nowhere */
  open = vi.fn();
  vi.stubGlobal('open', open);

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

/** The table of the rounds, every row leading to its page through `go`, the second one cancelled */
function renderRounds(options: {
  went: (id: string) => void;
  opened?: (round: Round) => void;
  cards?: DataTableCardLayout;
}): void {
  const { cards, opened, went } = options;

  render(
    <DataTable
      caption={'Rounds'}
      columns={COLUMNS}
      rows={ROUNDS}
      rowKey={(round) => round.id}
      paginate={false}
      rowState={(round) => ({ disabled: round.cancelled })}
      rowTo={(round) => ({ href: `/rounds/${round.id}`, go: () => went(round.id) })}
      onRowOpen={opened}
      cards={cards === undefined ? undefined : { below: 'always', layout: cards }}
      empty={'No round'}
      labels={{}}
    />
  );
}

/** The body row of a round, by its position */
function rowAt(index: number): HTMLTableRowElement {
  const row = container.querySelectorAll<HTMLTableRowElement>('tbody [data-slot="table-row"]')[index];

  if (!row) {
    throw new Error(`No row at ${index}`);
  }

  return row;
}

/** A press on the second cell of a row, away from its link, with the button and the keys given */
function pressRow(index: number, init: MouseEventInit = {}, type: 'click' | 'auxclick' = 'click'): void {
  const cell = rowAt(index).querySelectorAll('[data-slot="table-cell"]')[1];

  act(() => {
    cell?.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init }));
  });
}


/* --------
 * Tests
 * -------- */

describe('DataTable, rowTo in the table', () => {
  it('makes the first value of every row a link to its address', () => {
    renderRounds({ went: vi.fn() });

    const links = [ ...container.querySelectorAll<HTMLAnchorElement>('a[data-slot="table-row-trigger"]') ];

    expect(links).toHaveLength(3);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([ '/rounds/1', null, '/rounds/3' ]);
    expect(links[0]?.textContent).toBe('RD-001');
  });

  it('follows the link in the page on a plain press anywhere on the row', () => {
    const went = vi.fn();

    renderRounds({ went });
    pressRow(0);

    expect(went).toHaveBeenCalledWith('1');
    expect(open).not.toHaveBeenCalled();
  });

  it('opens a new tab with Ctrl, Cmd or the middle button, and a window with Shift', () => {
    const went = vi.fn();

    renderRounds({ went });
    pressRow(0, { ctrlKey: true });
    pressRow(0, { metaKey: true });
    pressRow(2, { button: 1 }, 'auxclick');
    pressRow(2, { shiftKey: true });

    expect(open.mock.calls).toEqual([
      [ 'http://localhost:3000/rounds/1', '_blank', 'noopener' ],
      [ 'http://localhost:3000/rounds/1', '_blank', 'noopener' ],
      [ 'http://localhost:3000/rounds/3', '_blank', 'noopener' ],
      [ 'http://localhost:3000/rounds/3', '_blank', 'noopener,popup' ]
    ]);
    expect(went).not.toHaveBeenCalled();
  });

  it('opens nothing from a disabled row, its link pointing nowhere', () => {
    const went = vi.fn();

    renderRounds({ went });

    const link = rowAt(1).querySelector<HTMLAnchorElement>('[data-slot="table-row-trigger"]');

    expect(link?.hasAttribute('href')).toBe(false);
    expect(link?.getAttribute('role')).toBe('link');
    expect(link?.getAttribute('aria-disabled')).toBe('true');
    expect(link?.getAttribute('tabindex')).toBe('-1');

    pressRow(1);
    pressRow(1, { ctrlKey: true });
    pressRow(1, { button: 1 }, 'auxclick');
    act(() => link?.click());

    expect(went).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });

  it('follows rowTo and never calls onRowOpen when both are given', () => {
    const went = vi.fn();
    const opened = vi.fn();

    renderRounds({ went, opened });

    expect(container.querySelector('button[data-slot="table-row-trigger"]')).toBeNull();

    pressRow(2);

    expect(went).toHaveBeenCalledWith('3');
    expect(opened).not.toHaveBeenCalled();
  });
});


describe('DataTable, rowTo in the cards', () => {
  it('makes the name of every card a link, and a disabled card a link to nowhere', () => {
    const went = vi.fn();

    renderRounds({ went, cards: 'card' });

    expect(container.querySelector('table')).toBeNull();

    const links = [ ...container.querySelectorAll<HTMLAnchorElement>('a[data-slot="data-table-card-open"]') ];

    expect(links.map((link) => link.getAttribute('href'))).toEqual([ '/rounds/1', null, '/rounds/3' ]);
    expect(links[1]?.getAttribute('role')).toBe('link');
    expect(links[1]?.getAttribute('aria-disabled')).toBe('true');
    expect(links[1]?.getAttribute('tabindex')).toBe('-1');

    act(() => links[1]?.click());

    expect(went).not.toHaveBeenCalled();

    act(() => links[0]?.click());

    expect(went).toHaveBeenCalledWith('1');
  });

  it('opens a disabled item of a list by neither its link nor its button', () => {
    const went = vi.fn();

    renderRounds({ went, cards: 'item' });

    const link = container.querySelectorAll<HTMLAnchorElement>('a[data-slot="data-table-item-open"]')[1];

    expect(link?.hasAttribute('href')).toBe(false);

    act(() => link?.click());

    expect(went).not.toHaveBeenCalled();

    const opened = vi.fn();

    render(
      <DataTable
        caption={'Rounds'}
        columns={COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        paginate={false}
        rowState={(round) => ({ disabled: round.cancelled })}
        onRowOpen={opened}
        cards={{ below: 'always', layout: 'list' }}
        empty={'No round'}
        labels={{}}
      />
    );

    const buttons = [ ...container.querySelectorAll<HTMLButtonElement>('button[data-slot="data-table-card-open"]') ];

    expect(buttons.map((button) => button.disabled)).toEqual([ false, true, false ]);

    act(() => buttons[1]?.click());
    act(() => buttons[2]?.click());

    expect(opened.mock.calls).toEqual([ [ ROUNDS[2] ] ]);
  });
});


describe('DataTable, a refresh', () => {
  const LABELS = { refreshing: 'Updating the rounds' };

  it('veils the rows of a busy table after 200ms, and refuses a press on them at once', () => {
    vi.useFakeTimers();

    try {
      render(<DataTable caption={'Rounds'} columns={COLUMNS} rows={ROUNDS} rowKey={(round) => round.id} paginate={false} busy empty={'None'} labels={LABELS} />);

      const body = container.querySelector('[data-slot=table-body]');
      const veil = container.querySelector('[data-slot=table-busy-row]');

      expect(body?.getAttribute('aria-busy')).toBe('true');
      expect(body?.className).toContain('*:pointer-events-none');
      expect(veil?.hasAttribute('data-visible')).toBe(false);

      act(() => vi.advanceTimersByTime(200));

      expect(veil?.getAttribute('data-visible')).toBe('true');
      expect(container.querySelector('[data-slot=busy-veil-label]')?.textContent).toBe('Updating the rounds');
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('veils the cards of a busy list the same way', () => {
    vi.useFakeTimers();

    try {
      render(
        <DataTable
          caption={'Rounds'}
          columns={COLUMNS}
          rows={ROUNDS}
          rowKey={(round) => round.id}
          paginate={false}
          cards={{ below: 'always', layout: 'item' }}
          busy
          empty={'None'}
          labels={LABELS}
        />
      );

      const compact = container.querySelector('[data-slot=data-table-compact]');

      expect(compact?.className).toContain('*:pointer-events-none');
      expect(compact?.querySelector('[data-slot=busy-veil]')?.hasAttribute('data-visible')).toBe(false);

      act(() => vi.advanceTimersByTime(200));

      expect(compact?.querySelector('[data-slot=busy-veil]')?.getAttribute('data-visible')).toBe('true');
    }
    finally {
      vi.useRealTimers();
    }
  });

  it('draws no veil without labels.refreshing, nor over the bars of a first load', () => {
    render(<DataTable caption={'Rounds'} columns={COLUMNS} rows={ROUNDS} rowKey={(round) => round.id} paginate={false} busy empty={'None'} labels={{}} />);

    expect(container.querySelector('[data-slot=table-busy-row]')).toBeNull();

    render(<DataTable caption={'Rounds'} columns={COLUMNS} rows={undefined} rowKey={(round) => round.id} paginate={false} empty={'None'} labels={LABELS} />);

    expect(container.querySelector('[data-slot=table-busy-row]')).toBeNull();
  });
});


describe('DataTable, the actions of a row', () => {
  const LABELS = { actions: { column: 'Actions', more: 'More', menu: (name: string) => `Actions on ${name}` } };

  /** The fill and the tone of each action of the first row */
  function firstRowActions(): string[] {
    const row = container.querySelector('tbody [data-slot=table-row]');

    return [ ...(row?.querySelectorAll('[data-slot=table-action]') ?? []) ]
      .map((button) => `${button.getAttribute('data-fill')} ${button.getAttribute('data-tone')}`);
  }

  it('takes the fill of the table, the tone of each action, and the fill an action says', () => {
    render(
      <DataTable
        caption={'Rounds'}
        columns={COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        paginate={false}
        rowActions={() => [
          { key: 'edit', label: 'Edit', icon: null, tone: 'primary', onSelect: () => undefined },
          { key: 'open', label: 'Open', icon: null, fill: 'ghost', onSelect: () => undefined },
          { key: 'delete', label: 'Delete', icon: null, tone: 'destructive', onSelect: () => undefined }
        ]}
        rowActionsFill={'soft'}
        empty={'None'}
        labels={LABELS}
      />
    );

    expect(firstRowActions()).toEqual([ 'soft primary', 'ghost muted', 'soft destructive' ]);
  });

  it('keeps ghost and the quiet ink when nothing is said', () => {
    render(
      <DataTable
        caption={'Rounds'}
        columns={COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        paginate={false}
        rowActions={() => [ { key: 'edit', label: 'Edit', icon: null, onSelect: () => undefined } ]}
        empty={'None'}
        labels={LABELS}
      />
    );

    expect(firstRowActions()).toEqual([ 'ghost muted' ]);
  });
});


describe('DataTable, the bar of the choice', () => {
  /** The table of the rounds with boxes, the bar given its words or not, and the first box ticked */
  function renderChosen(bar: boolean): void {
    render(
      <DataTable
        caption={'Rounds'}
        columns={COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        paginate={false}
        selectable
        defaultState={{ selection: { all: false, ids: [ '1' ] } }}
        empty={'None'}
        labels={{
          selection: {
            bar : bar ? { selection: 'Choice', count: (count) => `${count} chosen`, clear: 'Clear', more: 'More' } : undefined,
            page: 'Choose the page',
            row : (name) => `Choose ${name}`
          }
        }}
      />
    );
  }

  it('draws no bar without its words, the boxes still choosing', () => {
    renderChosen(false);

    expect(container.querySelector('[data-slot="selection-bar"]')).toBeNull();
    expect(container.querySelector('[data-slot="selection-bar-anchor"]')).toBeNull();
    expect(rowAt(0).querySelector('[role="checkbox"]')?.getAttribute('aria-checked')).toBe('true');
  });

  it('draws the bar with its words', () => {
    renderChosen(true);

    expect(container.querySelector('[data-slot="selection-bar"]')).not.toBeNull();
  });
});
