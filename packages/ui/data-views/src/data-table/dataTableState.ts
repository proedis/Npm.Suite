import * as React from 'react';

import type { ColumnsMenuColumn } from '@proedis/ui/data/columns-menu';
import type { TableSortDirection } from '@proedis/ui/data/table';

import type { FitCandidate } from './dataTableFit';
import type {
  DataTableAggregate,
  DataTableCellContent,
  DataTableColumn,
  DataTableFilter,
  DataTableFilterValue,
  DataTablePageSelection,
  DataTablePin,
  DataTablePreferences,
  DataTableRowAction,
  DataTableSelection,
  DataTableSort,
  DataTableState,
  DataTableValue
} from './dataTableTypes';


/* --------
 * Constants Definition
 * -------- */

/** The sizes of a page a table offers when it is given none */
export const DEFAULT_PAGE_SIZES: readonly number[] = [ 25, 50, 100 ];

/** No row chosen */
export const EMPTY_SELECTION: DataTableSelection = { all: false, ids: [] };

/** How many actions a row shows as buttons: past it, the first two and a menu of the others */
export const MAX_ROW_ACTIONS = 3;

/** The marks an accent leaves once a text is decomposed: what a search ignores */
const ACCENTS = /\p{Diacritic}/gu;

/** Numbers inside a text in their order (`RD-9` before `RD-10`), and case and accents ignored */
const COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });


/* --------
 * State
 * -------- */

/**
 * The state of a table nobody has touched: no order, the first page, the first size offered, every
 * column at its default. What the caller gives in `defaults` wins.
 */
export function initialState(pageSizes: readonly number[], defaults?: Partial<DataTableState>): DataTableState {
  return {
    sort     : defaults?.sort ?? [],
    page     : defaults?.page ?? 1,
    pageSize : defaults?.pageSize ?? pageSizes[0] ?? DEFAULT_PAGE_SIZES[0],
    columns  : defaults?.columns ?? {},
    selection: defaults?.selection ?? EMPTY_SELECTION,
    search   : defaults?.search ?? ''
  };
}


/* --------
 * Order
 * -------- */

/** The direction a column shows in its header: `none` when the rows follow another column, or none at all */
export function sortDirection(sort: readonly DataTableSort[], column: string): TableSortDirection {
  return sort.find((entry) => entry.column === column)?.direction ?? 'none';
}

/**
 * The order after a press on the header of a column: its first direction, the other, then the order of
 * the rows as given. One column at a time: a press on another column replaces the order.
 */
export function nextSort(sort: readonly DataTableSort[], column: string, descFirst = false): readonly DataTableSort[] {
  const first = descFirst ? 'desc' : 'asc';
  const current = sortDirection(sort, column);

  if (current === 'none') {
    return [ { column, direction: first } ];
  }

  if (current === first) {
    return [ { column, direction: first === 'asc' ? 'desc' : 'asc' } ];
  }

  return [];
}

/**
 * How two values of a column compare, the lowest first: numbers and dates by size, `false` before `true`,
 * text in the order of a person (numbers inside it by size, case and accents ignored). An empty value is
 * not compared here: the engine puts it last whichever way the rows go.
 */
export function compareValues(a: NonNullable<DataTableValue>, b: NonNullable<DataTableValue>): number {
  if (typeof a === 'number' && typeof b === 'number') {
    return a - b;
  }

  if (a instanceof Date && b instanceof Date) {
    return a.getTime() - b.getTime();
  }

  if (typeof a === 'boolean' && typeof b === 'boolean') {
    return Number(a) - Number(b);
  }

  return COLLATOR.compare(String(a), String(b));
}

/** The value a column sorts by: an empty one, an empty text included, is `undefined`, which goes last */
export function sortableValue(value: DataTableValue): NonNullable<DataTableValue> | undefined {
  if (value === null || value === undefined || value === '') {
    return undefined;
  }

  if (value instanceof Date && Number.isNaN(value.getTime())) {
    return undefined;
  }

  return value;
}


