import type {
  DataTableColumn,
  DataTableColumnFilter,
  DataTableColumnKind,
  DataTableFilterValue,
  DataTableRange,
  DataTableRowAction,
  DataTableRowActions,
  DataTableSelection,
  DataTableSort,
  DataTableState
} from './dataTableTypes';


/*
 * The rules of the table as pure functions: the engine calls them, the tests read them. Nothing here
 * knows React or TanStack Table.
 */


/* --------
 * Sorting
 * -------- */

/** Dates and numbers start from the most recent and the largest, `boolean` from "yes", the rest ascending */
const DESC_FIRST: Readonly<Partial<Record<DataTableColumnKind, boolean>>> = {
  date    : true,
  datetime: true,
  number  : true,
  boolean : true
};

/** The direction of the first click on a column */
export function firstSortDesc<TData>(column: DataTableColumn<TData>): boolean {
  if (column.kind === 'custom') {
    return column.sortDescFirst ?? false;
  }

  return DESC_FIRST[column.kind] ?? false;
}

function sameSorting(a: readonly DataTableSort[], b: readonly DataTableSort[]): boolean {
  return a.length === b.length && a.every((sort, index) => sort.id === b[index]?.id && sort.desc === b[index]?.desc);
}

/**
 * The order after a click on a sortable header.
 *
 * A plain click: the first in the direction of the kind, the second in the other, the third back to
 * the default order. A column that is the default order already goes from one direction to the other
 * instead of standing still.
 *
 * With Shift the column is added as the second one. Two at most: on a third the first goes and the
 * second moves up. Shift on a column already in the order turns it, then takes it out; an order left
 * empty becomes the default one, because the order is never empty.
 */
export function nextSorting(
  current: readonly DataTableSort[],
  id: string,
  descFirst: boolean,
  multi: boolean,
  defaultSorting: readonly DataTableSort[]
): readonly DataTableSort[] {
  const base = current.length > 0 ? current : defaultSorting;
  const position = base.findIndex((sort) => sort.id === id);
  const existing = position >= 0 ? base[position] : undefined;

  if (!multi) {
    if (!existing) {
      return [ { id, desc: descFirst } ];
    }

    if (existing.desc === descFirst) {
      return [ { id, desc: !descFirst } ];
    }

    const reset = defaultSorting.length > 0 ? defaultSorting : [ { id, desc: descFirst } ];

    /* The default order is the one already on screen: the click would do nothing */
    return sameSorting(reset, [ existing ]) ? [ { id, desc: descFirst } ] : reset;
  }

  if (!existing) {
    return base.length < 2 ? [ ...base, { id, desc: descFirst } ] : [ base[1]!, { id, desc: descFirst } ];
  }

  if (existing.desc === descFirst) {
    return base.map((sort, index) => (index === position ? { id, desc: !descFirst } : sort));
  }

  const rest = base.filter((_, index) => index !== position);

  return rest.length > 0 ? rest : defaultSorting;
}

/** Hiding a sorted column takes it out of the order */
export function withoutHidden(
  sorting: readonly DataTableSort[],
  isVisible: (id: string) => boolean,
  defaultSorting: readonly DataTableSort[]
): readonly DataTableSort[] {
  const visible = sorting.filter((sort) => isVisible(sort.id));

  if (visible.length === sorting.length) {
    return sorting;
  }

  return visible.length > 0 ? visible : defaultSorting.filter((sort) => isVisible(sort.id));
}

/**
 * The order as the server wants it: each column's `sortKey` (or its id) and the direction. The data
 * hook adds the id at the end, so a row never shows up on two pages.
 *
 * ```ts
 * const orderBy = sortingToFields(state.sorting, columns).map(({ desc, field }) => (desc ? `-${field}` : field));
 * ```
 */
export function sortingToFields<TData>(
  sorting: readonly DataTableSort[],
  columns: readonly DataTableColumn<TData>[]
): { field: string; desc: boolean }[] {
  return sorting.map((sort) => {
    const column = columns.find((candidate) => candidate.id === sort.id);

    return { field: column?.sortKey ?? sort.id, desc: sort.desc };
  });
}


/* --------
 * Pages
 * -------- */

/** The last page there is: when the rows drop, a page past it is not there any more */
export function lastPageIndex(rowCount: number, pageSize: number): number {
  return Math.max(0, Math.ceil(rowCount / pageSize) - 1);
}

