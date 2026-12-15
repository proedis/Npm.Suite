import * as React from 'react';

import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useDataTable } from './useDataTable';

import type { DataTableColumn } from './dataTableTypes';
import type { DataTableModel, UseDataTableOptions } from './useDataTable';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

interface Harness<Row> {
  readonly result: { current: DataTableModel<Row> };
  readonly rerender: (options: UseDataTableOptions<Row>) => void;
  readonly run: (action: (model: DataTableModel<Row>) => void) => void;
}

const unmounts: (() => void)[] = [];

afterEach(() => {
  unmounts.splice(0).forEach((unmount) => unmount());
});

/** The engine mounted in a component of its own, every change wrapped in `act` */
function mount<Row>(options: UseDataTableOptions<Row>): Harness<Row> {
  const root = createRoot(document.createElement('div'));
  const result = { current: undefined as unknown as DataTableModel<Row> };

  function Probe(props: { options: UseDataTableOptions<Row> }): React.ReactNode {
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
  readonly id: string;
  readonly district: string;
  readonly stops: number | null;
}

const ROUNDS: readonly Round[] = Array.from({ length: 60 }, (_, index) => ({
  id      : `RD-${index + 1}`,
  district: [ 'Santa Rita', 'Borgo Po', 'Aurora' ][index % 3],
  stops   : index === 4 ? null : (index * 7) % 50
}));

const COLUMNS: readonly DataTableColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.id, sortable: true, hideable: false },
  { name: 'district', header: 'District', value: (round) => round.district, sortable: true, groupable: true },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, sortable: true, sortDescFirst: true, aggregate: 'sum' },
  { name: 'note', header: 'Note', cell: () => 'x', defaultVisible: false }
];

const BASE: UseDataTableOptions<Round> = { columns: COLUMNS, rows: ROUNDS, rowKey: (round) => round.id };

const ids = (model: DataTableModel<Round>): string[] => model.rows.map((row) => row.id);


/* --------
 * Tests
 * -------- */