/* --------
 * Pages
 * -------- */

/** How many pages the rows fill: one at least, so an empty table is on its first page */
export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

/** The page brought back inside the pages there are: after a deletion, or a search that leaves fewer rows */
export function clampPage(page: number, total: number, pageSize: number): number {
  return Math.min(Math.max(1, Math.floor(page)), pageCount(total, pageSize));
}

/** The page that keeps the first row on screen when the size of a page changes */
export function pageForSize(page: number, previousSize: number, nextSize: number): number {
  return Math.floor(((page - 1) * previousSize) / nextSize) + 1;
}


/* --------
 * Columns
 * -------- */

/** Whether a column is on screen: the choice of a person, else its default; one that cannot leave always is */
export function isColumnVisible<Row>(column: DataTableColumn<Row>, choices: DataTableState['columns']): boolean {
  if (column.hideable === false) {
    return true;
  }

  return choices[column.name] ?? column.defaultVisible ?? true;
}

/**
 * The choices after a column is put on screen or taken off. A choice equal to the default is dropped, so
 * the state names only what a person changed: a column added in a later release keeps its default in a
 * state saved before it.
 */
export function withColumnVisible<Row>(
  choices: DataTableState['columns'],
  column: DataTableColumn<Row>,
  visible: boolean
): DataTableState['columns'] {
  const { [column.name]: _previous, ...others } = choices;

  return visible === (column.defaultVisible ?? true) ? others : { ...others, [column.name]: visible };
}

/** The columns as the menu of the columns lists them, in the order of the table */
export function menuColumns<Row>(
  columns: readonly DataTableColumn<Row>[],
  choices: DataTableState['columns'],
  unavailable: readonly string[] = []
): ColumnsMenuColumn[] {
  return columns.map((column) => ({
    key           : column.name,
    label         : column.header,
    visible       : isColumnVisible(column, choices),
    defaultVisible: column.defaultVisible ?? true,
    hideable      : column.hideable ?? true,
    available     : !unavailable.includes(column.name),
    pinned        : column.pinned
  }));
}

/** The columns that may leave a table too narrow for them: on screen by choice, with a priority, allowed to leave */
export function fitCandidates<Row>(
  columns: readonly DataTableColumn<Row>[],
  choices: DataTableState['columns']
): FitCandidate[] {
  return columns
    .filter((column) => column.priority !== undefined && column.hideable !== false && isColumnVisible(column, choices))
    .map((column) => ({ name: column.name, priority: column.priority ?? 0 }));
}


/* --------
 * Cells
 * -------- */

/** Whether what a `cell` returned is the content of an item rather than a node to render */
export function isCellContent(value: React.ReactNode | DataTableCellContent): value is DataTableCellContent {
  return typeof value === 'object'
    && value !== null
    && !React.isValidElement(value)
    && !(Symbol.iterator in value)
    && 'title' in value;
}

/**
 * What a cell shows of a value when its column has no `cell`: a text or a number as it is. A date or a
 * boolean has no form that fits every application, so its column draws it with `cell`.
 */
export function valueText(value: DataTableValue): string | undefined {
  return typeof value === 'string' || typeof value === 'number' ? String(value) : undefined;
}


/* --------
 * Selection
 * -------- */

/** Whether a row is chosen */
export function isRowSelected(selection: DataTableSelection, id: string): boolean {
  return selection.ids.includes(id) !== selection.all;
}

/**
 * The choice after rows are chosen or left: added to the rows chosen, or, with every row chosen, taken
 * off the rows left out
 */
export function setRowsSelected(selection: DataTableSelection, ids: readonly string[], selected: boolean): DataTableSelection {
  const adding = selected !== selection.all;
  const next = adding
    ? [ ...selection.ids, ...ids.filter((id) => !selection.ids.includes(id)) ]
    : selection.ids.filter((id) => !ids.includes(id));

  return { all: selection.all, ids: next };
}

