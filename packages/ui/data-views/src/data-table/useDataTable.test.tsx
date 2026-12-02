import * as React from 'react';

import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDataTable } from './useDataTable';

import type { DataTableModel, UseDataTableOptions } from './useDataTable';
import type { DataTableColumn, DataTableState } from './dataTableTypes';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface Harness<TData> {
  readonly result: { current: DataTableModel<TData> };
  readonly rerender: (options: UseDataTableOptions<TData>) => void;
  readonly run: (action: (model: DataTableModel<TData>) => void) => void;
}

const unmounts: (() => void)[] = [];

afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount());
});

/** The engine mounted in a component of its own, with every change wrapped in `act` */
function mount<TData>(options: UseDataTableOptions<TData>): Harness<TData> {
  const root = createRoot(document.createElement('div'));
  const result = { current: undefined as unknown as DataTableModel<TData> };

  function Probe(props: { options: UseDataTableOptions<TData> }): React.ReactNode {
    result.current = useDataTable(props.options);
    return null;
  }

  React.act(() => root.render(<Probe options={options} />));
  unmounts.push(() => React.act(() => root.unmount()));

  return {
    result,
    rerender: (next) => React.act(() => root.render(<Probe options={next} />)),
    run     : (action) => React.act(() => action(result.current))
  };
}


/* --------
 * Fixtures
 * -------- */

interface Round {
  id: string;
  town: string;
  bins: number;
}

const COLUMNS: DataTableColumn<Round>[] = [
  { id: 'id', header: 'Code', kind: 'code', sortable: true },
  { id: 'town', header: 'Town', kind: 'text', sortable: true, filter: { kind: 'text' } },
  { id: 'bins', header: 'Bins', kind: 'number', sortable: true, filter: { kind: 'number' } }
];

const TOWNS = [ 'Chieri', 'Torino', 'Asti', 'Alba', 'Bra' ];

const ROUNDS: Round[] = Array.from({ length: 30 }, (_, index) => ({
  id  : `RD-${String(index + 1).padStart(2, '0')}`,
  town: TOWNS[index % TOWNS.length]!,
  bins: (index + 1) * 10
}));

const BASE: UseDataTableOptions<Round> = {
  columns        : COLUMNS,
  data           : ROUNDS,
  getRowId       : (row) => row.id,
  mode           : 'client',
  pageSizeOptions: [ 10, 25 ]
};

const ids = (model: DataTableModel<Round>): string[] => model.rows.map((row) => row.id);


/* --------
 * Client
 * -------- */

describe('a client table', () => {
  it('pages the rows in memory', () => {
    const table = mount(BASE);

    expect(table.result.current.state.pageSize).toBe(10);
    expect(ids(table.result.current)).toHaveLength(10);
    expect(table.result.current.rowCount).toBe(30);

    table.run((model) => model.setPage(2));

    expect(ids(table.result.current)[0]).toBe('RD-21');
    expect(table.result.current.rows[0]!.index).toBe(20);
  });

  it('sorts in the direction of the kind, and goes back to page 1', () => {
    const table = mount(BASE);

    table.run((model) => model.setPage(1));
    table.run((model) => model.sorting.toggle('bins', false));

    expect(table.result.current.state.pageIndex).toBe(0);
    expect(table.result.current.sorting.direction('bins')).toBe('desc');
    expect(ids(table.result.current)[0]).toBe('RD-30');
  });

  it('filters and searches, back to page 1 and with nothing chosen', () => {
    const table = mount({ ...BASE, selectable: true });

    table.run((model) => model.selection.toggle('RD-01', false));
    table.run((model) => model.setPage(1));
    table.run((model) => model.setColumnFilter('bins', { from: 100, to: 200 }));

    expect(table.result.current.state.pageIndex).toBe(0);
    expect(table.result.current.selection.count).toBe(0);
    expect(table.result.current.rowCount).toBe(11);

    table.run((model) => model.setGlobalFilter('chie'));

    expect(ids(table.result.current)).toEqual([ 'RD-11', 'RD-16' ]);
    expect(table.result.current.activeFilters).toBe(2);

    table.run((model) => model.clearFilters());

    expect(table.result.current.rowCount).toBe(30);
  });

  it('hides a column and takes it out of the order', () => {
    const table = mount({ ...BASE, defaultSorting: [ { id: 'id', desc: false } ] });

    table.run((model) => model.sorting.toggle('town', true));
    table.run((model) => model.setColumnVisible('town', false));

    expect(table.result.current.visibleColumns.map((column) => column.id)).toEqual([ 'id', 'bins' ]);
    expect(table.result.current.state.sorting).toEqual([ { id: 'id', desc: false } ]);
    expect(table.result.current.changedColumns).toBe(1);
  });
});


/* --------
 * State
 * -------- */