describe('useDataTable', () => {
  it('cuts the first page of the size offered first, the columns at their default', () => {
    const { result } = mount(BASE);

    expect(result.current.rows).toHaveLength(25);
    expect(result.current.total).toBe(60);
    expect(result.current.columns.map((column) => column.name)).toEqual([ 'code', 'district', 'stops' ]);
  });

  it('sorts by a column, text with its numbers by size, and goes back to the first page', () => {
    const { result, run } = mount({ ...BASE, defaultState: { page: 2 } });

    run((model) => model.toggleSort('code'));
    expect(result.current.state.page).toBe(1);
    expect(ids(result.current).slice(0, 3)).toEqual([ 'RD-1', 'RD-2', 'RD-3' ]);

    run((model) => model.toggleSort('code'));
    expect(ids(result.current).slice(0, 2)).toEqual([ 'RD-60', 'RD-59' ]);

    run((model) => model.toggleSort('code'));
    expect(result.current.state.sort).toEqual([]);
  });

  it('puts an empty value last, whichever way the rows go', () => {
    const { result, run } = mount({ ...BASE, paginate: false });

    run((model) => model.toggleSort('stops'));
    expect(result.current.sortOf('stops')).toBe('desc');
    expect(ids(result.current).at(-1)).toBe('RD-5');

    run((model) => model.toggleSort('stops'));
    expect(ids(result.current).at(-1)).toBe('RD-5');
  });

  it('does not sort a column that is not sortable', () => {
    const { result, run } = mount(BASE);

    run((model) => model.toggleSort('note'));
    expect(result.current.sortOf('note')).toBeUndefined();
    expect(result.current.state.sort).toEqual([]);
  });

  it('moves through the pages and keeps the first row on screen when the size changes', () => {
    const { result, run } = mount({ ...BASE, pageSizes: [ 10, 25 ] });

    run((model) => model.setPage(3));
    expect(ids(result.current)[0]).toBe('RD-21');

    run((model) => model.setPageSize(25));
    expect(result.current.state.page).toBe(1);
    expect(ids(result.current)[0]).toBe('RD-1');
  });

  it('brings a page past the last one back, and keeps it there when the rows grow again', () => {
    const { result, run, rerender } = mount(BASE);

    run((model) => model.setPage(3));
    rerender({ ...BASE, rows: ROUNDS.slice(0, 30) });
    expect(result.current.state.page).toBe(2);
    expect(ids(result.current)[0]).toBe('RD-26');

    rerender(BASE);
    expect(result.current.state.page).toBe(2);
  });

  it('puts columns on screen and takes them off, never one that cannot leave', () => {
    const onStateChange = vi.fn();
    const { result, run } = mount({ ...BASE, onStateChange });

    run((model) => model.setColumnVisible('note', true));
    run((model) => model.setColumnVisible('district', false));
    run((model) => model.setColumnVisible('code', false));

    expect(result.current.columns.map((column) => column.name)).toEqual([ 'code', 'stops', 'note' ]);
    expect(result.current.state.columns).toEqual({ note: true, district: false });
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ columns: { note: true, district: false } }), 'columns');

    run((model) => model.columnsMenu.onReset());
    expect(result.current.columns.map((column) => column.name)).toEqual([ 'code', 'district', 'stops' ]);
  });

  it('follows a state kept by the caller, and only reports a change', () => {
    const onStateChange = vi.fn();
    const state = { sort: [], page: 2, pageSize: 10, columns: {}, selection: { all: false, ids: [] }, search: '' };
    const { result, run } = mount({ ...BASE, state, onStateChange });

    expect(ids(result.current)[0]).toBe('RD-11');

    run((model) => model.setPage(3));
    expect(onStateChange).toHaveBeenCalledWith({ ...state, page: 3 }, 'page');
    expect(result.current.state.page).toBe(2);
  });

  it('reports a first load with no rows', () => {
    const { result } = mount({ ...BASE, rows: undefined });

    expect(result.current.loading).toBe(true);
    expect(result.current.rows).toEqual([]);
  });

  it('chooses rows across pages, and every row but some', () => {
    const { result, run } = mount({ ...BASE, selectable: true, pageSizes: [ 10 ] });

    run((model) => model.selectRow('RD-1', true));
    run((model) => model.setPage(2));
    run((model) => model.selectPage(true));
    expect(result.current.selectedCount).toBe(11);
    expect(result.current.pageSelection).toBe('all');

    run((model) => model.selectAll());
    run((model) => model.selectRow('RD-11', false));
    expect(result.current.state.selection).toEqual({ all: true, ids: [ 'RD-11' ] });
    expect(result.current.selectedCount).toBe(59);
    expect(result.current.pageSelection).toBe('some');

    run((model) => model.clearSelection());
    expect(result.current.selectedCount).toBe(0);
  });

  it('extends a choice with Shift through the rows on screen', () => {
    const { result, run } = mount({ ...BASE, selectable: true, pageSizes: [ 10 ] });

    run((model) => model.selectRow('RD-2', true));
    run((model) => model.selectRow('RD-5', true, true));
    expect(result.current.state.selection.ids).toEqual([ 'RD-2', 'RD-3', 'RD-4', 'RD-5' ]);

    // From the last row pressed, RD-5, back to RD-3: the three are left
    run((model) => model.selectRow('RD-3', false, true));
    expect(result.current.state.selection.ids).toEqual([ 'RD-2' ]);
  });

  it('never chooses a disabled row, nor one the function refuses', () => {
    const { result, run } = mount({
      ...BASE,
      selectable: (round) => round.district !== 'Aurora',
      rowState  : (round) => ({ disabled: round.id === 'RD-1', tone: round.stops === null ? 'warning' : 'default' }),
      pageSizes : [ 10 ]
    });

    run((model) => model.selectPage(true));

    // RD-1 is disabled, RD-3, RD-6 and RD-9 are in Aurora
    expect(result.current.selectedCount).toBe(6);
    expect(result.current.rows[0]).toMatchObject({ selectable: false, selected: false, state: { disabled: true } });
    expect(result.current.rows[4].state.tone).toBe('warning');
    expect(result.current.selectableCount).toBe(39);

    run((model) => model.selectRow('RD-1', true));
    expect(result.current.selectedCount).toBe(6);
  });

  it('starts over when every row is left one by one', () => {
    const rows = ROUNDS.slice(0, 2);
    const { result, run } = mount({ ...BASE, rows, selectable: true });

    run((model) => model.selectAll());
    run((model) => model.selectRow('RD-1', false));
    run((model) => model.selectRow('RD-2', false));
    expect(result.current.state.selection).toEqual({ all: false, ids: [] });
  });

  it('searches every column with a value, from the first page, and counts what it finds', () => {
    const { result, run } = mount({ ...BASE, defaultState: { page: 2 } });

    run((model) => model.setSearch('borgo'));
    expect(result.current.state).toMatchObject({ search: 'borgo', page: 1 });
    expect(result.current.total).toBe(20);
    expect(result.current.rows.every((row) => row.original.district === 'Borgo Po')).toBe(true);
  });

  it('takes the page of a server as it comes, and counts the choice from its total', () => {
    const page = ROUNDS.slice(10, 20).reverse();
    const onStateChange = vi.fn();
    const { result, run } = mount({ ...BASE, rows: page, mode: 'server', total: 312, selectable: true, onStateChange });

    expect(ids(result.current)).toEqual(page.map((round) => round.id));
    expect(result.current.total).toBe(312);

    run((model) => model.toggleSort('code'));
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ sort: [ { column: 'code', direction: 'asc' } ] }), 'sort');
    expect(ids(result.current)).toEqual(page.map((round) => round.id));

    run((model) => model.selectAll());
    run((model) => model.selectRow(page[0].id, false));
    expect(result.current.selectedCount).toBe(311);
    expect(result.current.selectableCount).toBe(312);
  });

  it('brings the page of a server back inside its total', () => {
    const { result } = mount({ ...BASE, rows: [], mode: 'server', total: 30, defaultState: { page: 9 } });

    expect(result.current.state.page).toBe(2);
  });

  it('reads the preferences once and writes them on a change of one, never of the page or the search', () => {
    const save = vi.fn();
    const load = vi.fn(() => ({ pageSize: 50, columns: { district: false } }));
    const { result, run } = mount({ ...BASE, persistence: { load, save } });

    expect(result.current.state).toMatchObject({ pageSize: 50, columns: { district: false } });

    run((model) => model.setPage(2));
    run((model) => model.setSearch('aurora'));
    expect(save).not.toHaveBeenCalled();

    run((model) => model.toggleSort('stops'));
    expect(save).toHaveBeenCalledWith({
      sort    : [ { column: 'stops', direction: 'desc' } ],
      pageSize: 50,
      columns : { district: false },
      order   : [],
      pins    : {},
      widths  : {},
      group   : undefined
    });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('moves, pins and resizes columns, and resets them all', () => {
    const onStateChange = vi.fn();
    const { result, run } = mount({ ...BASE, onStateChange });
    const shown = (): string[] => result.current.columns.map((column) => `${column.name}${column.pinned ? `:${column.pinned}` : ''}`);

    run((model) => model.moveColumn('stops', 0));
    expect(shown()).toEqual([ 'stops', 'code', 'district' ]);
    expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ order: [ 'stops', 'code', 'district', 'note' ] }), 'order');

    run((model) => model.pinColumn('district', 'start'));
    expect(shown()).toEqual([ 'district:start', 'stops', 'code' ]);

    run((model) => model.resizeColumn('code', 222.6));
    expect(result.current.columns.find((column) => column.name === 'code')).toMatchObject({ width: 223 });
    expect(result.current.columnsMenu.modified).toBe(true);

    run((model) => model.columnsMenu.onReset());
    expect(shown()).toEqual([ 'code', 'district', 'stops' ]);
    expect(result.current.columnsMenu.modified).toBe(false);
  });

  it('totals every row the search holds, and groups the rows with their totals, every row on one page', () => {
    const { result, run } = mount(BASE);
    const sum = ROUNDS.reduce((total, round) => total + (round.stops ?? 0), 0);

    expect(result.current.aggregates.stops).toBe(sum);

    run((model) => model.setGroup('district'));
    const groups = result.current.entries.filter((entry) => entry.kind === 'group');

    expect(groups.map((entry) => entry.kind === 'group' && entry.group.key)).toEqual([ 'Aurora', 'Borgo Po', 'Santa Rita' ]);
    expect(groups.map((entry) => entry.kind === 'group' && entry.group.count)).toEqual([ 20, 20, 20 ]);
    expect(result.current.entries).toHaveLength(63);

    const aurora = groups[0].kind === 'group' ? groups[0].group : undefined;
    run((model) => model.toggleGroup(aurora?.key ?? ''));
    expect(result.current.entries).toHaveLength(43);
    expect(result.current.entries[0]).toMatchObject({ kind: 'group', group: { key: 'Aurora', collapsed: true } });
  });

  it('opens a row on its detail', () => {
    const { result, run } = mount(BASE);

    run((model) => model.toggleExpanded('RD-2'));
    expect(result.current.rows[1].expanded).toBe(true);
    run((model) => model.toggleExpanded('RD-2'));
    expect(result.current.rows[1].expanded).toBe(false);
  });
});
