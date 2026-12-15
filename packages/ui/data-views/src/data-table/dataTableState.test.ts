import * as React from 'react';

import { describe, expect, it } from 'vitest';

import {
  EMPTY_SELECTION,
  aggregateValues,
  dayOf,
  isFilterSet,
  matchesFilters,
  withFilter,
  arrangedColumn,
  groupKey,
  groupRows,
  toggled,
  clampPage,
  moveColumn,
  orderColumns,
  pinOf,
  placePinned,
  withPin,
  withWidth,
  matchesSearch,
  preferencesOf,
  searchText,
  withSearch,
  compareValues,
  initialState,
  isCellContent,
  isColumnVisible,
  menuColumns,
  nextSort,
  pageCount,
  pageForSize,
  pageSelection,
  rowActionLayout,
  rowsBetween,
  selectionCount,
  setRowsSelected,
  isRowSelected,
  sortDirection,
  sortableValue,
  valueText,
  withColumnVisible
} from './dataTableState';

import type { DataTableColumn, DataTableRowAction } from './dataTableTypes';


/* --------
 * Fixtures
 * -------- */

interface Round {
  readonly code: string;
  readonly vehicle: string;
}

const CODE: DataTableColumn<Round> = { name: 'code', header: 'Round', value: (row) => row.code, hideable: false };

const DISTRICT: DataTableColumn<Round> = { name: 'district', header: 'District', value: () => 'Santa Rita' };

const VEHICLE: DataTableColumn<Round> = { name: 'vehicle', header: 'Vehicle', value: (row) => row.vehicle, defaultVisible: false };


/* --------
 * Tests
 * -------- */

describe('initialState', () => {
  it('starts with no order, on the first page, at the first size offered', () => {
    expect(initialState([ 50, 100 ])).toEqual({ sort: [], page: 1, pageSize: 50, columns: {}, selection: EMPTY_SELECTION, search: '' });
  });

  it('takes what the caller gives', () => {
    expect(initialState([ 50 ], { page: 3, pageSize: 10 })).toMatchObject({ page: 3, pageSize: 10 });
  });

  it('falls back on the default sizes when given none', () => {
    expect(initialState([]).pageSize).toBe(25);
  });
});

describe('nextSort', () => {
  it('cycles a column through ascending, descending and the order as given', () => {
    const first = nextSort([], 'code');
    const second = nextSort(first, 'code');

    expect(first).toEqual([ { column: 'code', direction: 'asc' } ]);
    expect(second).toEqual([ { column: 'code', direction: 'desc' } ]);
    expect(nextSort(second, 'code')).toEqual([]);
  });

  it('starts from the highest value on a column that asks for it', () => {
    const first = nextSort([], 'date', true);

    expect(first).toEqual([ { column: 'date', direction: 'desc' } ]);
    expect(nextSort(first, 'date', true)).toEqual([ { column: 'date', direction: 'asc' } ]);
  });

  it('replaces the order with another column', () => {
    expect(nextSort([ { column: 'code', direction: 'desc' } ], 'district')).toEqual([ { column: 'district', direction: 'asc' } ]);
  });

  it('reports none for a column the rows do not follow', () => {
    expect(sortDirection([ { column: 'code', direction: 'desc' } ], 'district')).toBe('none');
  });
});

describe('compareValues', () => {
  it('reads numbers inside a text by size', () => {
    expect([ 'RD-10', 'RD-9', 'rd-1' ].sort(compareValues)).toEqual([ 'rd-1', 'RD-9', 'RD-10' ]);
  });

  it('compares numbers, dates and booleans by value', () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues(new Date('2026-12-11'), new Date('2026-01-01'))).toBeGreaterThan(0);
    expect(compareValues(false, true)).toBeLessThan(0);
  });

  it('turns an empty value into undefined, an invalid date included', () => {
    expect(sortableValue('')).toBeUndefined();
    expect(sortableValue(null)).toBeUndefined();
    expect(sortableValue(new Date('nope'))).toBeUndefined();
    expect(sortableValue(0)).toBe(0);
    expect(sortableValue(false)).toBe(false);
  });
});

describe('pages', () => {
  it('counts one page at least', () => {
    expect(pageCount(0, 25)).toBe(1);
    expect(pageCount(26, 25)).toBe(2);
  });

  it('brings a page back inside the pages there are', () => {
    expect(clampPage(5, 30, 25)).toBe(2);
    expect(clampPage(0, 30, 25)).toBe(1);
    expect(clampPage(2, 30, 25)).toBe(2);
  });

  it('keeps the first row on screen when the size changes', () => {
    // Rows 51 to 75 on page 3 of 25: row 51 is on page 2 of 50, and on page 6 of 10
    expect(pageForSize(3, 25, 50)).toBe(2);
    expect(pageForSize(3, 25, 10)).toBe(6);
    expect(pageForSize(1, 25, 100)).toBe(1);
  });
});