/** The columns in view by default: a key only for the ones hidden */
export function defaultVisibility<TData>(columns: readonly DataTableColumn<TData>[]): Record<string, boolean> {
  return Object.fromEntries(columns
    .filter((column) => column.defaultHidden && column.kind !== 'code')
    .map((column) => [ column.id, false ]));
}

/** The state a table starts from when neither the page nor a saved one holds it */
export function initialState<TData>(
  columns: readonly DataTableColumn<TData>[],
  defaultSorting: readonly DataTableSort[],
  pageSize: number
): DataTableState {
  return {
    sorting         : defaultSorting,
    pageIndex       : 0,
    pageSize,
    columnVisibility: defaultVisibility(columns),
    columnFilters   : {},
    globalFilter    : ''
  };
}

/** Whether a column is in view: the map first, then its default */
export function isColumnVisible<TData>(column: DataTableColumn<TData>, visibility: Readonly<Record<string, boolean>>): boolean {
  if (column.kind === 'code') {
    return true;
  }

  return visibility[column.id] ?? !column.defaultHidden;
}

/** Whether "Columns" may hide a column: never the code, never one that says so */
export function isColumnLocked<TData>(column: DataTableColumn<TData>): boolean {
  return column.kind === 'code' || column.hideable === false;
}

/** How many columns differ from the default ones, for the badge of "Columns" */
export function changedColumns<TData>(
  columns: readonly DataTableColumn<TData>[],
  visibility: Readonly<Record<string, boolean>>
): number {
  return columns.filter((column) => isColumnVisible(column, visibility) === Boolean(column.defaultHidden)).length;
}


/* --------
 * Filters
 * -------- */

