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
  { name: 'district', header: 'District', value: (round) => round.district, sortable: true },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, sortable: true, sortDescFirst: true },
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
    const state = { sort: [], page: 2, pageSize: 10, columns: {} };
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
});
