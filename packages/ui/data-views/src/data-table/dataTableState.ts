import * as React from 'react';

import type { ColumnsMenuColumn } from '@proedis/ui/data/columns-menu';
import type { TableSortDirection } from '@proedis/ui/data/table';

import type {
  DataTableCellContent,
  DataTableColumn,
  DataTableSort,
  DataTableState,
  DataTableValue
} from './dataTableTypes';


/* --------
 * Constants Definition
 * -------- */

/** The sizes of a page a table offers when it is given none */
export const DEFAULT_PAGE_SIZES: readonly number[] = [ 25, 50, 100 ];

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
    sort    : defaults?.sort ?? [],
    page    : defaults?.page ?? 1,
    pageSize: defaults?.pageSize ?? pageSizes[0] ?? DEFAULT_PAGE_SIZES[0],
    columns : defaults?.columns ?? {}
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
  choices: DataTableState['columns']
): ColumnsMenuColumn[] {
  return columns.map((column) => ({
    key           : column.name,
    label         : column.header,
    visible       : isColumnVisible(column, choices),
    defaultVisible: column.defaultVisible ?? true,
    hideable      : column.hideable ?? true
  }));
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