/**
 * How many rows are chosen of a total: the rows named, or the total less the rows left out. On a server
 * the total is the server's; in memory it is the rows that can be chosen, so the count is exact.
 */
export function selectionCount(selection: DataTableSelection, total: number): number {
  return selection.all ? Math.max(0, total - selection.ids.length) : selection.ids.length;
}

/** What the box of the header shows, for the rows of a page that can be chosen */
export function pageSelection(selection: DataTableSelection, ids: readonly string[]): DataTablePageSelection {
  const chosen = ids.filter((id) => isRowSelected(selection, id)).length;

  if (chosen === 0) {
    return 'none';
  }

  return chosen === ids.length ? 'all' : 'some';
}

/**
 * The rows from one to the other, both included, in the order on screen: what a press with Shift reaches.
 * A row no longer on screen reaches the one pressed alone.
 */
export function rowsBetween(ids: readonly string[], from: string | undefined, to: string): readonly string[] {
  const start = from === undefined ? -1 : ids.indexOf(from);
  const end = ids.indexOf(to);

  if (start === -1 || end === -1) {
    return end === -1 ? [] : [ to ];
  }

  return ids.slice(Math.min(start, end), Math.max(start, end) + 1);
}


/* --------
 * Actions
 * -------- */

/** The actions of a row as they are drawn: up to three as buttons, or the first two and a menu of the rest */
export function rowActionLayout(actions: readonly DataTableRowAction[]): {
  readonly shown: readonly DataTableRowAction[];
  readonly more: readonly DataTableRowAction[];
} {
  if (actions.length <= MAX_ROW_ACTIONS) {
    return { shown: actions, more: [] };
  }

  return { shown: actions.slice(0, MAX_ROW_ACTIONS - 1), more: actions.slice(MAX_ROW_ACTIONS - 1) };
}


/* --------
 * Search
 * -------- */

/** A text as a search compares it: no accents, no case, no space around it */
export function searchText(text: string): string {
  return text.normalize('NFD').replace(ACCENTS, '').toLowerCase().trim();
}

/**
 * Whether a row holds the text searched, in the value of any column that has one, on screen or not: a
 * code is found even with its column off. A text or a number counts; a date or a boolean has no text of
 * its own. An empty search holds every row.
 */
export function matchesSearch<Row>(row: Row, columns: readonly DataTableColumn<Row>[], search: string): boolean {
  const term = searchText(search);

  if (term === '') {
    return true;
  }

  return columns.some((column) => {
    const value = column.value?.(row);

    return (typeof value === 'string' || typeof value === 'number') && searchText(String(value)).includes(term);
  });
}

/**
 * The state after a new search: the first page, and no longer "every row but", which meant the rows of
 * the search before. A choice by key stays, since its rows are the same rows whatever is searched.
 */
export function withSearch(state: DataTableState, search: string): DataTableState {
  return {
    ...state,
    search,
    page     : 1,
    selection: state.selection.all ? EMPTY_SELECTION : state.selection
  };
}


/* --------
 * Preferences
 * -------- */

/** The part of the state that is kept: the order, the size of a page, the columns. Never the page, the choice or the search */
export function preferencesOf(state: DataTableState): DataTablePreferences {
  return {
    sort    : state.sort,
    pageSize: state.pageSize,
    columns : state.columns,
    order   : state.order ?? [],
    pins    : state.pins ?? {},
    widths  : state.widths ?? {},
    group   : state.group
  };
}


/* --------
 * Arrangement
 * -------- */

/**
 * The columns in the order a person gave them. Those named come first, in that order; a column not named
 * goes right after the column before it by default, or first when none is, so a column added in a later
 * release lands where it was written. A name no column has is skipped.
 */