describe('columns', () => {
  it('reads the choice of a person, then the default', () => {
    expect(isColumnVisible(VEHICLE, {})).toBe(false);
    expect(isColumnVisible(VEHICLE, { vehicle: true })).toBe(true);
    expect(isColumnVisible(DISTRICT, { district: false })).toBe(false);
  });

  it('keeps on screen a column that cannot leave, whatever the state says', () => {
    expect(isColumnVisible(CODE, { code: false })).toBe(true);
  });

  it('names only the columns off their default', () => {
    const shown = withColumnVisible({}, VEHICLE, true);

    expect(shown).toEqual({ vehicle: true });
    expect(withColumnVisible(shown, VEHICLE, false)).toEqual({});
    expect(withColumnVisible({}, DISTRICT, false)).toEqual({ district: false });
  });

  it('lists every column for the menu, in the order of the table', () => {
    expect(menuColumns([ CODE, DISTRICT, VEHICLE ], { district: false })).toEqual([
      { key: 'code', label: 'Round', visible: true, defaultVisible: true, hideable: false, available: true },
      { key: 'district', label: 'District', visible: false, defaultVisible: true, hideable: true, available: true },
      { key: 'vehicle', label: 'Vehicle', visible: false, defaultVisible: false, hideable: true, available: true }
    ]);
  });
});

describe('cells', () => {
  it('tells the content of an item from a node', () => {
    expect(isCellContent({ title: 'Santa Rita' })).toBe(true);
    expect(isCellContent(React.createElement('b', null, 'x'))).toBe(false);
    expect(isCellContent([ 'a', 'b' ])).toBe(false);
    expect(isCellContent('text')).toBe(false);
    expect(isCellContent(null)).toBe(false);
  });

  it('shows a text or a number as it is, and leaves the rest to the column', () => {
    expect(valueText('RD-1')).toBe('RD-1');
    expect(valueText(42)).toBe('42');
    expect(valueText(new Date())).toBeUndefined();
    expect(valueText(true)).toBeUndefined();
  });
});

describe('selection', () => {
  it('chooses and leaves rows by key', () => {
    const chosen = setRowsSelected(EMPTY_SELECTION, [ 'a', 'b' ], true);

    expect(chosen).toEqual({ all: false, ids: [ 'a', 'b' ] });
    expect(setRowsSelected(chosen, [ 'a', 'c' ], true).ids).toEqual([ 'a', 'b', 'c' ]);
    expect(setRowsSelected(chosen, [ 'a' ], false).ids).toEqual([ 'b' ]);
  });

  it('keeps every row but the ones left out', () => {
    const every = setRowsSelected({ all: true, ids: [] }, [ 'a' ], false);

    expect(every).toEqual({ all: true, ids: [ 'a' ] });
    expect(isRowSelected(every, 'a')).toBe(false);
    expect(isRowSelected(every, 'z')).toBe(true);
    expect(setRowsSelected(every, [ 'a' ], true)).toEqual({ all: true, ids: [] });
  });

  it('counts the rows named, or the total less the ones left out', () => {
    expect(selectionCount({ all: false, ids: [ 'a', 'b' ] }, 312)).toBe(2);
    expect(selectionCount({ all: true, ids: [ 'a', 'b' ] }, 312)).toBe(310);
    expect(selectionCount({ all: true, ids: [ 'a', 'b' ] }, 1)).toBe(0);
  });

  it('tells what the box of the header shows', () => {
    expect(pageSelection(EMPTY_SELECTION, [ 'a', 'b' ])).toBe('none');
    expect(pageSelection({ all: false, ids: [ 'a' ] }, [ 'a', 'b' ])).toBe('some');
    expect(pageSelection({ all: true, ids: [ 'x' ] }, [ 'a', 'b' ])).toBe('all');
    expect(pageSelection(EMPTY_SELECTION, [])).toBe('none');
  });

  it('reaches the rows between two, in the order on screen', () => {
    const ids = [ 'a', 'b', 'c', 'd' ];

    expect(rowsBetween(ids, 'b', 'd')).toEqual([ 'b', 'c', 'd' ]);
    expect(rowsBetween(ids, 'd', 'b')).toEqual([ 'b', 'c', 'd' ]);
    expect(rowsBetween(ids, undefined, 'c')).toEqual([ 'c' ]);
    expect(rowsBetween(ids, 'gone', 'c')).toEqual([ 'c' ]);
  });
});

