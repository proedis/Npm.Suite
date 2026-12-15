/**
 * @proedis/data-views/data-table
 *
 * `DataTable`, a table run by its engine, and `useDataTable`, the engine alone, on TanStack Table: the
 * order, the pages and the columns on screen of rows held in memory, drawn with the parts of
 * `@proedis/ui/data/table`, `Pagination` and `ColumnsMenu`.
 */

export * from './DataTable';

export {
  DEFAULT_PAGE_SIZES,
  EMPTY_SELECTION,
  clampPage,
  compareValues,
  isColumnVisible,
  isRowSelected,
  matchesSearch,
  nextSort,
  pageCount,
  pageForSize,
  preferencesOf,
  searchText,
  selectionCount,
  sortDirection
} from './dataTableState';

export * from './useDataTable';

export type * from './dataTableTypes';

export type { DataTableCardLayout } from './DataTableCards';