export function orderColumns<Column extends { readonly name: string }>(
  columns: readonly Column[],
  order: readonly string[] | undefined
): Column[] {
  if (order === undefined || order.length === 0) {
    return [ ...columns ];
  }

  const byName = new Map(columns.map((column) => [ column.name, column ]));
  const result = order.flatMap((name) => byName.get(name) ?? []);

  columns.forEach((column, index) => {
    if (result.includes(column)) {
      return;
    }

    const previous = columns.slice(0, index).reverse().find((candidate) => result.includes(candidate));

    result.splice(previous === undefined ? 0 : result.indexOf(previous) + 1, 0, column);
  });

  return result;
}

/** The order after a column moves to a place, `index` counted in the columns as arranged */
export function moveColumn(arranged: readonly { readonly name: string }[], name: string, index: number): string[] {
  const names = arranged.map((column) => column.name).filter((candidate) => candidate !== name);
  const at = Math.min(Math.max(0, index), names.length);

  if (names.length === arranged.length) {
    return arranged.map((column) => column.name);
  }

  names.splice(at, 0, name);

  return names;
}

/** The side a column is pinned to: the choice of a person, else its own */
export function pinOf<Row>(column: DataTableColumn<Row>, pins: DataTableState['pins']): 'start' | 'end' | undefined {
  const chosen = pins?.[column.name];

  if (chosen === undefined) {
    return column.pinned;
  }

  return chosen === 'none' ? undefined : chosen;
}

/** The pins after a column is pinned to a side or freed. A choice equal to the default is dropped */
export function withPin<Row>(
  pins: DataTableState['pins'],
  column: DataTableColumn<Row>,
  side: 'start' | 'end' | undefined
): Readonly<Record<string, DataTablePin>> {
  const { [column.name]: _previous, ...others } = pins ?? {};

  return side === column.pinned ? others : { ...others, [column.name]: side ?? 'none' };
}

/** The columns pinned at the start first, then the free ones, then those pinned at the end, each group in its order */
export function placePinned<Column extends { readonly pinned?: 'start' | 'end' }>(columns: readonly Column[]): Column[] {
  return [
    ...columns.filter((column) => column.pinned === 'start'),
    ...columns.filter((column) => column.pinned === undefined),
    ...columns.filter((column) => column.pinned === 'end')
  ];
}

/** The widths after a column takes one, or goes back to its own measures with `undefined` */
export function withWidth(
  widths: DataTableState['widths'],
  name: string,
  width: number | undefined
): Readonly<Record<string, number>> {
  const { [name]: _previous, ...others } = widths ?? {};

  return width === undefined ? others : { ...others, [name]: Math.round(width) };
}

/**
 * A column as the table draws it: pinned where a person put it, and at the width a person gave it, which
 * replaces its measures and makes a growing column a fixed one
 */
export function arrangedColumn<Row>(column: DataTableColumn<Row>, state: Pick<DataTableState, 'pins' | 'widths'>): DataTableColumn<Row> {
  const pinned = pinOf(column, state.pins);
  const width = state.widths?.[column.name];

  if (width === undefined) {
    return pinned === column.pinned ? column : { ...column, pinned };
  }

  return { ...column, pinned, width, minWidth: undefined, maxWidth: undefined, grow: undefined } as DataTableColumn<Row>;
}


/* --------
 * Totals and groups
 * -------- */

/**
 * The total of the values of a column: added up, their mean, the least, the largest, or how many are
 * given. Only numbers count, an empty value never; `undefined` when none is there to total, `0` for a
 * count of nothing.
 */
export function aggregateValues(kind: DataTableAggregate, values: readonly DataTableValue[]): number | undefined {
  const given = values.filter((value) => sortableValue(value) !== undefined);

  if (kind === 'count') {
    return given.length;
  }

  const numbers = given.filter((value): value is number => typeof value === 'number');

  if (numbers.length === 0) {
    return undefined;
  }

  switch (kind) {
    case 'sum':
      return numbers.reduce((sum, value) => sum + value, 0);

    case 'average':
      return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;

    case 'min':
      return Math.min(...numbers);

    default:
      return Math.max(...numbers);
  }
}

