import * as React from 'react';

import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Root } from 'react-dom/client';
import { DataList } from './DataList';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface Customer { readonly id: string; readonly name: string; readonly code: string }

const CUSTOMERS: readonly Customer[] = [
  { id: '1', name: 'Rossi Mario', code: 'C-001' },
  { id: '2', name: 'Bianchi Anna', code: 'C-002' },
  { id: '3', name: 'Verdi Luca', code: 'C-003' }
];

/** The observers of the end of the list, so a test can say the end came into view */
const ends: (() => void)[] = [];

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

    disconnect = (): void => undefined;
  });
  vi.stubGlobal('IntersectionObserver', class {
    private readonly _callback: (entries: { isIntersecting: boolean }[]) => void;

    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      this._callback = callback;
      ends.push(() => this._callback([ { isIntersecting: true } ]));
    }

    observe = (): void => undefined;

    disconnect = (): void => undefined;
  });

  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  ends.splice(0);
  vi.unstubAllGlobals();
});

function render(element: React.ReactNode): void {
  act(() => root.render(element));
}


/* --------
 * Tests
 * -------- */

describe('DataList', () => {
  const fields = [ { name: 'name', header: 'Name', value: (customer: Customer) => customer.name, sortable: true } ];

  it('draws every row as an item of one list named by its caption, and opens a row from its item', () => {
    const opened = vi.fn();

    render(
      <DataList
        caption={'Customers'}
        fields={fields}
        item={(customer) => ({ title: customer.name, description: customer.code })}
        rows={CUSTOMERS}
        rowKey={(customer) => customer.id}
        paginate={false}
        onRowOpen={opened}
        empty={'No customer'}
        labels={{}}
      />
    );

    const list = container.querySelector('[data-slot="data-table-item-list"]');

    expect(list?.getAttribute('aria-label')).toBe('Customers');
    expect(list?.querySelectorAll('[data-slot="data-table-item-row"]')).toHaveLength(3);
    expect(container.querySelector('table')).toBeNull();
    expect(container.querySelector('[data-slot="heading-description"]')?.textContent).toBe('C-001');

    act(() => container.querySelector<HTMLButtonElement>('[data-slot="data-table-item-open"]')?.click());

    expect(opened).toHaveBeenCalledWith(CUSTOMERS[0]);
  });

  it('makes every item a link with rowTo, its plain press handed to the destination', () => {
    const went = vi.fn();

    render(
      <DataList
        caption={'Customers'}
        fields={fields}
        item={(customer) => ({ title: customer.name })}
        rows={CUSTOMERS}
        rowKey={(customer) => customer.id}
        paginate={false}
        rowTo={(customer) => ({ href: `/customers/${customer.id}`, go: () => went(customer.id) })}
        empty={'No customer'}
        labels={{}}
      />
    );

    const links = [ ...container.querySelectorAll<HTMLAnchorElement>('a[data-slot="data-table-item-open"]') ];

    expect(links.map((link) => link.getAttribute('href'))).toEqual([ '/customers/1', '/customers/2', '/customers/3' ]);

    act(() => links[1]?.click());

    expect(went).toHaveBeenCalledWith('2');
  });

  it('asks for more when the end nears the view, and draws bars while more come', () => {
    const more = vi.fn();

    render(
      <DataList
        caption={'Customers'}
        fields={fields}
        item={(customer) => ({ title: customer.name })}
        rows={CUSTOMERS}
        rowKey={(customer) => customer.id}
        paginate={false}
        onEndReached={more}
        loadingMore
        empty={'No customer'}
        labels={{}}
      />
    );

    expect(container.querySelectorAll('[data-slot="skeleton"]')).toHaveLength(2);

    act(() => ends.at(-1)?.());

    expect(more).toHaveBeenCalledTimes(1);
  });
});