describe('rowActionLayout', () => {
  const action = (key: string): DataTableRowAction => ({ key, label: key, icon: null, onSelect: () => undefined });

  it('shows up to three actions as buttons', () => {
    const three = [ action('a'), action('b'), action('c') ];

    expect(rowActionLayout(three)).toEqual({ shown: three, more: [] });
  });

  it('shows two and a menu of the others past three', () => {
    const layout = rowActionLayout([ action('a'), action('b'), action('c'), action('d') ]);

    expect(layout.shown.map((entry) => entry.key)).toEqual([ 'a', 'b' ]);
    expect(layout.more.map((entry) => entry.key)).toEqual([ 'c', 'd' ]);
  });
});

describe('search', () => {
  it('ignores accents, case and the space around', () => {
    expect(searchText('  Mirafiorì NORD ')).toBe('mirafiori nord');
  });

  it('finds a row by any column with a value, a number included, and none by a cell alone', () => {
    const round: Round = { code: 'RD-24017', vehicle: 'FX-764-NZ' };
    const columns: DataTableColumn<Round>[] = [ CODE, VEHICLE, { name: 'n', header: 'N', value: () => 42 }, { name: 'x', header: 'X', cell: () => 'hidden' } ];

    expect(matchesSearch(round, columns, 'fx-764')).toBe(true);
    expect(matchesSearch(round, columns, '42')).toBe(true);
    expect(matchesSearch(round, columns, 'hidden')).toBe(false);
    expect(matchesSearch(round, columns, '  ')).toBe(true);
  });

  it('goes back to the first page, and drops every row but, never a choice by key', () => {
    const state = { sort: [], page: 4, pageSize: 25, columns: {}, search: '', selection: { all: true, ids: [ 'a' ] } };

    expect(withSearch(state, 'aurora')).toMatchObject({ search: 'aurora', page: 1, selection: EMPTY_SELECTION });
    expect(withSearch({ ...state, selection: { all: false, ids: [ 'a' ] } }, 'x').selection).toEqual({ all: false, ids: [ 'a' ] });
  });
});

describe('preferencesOf', () => {
  it('keeps the order, the size and the columns, never the page, the choice or the search', () => {
    const state = { sort: [ { column: 'code', direction: 'asc' as const } ], page: 4, pageSize: 50, columns: { a: false }, search: 'x', selection: EMPTY_SELECTION };

    expect(preferencesOf(state)).toEqual({
      sort    : state.sort,
      pageSize: 50,
      columns : { a: false },
      order   : [],
      pins    : {},
      widths  : {},
      group   : undefined
    });
  });
});

describe('arrangement', () => {
  const named = (...names: string[]): { name: string }[] => names.map((name) => ({ name }));
  const names = (columns: readonly { name: string }[]): string[] => columns.map((column) => column.name);

  it('orders the columns named, and puts a new one after the column before it by default', () => {
    expect(names(orderColumns(named('a', 'b', 'c', 'd'), [ 'c', 'a', 'b' ]))).toEqual([ 'c', 'd', 'a', 'b' ]);
    expect(names(orderColumns(named('a', 'b', 'c'), [ 'c', 'b' ]))).toEqual([ 'a', 'c', 'b' ]);
    expect(names(orderColumns(named('a', 'b'), [ 'gone', 'b', 'a' ]))).toEqual([ 'b', 'a' ]);
    expect(names(orderColumns(named('a', 'b'), undefined))).toEqual([ 'a', 'b' ]);
  });

  it('moves a column to a place, within the bounds', () => {
    expect(moveColumn(named('a', 'b', 'c'), 'a', 2)).toEqual([ 'b', 'c', 'a' ]);
    expect(moveColumn(named('a', 'b', 'c'), 'c', 0)).toEqual([ 'c', 'a', 'b' ]);
    expect(moveColumn(named('a', 'b', 'c'), 'b', 9)).toEqual([ 'a', 'c', 'b' ]);
    expect(moveColumn(named('a', 'b'), 'x', 0)).toEqual([ 'a', 'b' ]);
  });

  it('pins a column where a person put it, and frees one pinned by default', () => {
    const pinned: DataTableColumn<Round> = { ...CODE, pinned: 'start' };

    expect(pinOf(DISTRICT, { district: 'end' })).toBe('end');
    expect(pinOf(pinned, { code: 'none' })).toBeUndefined();
    expect(pinOf(pinned, {})).toBe('start');
    expect(withPin({}, pinned, undefined)).toEqual({ code: 'none' });
    expect(withPin({ code: 'none' }, pinned, 'start')).toEqual({});
    expect(withPin({}, DISTRICT, 'end')).toEqual({ district: 'end' });
  });

  it('puts the columns pinned at the start first and those at the end last', () => {
    const columns = [ { name: 'a' }, { name: 'b', pinned: 'end' as const }, { name: 'c', pinned: 'start' as const }, { name: 'd' } ];

    expect(names(placePinned(columns))).toEqual([ 'c', 'a', 'd', 'b' ]);
  });

  it('gives a column a width of its own, which replaces its measures', () => {
    const growing: DataTableColumn<Round> = { name: 'g', header: 'G', value: () => 1, grow: true, minWidth: 120 };

    expect(withWidth({}, 'g', 180.4)).toEqual({ g: 180 });
    expect(withWidth({ g: 180 }, 'g', undefined)).toEqual({});
    expect(arrangedColumn(growing, { widths: { g: 200 } })).toMatchObject({ width: 200, grow: undefined, minWidth: undefined });
    expect(arrangedColumn(growing, {})).toBe(growing);
  });
});