describe('the state', () => {
  it('reports every change whole, with what changed', () => {
    const onStateChange = vi.fn();
    const table = mount({ ...BASE, onStateChange });

    table.run((model) => model.setPageSize(25));

    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ pageSize: 25, pageIndex: 0 }), 'pageSize');
  });

  it('follows the slices the page holds and keeps the others', () => {
    const onStateChange = vi.fn();
    const table = mount({ ...BASE, state: { pageIndex: 1 }, onStateChange });

    table.run((model) => model.setPage(2));

    /* Held by the page: nothing moves until the page says so */
    expect(table.result.current.state.pageIndex).toBe(1);
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ pageIndex: 2 }), 'page');

    table.rerender({ ...BASE, state: { pageIndex: 2 }, onStateChange });

    expect(ids(table.result.current)[0]).toBe('RD-21');
  });

  it('brings a page past the last one back, and says so once', () => {
    const onStateChange = vi.fn();
    const state: Partial<DataTableState> = { pageIndex: 2 };
    const table = mount({ ...BASE, state, onStateChange });

    table.rerender({ ...BASE, data: ROUNDS.slice(0, 12), state: { ...state }, onStateChange });
    table.rerender({ ...BASE, data: ROUNDS.slice(0, 12), state: { ...state }, onStateChange });

    expect(table.result.current.state.pageIndex).toBe(1);
    expect(onStateChange.mock.calls.filter(([ , change ]) => change === 'rows')).toEqual([
      [ expect.objectContaining({ pageIndex: 1 }), 'rows' ]
    ]);
  });

  it('starts from page 1 and clears the selection on a new filterKey', () => {
    const onStateChange = vi.fn();
    const onSelectionChange = vi.fn();
    const options = { ...BASE, selectable: true, onStateChange, onSelectionChange };
    const table = mount({ ...options, filterKey: 'a' });

    table.run((model) => model.setPage(1));
    table.run((model) => model.selection.toggle('RD-11', false));
    table.rerender({ ...options, filterKey: 'b' });

    expect(table.result.current.state.pageIndex).toBe(0);
    expect(table.result.current.selection.count).toBe(0);
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ pageIndex: 0 }), 'filters');
    expect(onSelectionChange).toHaveBeenLastCalledWith({ ids: [] });
  });

  it('loads what was saved, and saves every change', () => {
    const save = vi.fn();
    const table = mount({ ...BASE, persistence: { load: () => ({ pageSize: 25, columnVisibility: { bins: false } }), save } });

    expect(table.result.current.state.pageSize).toBe(25);
    expect(table.result.current.visibleColumns).toHaveLength(2);

    table.run((model) => model.setColumnVisible('bins', true));

    expect(save).toHaveBeenLastCalledWith(expect.objectContaining({ columnVisibility: { bins: true } }), 'columnVisibility');
  });
});


/* --------
 * Selection
 * -------- */

describe('the selection', () => {
  it('chooses a range with Shift, in the order on screen', () => {
    const table = mount({ ...BASE, selectable: true });

    table.run((model) => model.selection.toggle('RD-02', false));
    table.run((model) => model.selection.toggle('RD-05', true));

    expect(table.result.current.selection.value).toEqual({ ids: [ 'RD-02', 'RD-03', 'RD-04', 'RD-05' ] });
    expect(table.result.current.selection.pageState).toBe('some');
  });

  it('skips the rows that cannot be chosen, and chooses the page', () => {
    const table = mount({ ...BASE, selectable: true, enableRowSelection: (row) => (row.town === 'Asti' ? 'Closed' : true) });

    table.run((model) => model.selection.togglePage());

    expect(table.result.current.selection.count).toBe(8);
    expect(table.result.current.selection.pageState).toBe('all');
    expect(table.result.current.selection.isSelected('RD-03')).toBe(false);
    expect(table.result.current.selection.reason(ROUNDS[2]!)).toBe('Closed');
  });

  it('keeps every row but a few, and drops an "all" left empty', () => {
    const table = mount({ ...BASE, mode: 'server', data: ROUNDS.slice(0, 10), rowCount: 2, selectable: true });

    table.run((model) => model.selection.selectAll());
    table.run((model) => model.selection.toggle('RD-01', false));

    expect(table.result.current.selection.value).toEqual({ all: true, excludedIds: [ 'RD-01' ] });
    expect(table.result.current.selection.count).toBe(1);

    table.run((model) => model.selection.toggle('RD-02', false));

    expect(table.result.current.selection.value).toEqual({ ids: [] });
  });

  it('chooses nothing when the table is not selectable', () => {
    const table = mount(BASE);

    table.run((model) => model.selection.toggle('RD-01', false));

    expect(table.result.current.selection.count).toBe(0);
    expect(table.result.current.selection.isSelected('RD-01')).toBe(false);
  });
});


/* --------
 * Server
 * -------- */

describe('a server table', () => {
  it('shows the rows as they come and reports the filters', () => {
    const onStateChange = vi.fn();
    const table = mount({ ...BASE, mode: 'server', data: ROUNDS.slice(0, 10), rowCount: 312, onStateChange });

    table.run((model) => model.setColumnFilter('town', 'chieri'));

    expect(table.result.current.rowCount).toBe(312);
    expect(ids(table.result.current)).toHaveLength(10);
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ columnFilters: { town: 'chieri' } }), 'columnFilters');
  });
});
