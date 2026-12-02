import { describe, expect, it } from 'vitest';

import {
  EMPTY_SELECTION,
  activeFilterCount,
  changedColumns,
  filterRows,
  isFilterEmpty,
  lastPageIndex,
  matchesFilter,
  nextSorting,
  pageSelectionState,
  rowActionLayout,
  rowActionSlots,
  rowsBetween,
  selectionCount,
  setRowsSelected,
  withFilter,
  withoutHidden
} from './dataTableState';

import type { DataTableColumn, DataTableRowAction } from './dataTableTypes';


/* --------
 * Fixtures
 * -------- */

interface Round {
  code: string;
  town: string;
  bins: number;
  weighed: boolean;
  day: string;
  status: string;
}

const ROUNDS: Round[] = [
  { code: 'RD-1', town: 'Chieri', bins: 120, weighed: true, day: '2026-11-02', status: 'done' },
  { code: 'RD-2', town: 'Città di Castello', bins: 80, weighed: false, day: '2026-11-10T08:30:00Z', status: 'planned' },
  { code: 'RD-3', town: 'Torino', bins: 300, weighed: true, day: '2026-11-20', status: 'planned' }
];

const COLUMNS: DataTableColumn<Round>[] = [
  { id: 'code', header: 'Code', kind: 'code', filter: { kind: 'text' } },
  { id: 'town', header: 'Town', kind: 'text', filter: { kind: 'text' } },
  { id: 'bins', header: 'Bins', kind: 'number', filter: { kind: 'number' } },
  { id: 'weighed', header: 'Weighed', kind: 'boolean', filter: { kind: 'boolean' }, defaultHidden: true },
  { id: 'day', header: 'Day', kind: 'date', filter: { kind: 'date' } },
  { id: 'status', header: 'Status', kind: 'enum', filter: { kind: 'options', options: [] } }
];

const READER = {
  raw : (column: DataTableColumn<Round>, row: Round) => row[column.id as keyof Round],
  text: (column: DataTableColumn<Round>, row: Round) => String(row[column.id as keyof Round])
};

const codes = (rows: readonly Round[]): string[] => rows.map((row) => row.code);

const NO_FILTERS = { columnFilters: {}, globalFilter: '', columnVisibility: {} };


/* --------
 * Sorting
 * -------- */

describe('nextSorting', () => {
  const byDay = [ { id: 'day', desc: true } ];

  it('starts a column in the direction of its kind, turns it, then goes back to the default', () => {
    const first = nextSorting(byDay, 'town', false, false, byDay);
    const second = nextSorting(first, 'town', false, false, byDay);
    const third = nextSorting(second, 'town', false, false, byDay);

    expect(first).toEqual([ { id: 'town', desc: false } ]);
    expect(second).toEqual([ { id: 'town', desc: true } ]);
    expect(third).toEqual(byDay);
  });

  it('never stands still on the column that is the default order', () => {
    const turned = nextSorting(byDay, 'day', true, false, byDay);

    expect(turned).toEqual([ { id: 'day', desc: false } ]);
    expect(nextSorting(turned, 'day', true, false, byDay)).toEqual([ { id: 'day', desc: true } ]);
  });

  it('adds a second column with Shift, and drops the first on a third', () => {
    const two = nextSorting(byDay, 'town', false, true, byDay);
    const three = nextSorting(two, 'bins', true, true, byDay);

    expect(two).toEqual([ { id: 'day', desc: true }, { id: 'town', desc: false } ]);
    expect(three).toEqual([ { id: 'town', desc: false }, { id: 'bins', desc: true } ]);
  });

  it('turns, then takes out a column with Shift, and an empty order becomes the default', () => {
    const turned = nextSorting([ { id: 'town', desc: false } ], 'town', false, true, byDay);

    expect(turned).toEqual([ { id: 'town', desc: true } ]);
    expect(nextSorting(turned, 'town', false, true, byDay)).toEqual(byDay);
  });

  it('takes a hidden column out of the order', () => {
    const sorting = [ { id: 'town', desc: false }, { id: 'bins', desc: true } ];

    expect(withoutHidden(sorting, (id) => id !== 'town', byDay)).toEqual([ { id: 'bins', desc: true } ]);
    expect(withoutHidden(sorting, () => true, byDay)).toBe(sorting);
  });
});


/* --------
 * Pages and columns
 * -------- */

describe('pages and columns', () => {
  it('knows the last page, and page 0 of nothing', () => {
    expect(lastPageIndex(101, 50)).toBe(2);
    expect(lastPageIndex(100, 50)).toBe(1);
    expect(lastPageIndex(0, 50)).toBe(0);
  });

  it('counts the columns that differ from the default', () => {
    expect(changedColumns(COLUMNS, {})).toBe(0);
    expect(changedColumns(COLUMNS, { weighed: true, town: false })).toBe(2);
  });
});


/* --------
 * Filters
 * -------- */