describe('totals and groups', () => {
  it('totals the numbers of a column, never an empty value', () => {
    const values = [ 2, null, 4, '', 6 ];

    expect(aggregateValues('sum', values)).toBe(12);
    expect(aggregateValues('average', values)).toBe(4);
    expect(aggregateValues('min', values)).toBe(2);
    expect(aggregateValues('max', values)).toBe(6);
    expect(aggregateValues('count', values)).toBe(3);
    expect(aggregateValues('sum', [ null, 'text' ])).toBeUndefined();
    expect(aggregateValues('count', [])).toBe(0);
  });

  it('groups rows by value in the order they come, the empty value a group of its own', () => {
    const groups = groupRows([ 'a', 'b', 'a', '', 'b' ], (value) => value);

    expect(groups.map((group) => [ group.key, group.rows.length ])).toEqual([ [ 'a', 2 ], [ 'b', 2 ], [ '', 1 ] ]);
    expect(groupKey(new Date('2026-12-15T00:00:00Z'))).toBe('2026-12-15T00:00:00.000Z');
    expect(groupKey(null)).toBe('');
  });

  it('toggles a key in a list', () => {
    expect(toggled(undefined, 'a')).toEqual([ 'a' ]);
    expect(toggled([ 'a', 'b' ], 'a')).toEqual([ 'b' ]);
  });
});

describe('filters', () => {
  interface Trip { readonly status: string; readonly electric: boolean; readonly day: Date }

  const columns: DataTableColumn<Trip>[] = [ { name: 'status', header: 'State', value: (trip) => trip.status } ];
  const filters = [
    { id: 'status', label: 'State', kind: 'list' as const, multiple: true, options: [] },
    { id: 'electric', label: 'Electric', kind: 'list' as const, options: [], read: (trip: Trip) => trip.electric },
    { id: 'day', label: 'Day', kind: 'date' as const, read: (trip: Trip) => trip.day }
  ];
  const trip: Trip = { status: 'late', electric: true, day: new Date(2026, 11, 10, 15) };

  it('tells a filter that holds a value', () => {
    expect(isFilterSet(undefined)).toBe(false);
    expect(isFilterSet([])).toBe(false);
    expect(isFilterSet({ from: null, to: null })).toBe(false);
    expect(isFilterSet({ from: '2026-12-01', to: null })).toBe(true);
    expect(isFilterSet('true')).toBe(true);
  });

  it('reads the day of a date in its local day, and of a text as it starts', () => {
    expect(dayOf(new Date(2026, 11, 10, 23, 30))).toBe('2026-12-10');
    expect(dayOf('2026-12-10T08:00:00Z')).toBe('2026-12-10');
    expect(dayOf('soon')).toBeUndefined();
  });

  it('keeps a row that holds every filter set, its ends included', () => {
    expect(matchesFilters(trip, filters, { status: [ 'late', 'running' ], electric: 'true' }, columns)).toBe(true);
    expect(matchesFilters(trip, filters, { status: [ 'planned' ] }, columns)).toBe(false);
    expect(matchesFilters(trip, filters, { electric: 'false' }, columns)).toBe(false);
    expect(matchesFilters(trip, filters, { day: { from: '2026-12-10', to: '2026-12-10' } }, columns)).toBe(true);
    expect(matchesFilters(trip, filters, { day: { from: '2026-12-11', to: null } }, columns)).toBe(false);
  });

  it('goes back to the first page when a filter changes, and drops a value that holds nothing', () => {
    const state = { ...initialState([ 25 ]), page: 4, filters: { status: [ 'late' ] } };

    expect(withFilter(state, 'electric', 'true')).toMatchObject({ page: 1, filters: { status: [ 'late' ], electric: 'true' } });
    expect(withFilter(state, 'status', []).filters).toEqual({});
  });
});