/** The totals of every column that has one, over some rows */
export function aggregatesOf<Row>(
  columns: readonly DataTableColumn<Row>[],
  rows: readonly Row[]
): Record<string, number | undefined> {
  return Object.fromEntries(columns
    .filter((column) => column.aggregate !== undefined && column.value !== undefined)
    .map((column) => [ column.name, aggregateValues(column.aggregate ?? 'sum', rows.map((row) => column.value?.(row))) ]));
}

/** The key of the group a value belongs to: an empty value is a group of its own, keyed by the empty text */
export function groupKey(value: DataTableValue): string {
  const given = sortableValue(value);

  return given === undefined ? '' : given instanceof Date ? given.toISOString() : String(given);
}

/** The rows in their groups, in the order they come: a group for each value, its first row where it starts */
export function groupRows<Row>(
  rows: readonly Row[],
  read: (row: Row) => DataTableValue
): { key: string; value: DataTableValue; rows: Row[] }[] {
  const groups = new Map<string, { key: string; value: DataTableValue; rows: Row[] }>();

  for (const row of rows) {
    const value = read(row);
    const key = groupKey(value);
    const group = groups.get(key);

    if (group === undefined) {
      groups.set(key, { key, value, rows: [ row ] });
    }
    else {
      group.rows.push(row);
    }
  }

  return [ ...groups.values() ];
}

/** A list of keys with one taken out if it was in, or put in if it was not */
export function toggled(keys: readonly string[] | undefined, key: string): string[] {
  const list = keys ?? [];

  return list.includes(key) ? list.filter((candidate) => candidate !== key) : [ ...list, key ];
}


/* --------
 * Filters
 * -------- */

/** Whether a filter holds a value: a list with something chosen, a period with at least one end */
export function isFilterSet(value: DataTableFilterValue | undefined): boolean {
  if (value === undefined || value === '') {
    return false;
  }

  if (typeof value === 'string') {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length > 0;
  }

  const range = value as { readonly from: string | null; readonly to: string | null };

  return range.from !== null || range.to !== null;
}

/** The day of a value, `YYYY-MM-DD`, for a filter of days: a date in its local day, a text as it starts */
export function dayOf(value: DataTableValue): string | undefined {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return undefined;
    }

    const pad = (part: number): string => String(part).padStart(2, '0');

    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
  }

  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value) ? value.slice(0, 10) : undefined;
}

/**
 * Whether a row holds every filter set: a list by the text of its value (a boolean reads `true` or
 * `false`), a period by the day of its value, its ends included
 */
export function matchesFilters<Row>(
  row: Row,
  filters: readonly DataTableFilter<Row>[],
  values: DataTableState['filters'],
  columns: readonly DataTableColumn<Row>[]
): boolean {
  return filters.every((filter) => {
    const value = values?.[filter.id];

    if (!isFilterSet(value)) {
      return true;
    }

    const read = filter.read ?? columns.find((column) => column.name === filter.id)?.value;
    const given = read?.(row);

    if (filter.kind === 'date') {
      const day = dayOf(given);
      const range = value as { readonly from: string | null; readonly to: string | null };

      return day !== undefined && (range.from === null || day >= range.from) && (range.to === null || day <= range.to);
    }

    const text = given === null || given === undefined ? '' : String(given);

    return Array.isArray(value) ? value.includes(text) : text === value;
  });
}

/**
 * The state after a filter changes: the first page, and no longer "every row but", which meant the rows
 * of the filters before. A value that holds nothing leaves the state
 */
export function withFilter(state: DataTableState, id: string, value: DataTableFilterValue | undefined): DataTableState {
  const { [id]: _previous, ...others } = state.filters ?? {};

  return {
    ...state,
    filters  : isFilterSet(value) && value !== undefined ? { ...others, [id]: value } : others,
    page     : 1,
    selection: state.selection.all ? EMPTY_SELECTION : state.selection
  };
}