function isRange(value: DataTableFilterValue): value is DataTableRange<number> | DataTableRange<string> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A filter that filters nothing: no text, no option, a range open at both ends */
export function isFilterEmpty(value: DataTableFilterValue | undefined): boolean {
  if (value === undefined || value === '') {
    return true;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  if (isRange(value)) {
    return value.from === undefined && value.to === undefined;
  }

  return false;
}

/** The filters with one changed: an empty value leaves the map, so an empty map is no filter at all */
export function withFilter(
  filters: Readonly<Record<string, DataTableFilterValue>>,
  id: string,
  value: DataTableFilterValue | undefined
): Readonly<Record<string, DataTableFilterValue>> {
  const { [id]: _previous, ...others } = filters;

  return isFilterEmpty(value) ? others : { ...others, [id]: value! };
}

/** Lower case and no accents: "Città" is found by "citta" */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** The day of a date or of an instant, as `2026-11-16`: what a date filter compares */
function dayOf(value: unknown): string | undefined {
  return typeof value === 'string' && value.length >= 10 ? value.slice(0, 10) : undefined;
}

function inRange<T extends number | string>(value: T, range: DataTableRange<T>): boolean {
  return (range.from === undefined || value >= range.from) && (range.to === undefined || value <= range.to);
}

/**
 * Whether a value passes the filter of its column.
 *
 * @param filter - The filter of the column.
 * @param raw - The value the column reads from the row.
 * @param text - The value as the cell shows it, for a text filter.
 * @param value - The value of the filter, never empty.
 */
export function matchesFilter(
  filter: DataTableColumnFilter,
  raw: unknown,
  text: string,
  value: DataTableFilterValue
): boolean {
  switch (filter.kind) {
    case 'text':
      return typeof value === 'string' && normalizeText(text).includes(normalizeText(value.trim()));

    case 'options':
      return Array.isArray(value) && raw !== null && raw !== undefined && value.includes(String(raw));

    case 'boolean':
      return raw === value;

    case 'number':
      return typeof raw === 'number' && isRange(value) && inRange(raw, value as DataTableRange<number>);

    case 'date': {
      const day = dayOf(raw);

      return day !== undefined && isRange(value) && inRange(day, value as DataTableRange<string>);
    }

    default:
      return true;
  }
}

/** How the engine reads a row for the filters: the raw value of a column, and its text as shown */
export interface FilterReader<TData> {
  readonly raw: (column: DataTableColumn<TData>, row: TData) => unknown;
  readonly text: (column: DataTableColumn<TData>, row: TData) => string;
}

/**
 * The rows that pass every filter of the row of filters and the search, for a client table.
 *
 * The search looks in the visible columns only, in their text as shown: a word the user cannot see
 * never finds a row. A filter on a hidden column still applies, since the user set it.
 */
export function filterRows<TData>(
  rows: readonly TData[],
  columns: readonly DataTableColumn<TData>[],
  state: Pick<DataTableState, 'columnFilters' | 'globalFilter' | 'columnVisibility'>,
  reader: FilterReader<TData>
): readonly TData[] {
  const active = columns.filter((column) => column.filter && !isFilterEmpty(state.columnFilters[column.id]));
  const search = normalizeText(state.globalFilter.trim());
  const searched = search === '' ? [] : columns.filter((column) => isColumnVisible(column, state.columnVisibility));

  if (active.length === 0 && search === '') {
    return rows;
  }

  return rows.filter((row) => {
    const passes = active.every((column) => matchesFilter(
      column.filter!,
      reader.raw(column, row),
      reader.text(column, row),
      state.columnFilters[column.id]!
    ));

    return passes && (search === '' || searched.some((column) => normalizeText(reader.text(column, row)).includes(search)));
  });
}

/** How many filters are set, the search included: what "Clear filters" would clear */
export function activeFilterCount(state: Pick<DataTableState, 'columnFilters' | 'globalFilter'>): number {
  return Object.keys(state.columnFilters).length + (state.globalFilter.trim() === '' ? 0 : 1);
}


/* --------
 * Selection
 * -------- */

export const EMPTY_SELECTION: DataTableSelection = { ids: [] };

export function isRowSelected(selection: DataTableSelection, id: string): boolean {
  return selection.all ? !selection.excludedIds.includes(id) : selection.ids.includes(id);
}

/** How many rows are chosen: with every row of the filter, the total less the ones taken out */
export function selectionCount(selection: DataTableSelection, rowCount: number): number {
  return selection.all ? Math.max(0, rowCount - selection.excludedIds.length) : selection.ids.length;
}

export function isSelectionEmpty(selection: DataTableSelection, rowCount: number): boolean {
  return selectionCount(selection, rowCount) === 0;
}

/** Chooses or drops some rows, keeping the others as they were */
export function setRowsSelected(selection: DataTableSelection, ids: readonly string[], selected: boolean): DataTableSelection {
  if (selection.all) {
    const excluded = selected
      ? selection.excludedIds.filter((id) => !ids.includes(id))
      : [ ...selection.excludedIds, ...ids.filter((id) => !selection.excludedIds.includes(id)) ];

    return { all: true, excludedIds: excluded };
  }

  return {
    ids: selected
      ? [ ...selection.ids, ...ids.filter((id) => !selection.ids.includes(id)) ]
      : selection.ids.filter((id) => !ids.includes(id))
  };
}

/** The checkbox of the header: the selectable rows of the page, none, some or all chosen */
export function pageSelectionState(selection: DataTableSelection, pageIds: readonly string[]): 'none' | 'some' | 'all' {
  const chosen = pageIds.filter((id) => isRowSelected(selection, id)).length;

  if (chosen === 0) {
    return 'none';
  }

  return chosen === pageIds.length ? 'all' : 'some';
}

/** The rows between two of the page, both included, in the order on screen */
export function rowsBetween(pageIds: readonly string[], from: string, to: string): string[] {
  const start = pageIds.indexOf(from);
  const end = pageIds.indexOf(to);

  if (start < 0 || end < 0) {
    return [ to ];
  }

  return pageIds.slice(Math.min(start, end), Math.max(start, end) + 1);
}


/* --------
 * Row actions
 * -------- */

/** What a row shows of its actions: the buttons in order (`null` keeps an empty place) and whether the ⋯ follows */
export interface RowActionLayout {
  readonly buttons: readonly (DataTableRowAction | null)[];
  readonly menu: boolean;
}

/**
 * Three controls at most on a row. Every action inline, three or fewer: three buttons and no menu.
 * Otherwise two buttons and the ⋯, which holds every action, the inline ones included.
 */
export function rowActionLayout(spec: DataTableRowActions | null | undefined): RowActionLayout {
  if (!spec || spec.actions.length === 0) {
    return { buttons: [], menu: false };
  }

  const inline = spec.inline ?? [];
  const find = (id: string): DataTableRowAction | null => spec.actions.find((action) => action.id === id) ?? null;
  const everyInline = spec.actions.length <= 3 && spec.actions.every((action) => inline.includes(action.id));

  if (everyInline) {
    return { buttons: inline.slice(0, 3).map(find), menu: false };
  }

  return { buttons: inline.slice(0, 2).map(find), menu: true };
}

/** How many controls a layout takes: the width of the column of the actions is the widest row */
export function rowActionSlots(layout: RowActionLayout): number {
  return layout.buttons.length + (layout.menu ? 1 : 0);
}