describe('filters', () => {
  it('drops an empty value from the map', () => {
    const one = withFilter({}, 'town', 'chi');

    expect(one).toEqual({ town: 'chi' });
    expect(withFilter(one, 'town', '')).toEqual({});
    expect(withFilter(one, 'bins', {})).toEqual(one);
    expect(withFilter(one, 'status', [])).toEqual(one);
    expect(isFilterEmpty(false)).toBe(false);
  });

  it('matches text without case or accents', () => {
    expect(matchesFilter({ kind: 'text' }, null, 'Città di Castello', 'citta')).toBe(true);
    expect(matchesFilter({ kind: 'text' }, null, 'Torino', ' TOR ')).toBe(true);
    expect(matchesFilter({ kind: 'text' }, null, 'Torino', 'chi')).toBe(false);
  });

  it('matches options, booleans and number ranges with both ends included', () => {
    expect(matchesFilter({ kind: 'options', options: [] }, 'done', '', [ 'done', 'planned' ])).toBe(true);
    expect(matchesFilter({ kind: 'options', options: [] }, null, '', [ 'done' ])).toBe(false);
    expect(matchesFilter({ kind: 'boolean' }, false, '', false)).toBe(true);
    expect(matchesFilter({ kind: 'number' }, 120, '', { from: 120, to: 120 })).toBe(true);
    expect(matchesFilter({ kind: 'number' }, 119, '', { from: 120 })).toBe(false);
  });

  it('matches the day of a date or of an instant', () => {
    expect(matchesFilter({ kind: 'date' }, '2026-11-10T08:30:00Z', '', { from: '2026-11-10', to: '2026-11-10' })).toBe(true);
    expect(matchesFilter({ kind: 'date' }, '2026-11-02', '', { from: '2026-11-03' })).toBe(false);
    expect(matchesFilter({ kind: 'date' }, null, '', { to: '2026-11-03' })).toBe(false);
  });

  it('keeps the rows passing every filter', () => {
    const state = { ...NO_FILTERS, columnFilters: { bins: { from: 100 }, weighed: true } };

    expect(codes(filterRows(ROUNDS, COLUMNS, state, READER))).toEqual([ 'RD-1', 'RD-3' ]);
    expect(filterRows(ROUNDS, COLUMNS, NO_FILTERS, READER)).toBe(ROUNDS);
  });

  it('searches the visible columns only', () => {
    const search = { ...NO_FILTERS, globalFilter: 'true' };

    /* `weighed` is hidden by default: its text is not searched */
    expect(codes(filterRows(ROUNDS, COLUMNS, search, READER))).toEqual([]);
    expect(codes(filterRows(ROUNDS, COLUMNS, { ...search, columnVisibility: { weighed: true } }, READER))).toEqual([ 'RD-1', 'RD-3' ]);
    expect(codes(filterRows(ROUNDS, COLUMNS, { ...NO_FILTERS, globalFilter: 'castello' }, READER))).toEqual([ 'RD-2' ]);
  });

  it('counts the filters set, the search included', () => {
    expect(activeFilterCount({ columnFilters: { town: 'a', bins: { to: 3 } }, globalFilter: ' x ' })).toBe(3);
    expect(activeFilterCount({ columnFilters: {}, globalFilter: '  ' })).toBe(0);
  });
});


/* --------
 * Selection
 * -------- */

describe('selection', () => {
  it('chooses by id, and every row of the filter but a few', () => {
    const some = setRowsSelected(EMPTY_SELECTION, [ 'a', 'b' ], true);
    const all = setRowsSelected({ all: true, excludedIds: [] }, [ 'a' ], false);

    expect(some).toEqual({ ids: [ 'a', 'b' ] });
    expect(selectionCount(all, 10)).toBe(9);
    expect(setRowsSelected(all, [ 'a' ], true)).toEqual({ all: true, excludedIds: [] });
  });

  it('reads the checkbox of the page', () => {
    expect(pageSelectionState({ ids: [] }, [ 'a', 'b' ])).toBe('none');
    expect(pageSelectionState({ ids: [ 'a' ] }, [ 'a', 'b' ])).toBe('some');
    expect(pageSelectionState({ all: true, excludedIds: [] }, [ 'a', 'b' ])).toBe('all');
  });

  it('takes a range in the order on screen', () => {
    expect(rowsBetween([ 'a', 'b', 'c', 'd' ], 'c', 'a')).toEqual([ 'a', 'b', 'c' ]);
    expect(rowsBetween([ 'a', 'b' ], 'x', 'b')).toEqual([ 'b' ]);
  });
});


/* --------
 * Row actions
 * -------- */

describe('row actions', () => {
  const action = (id: string): DataTableRowAction => ({ id, label: id });

  it('shows up to three buttons and no menu when every action is inline', () => {
    const layout = rowActionLayout({ actions: [ action('a'), action('b'), action('c') ], inline: [ 'a', 'b', 'c' ] });

    expect(layout.menu).toBe(false);
    expect(layout.buttons.map((button) => button?.id)).toEqual([ 'a', 'b', 'c' ]);
    expect(rowActionSlots(layout)).toBe(3);
  });

  it('shows two buttons and the menu otherwise', () => {
    const layout = rowActionLayout({ actions: [ action('a'), action('b'), action('c'), action('d') ], inline: [ 'a', 'b', 'c' ] });

    expect(layout.menu).toBe(true);
    expect(layout.buttons.map((button) => button?.id)).toEqual([ 'a', 'b' ]);
    expect(rowActionSlots(layout)).toBe(3);
  });

  it('keeps the place of an inline id with no action, and has nothing for no actions', () => {
    const layout = rowActionLayout({ actions: [ action('a'), action('b') ], inline: [ 'x', 'a' ] });

    expect(layout.buttons).toEqual([ null, action('a') ]);
    expect(layout.menu).toBe(true);
    expect(rowActionLayout(null)).toEqual({ buttons: [], menu: false });
  });
});
