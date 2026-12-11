'use client';

import * as React from 'react';

import {
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  tableFeatures,
  useTable
} from '@tanstack/react-table';


import type { ColumnsMenuColumn } from '@proedis/ui/data/columns-menu';
import type { TableSortDirection } from '@proedis/ui/data/table';
import {
  DEFAULT_PAGE_SIZES,
  clampPage,
  compareValues,
  initialState,
  isColumnVisible,
  menuColumns,
  nextSort,
  pageForSize,
  sortDirection,
  sortableValue,
  withColumnVisible
} from './dataTableState';

import type { DataTableColumn, DataTableState, DataTableStateChange, DataTableValue } from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface UseDataTableOptions<Row> {
  /** Every column of the table, those off screen included, in their order */
  readonly columns: readonly DataTableColumn<Row>[];

  /** The rows, all of them: the engine sorts them and cuts the page. `undefined` while they load */
  readonly rows: readonly Row[] | undefined;

  /** What identifies a row, unique in the table: the key of its element, and of its selection later */
  readonly rowKey: (row: Row) => string;

  /** The state, when the caller keeps it: an address, a store. Left out, the engine keeps its own */
  readonly state?: DataTableState;

  /** Where a state kept by the engine starts */
  readonly defaultState?: Partial<DataTableState>;

  /** Every change of the state, with what changed, kept by the caller or not */
  readonly onStateChange?: (state: DataTableState, change: DataTableStateChange) => void;

  /** The sizes of a page offered. Defaults to `25`, `50`, `100` */
  readonly pageSizes?: readonly number[];

  /** Cut the rows into pages. Defaults to `true`; `false` shows them all, in their order */
  readonly paginate?: boolean;
}

/** A row of the page on screen */
export interface DataTableRow<Row> {
  /** Its key, from `rowKey` */
  readonly id: string;

  /** The row as it was given */
  readonly original: Row;
}

/** The props of a `Pagination` run by the engine */
export interface DataTablePagination {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly pageSizes: readonly number[];
  readonly onPageChange: (page: number) => void;
  readonly onPageSizeChange: (size: number) => void;
}

/** The props of a `ColumnsMenu` run by the engine */
export interface DataTableColumnsMenu {
  readonly columns: readonly ColumnsMenuColumn[];
  readonly onVisibilityChange: (key: string, visible: boolean) => void;
  readonly onReset: () => void;
}

/** What the engine gives a table to draw: the rows of the page, the columns on screen, and every handler */
export interface DataTableModel<Row> {
  /** The rows of the page on screen, in their order; empty while they load */
  readonly rows: readonly DataTableRow<Row>[];

  /** The columns on screen, in their order */
  readonly columns: readonly DataTableColumn<Row>[];

  /** The state, the page brought back inside the pages there are */
  readonly state: DataTableState;

  /** How many rows the table holds, on every page */
  readonly total: number;

  /** The rows are loading for the first time */
  readonly loading: boolean;

  /** The direction a column shows in its header; `undefined` for a column that does not sort */
  readonly sortOf: (column: string) => TableSortDirection | undefined;

  /** The press on the header of a column: its next direction */
  readonly toggleSort: (column: string) => void;

  /** Go to a page, from 1 */
  readonly setPage: (page: number) => void;

  /** Another size of a page, the first row on screen kept there */
  readonly setPageSize: (size: number) => void;

  /** Put a column on screen or take it off */
  readonly setColumnVisible: (column: string, visible: boolean) => void;

  /** Every column back to its default */
  readonly resetColumns: () => void;

  /** Ready for a `Pagination` */
  readonly pagination: DataTablePagination;

  /** Ready for a `ColumnsMenu` */
  readonly columnsMenu: DataTableColumnsMenu;
}


/* --------
 * Constants Definition
 * -------- */

const FEATURES = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel   : createSortedRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel()
});

/** The rows as the engine holds them: the row as given, behind one key, so a column reads it through its own `value` */
interface EngineRow<Row> {
  readonly row: Row;
}

const NO_ROWS: readonly never[] = [];


/* --------
 * Hook Definition
 * -------- */

/**
 * The engine of a table, on TanStack Table: the order, the pages and the columns on screen, with
 * nothing drawn. `DataTable` is drawn from it; a page that needs a table of its own draws one from the
 * same model with the parts of `@proedis/ui/data/table`, `Pagination` and `ColumnsMenu`.
 *
 * ```tsx
 * const table = useDataTable({ columns, rows, rowKey: (round) => round.id });
 *
 * <Pagination {...table.pagination} labels={labels} />
 * ```
 *
 * The state is one plain object, kept by the engine or by the caller (`state` with `onStateChange`), and
 * every change comes with what changed. A page past the last one, after the rows shrink, is brought back
 * while rendering, and reaches the caller with the next change. TanStack stays inside: the model is the package's own, so a
 * major of TanStack is not one of this package.
 */
export function useDataTable<Row>(options: UseDataTableOptions<Row>): DataTableModel<Row> {

  // ----
  // Options Deconstruct
  // ----
  const {
    columns,
    rows,
    rowKey,
    state: stateOption,
    defaultState,
    onStateChange,
    pageSizes = DEFAULT_PAGE_SIZES,
    paginate = true
  } = options;


  // ----
  // State
  // ----
  const [ ownState, setOwnState ] = React.useState(() => initialState(pageSizes, defaultState));
  const given = stateOption ?? ownState;
  const total = rows?.length ?? 0;

  /*
   * The page is brought back inside the pages there are while rendering, so a table never draws an empty
   * page. A state the engine keeps is corrected at once, during the render, so the page does not jump back
   * if the rows grow again; a state the caller keeps carries the corrected page with its next change. No
   * effect reports it alone: the correction is worked out again at every render, so a page left too far
   * in a store or an address never shows.
   */
  const page = rows === undefined ? given.page : clampPage(given.page, total, given.pageSize);
  const state: DataTableState = page === given.page ? given : { ...given, page };

  if (stateOption === undefined && page !== ownState.page) {
    setOwnState(state);
  }

  const commit = (next: DataTableState, change: DataTableStateChange): void => {
    if (stateOption === undefined) {
      setOwnState(next);
    }

    onStateChange?.(next, change);
  };


  // ----
  // Engine
  // ----
  const columnHelper = createColumnHelper<typeof FEATURES, EngineRow<Row>>();

  const engineColumns = columnHelper.columns(columns.map((column) => columnHelper.accessor(
    (entry: EngineRow<Row>) => sortableValue(column.value?.(entry.row)),
    {
      id           : column.name,
      enableSorting: column.value !== undefined && column.sortable === true,
      enableHiding : column.hideable !== false,
      sortUndefined: 'last',
      sortFn       : (rowA, rowB, id) => compareValues(
        rowA.getValue(id) as NonNullable<DataTableValue>,
        rowB.getValue(id) as NonNullable<DataTableValue>
      )
    }
  )));

  const visibility = Object.fromEntries(columns.map((column) => [ column.name, isColumnVisible(column, state.columns) ]));

  const table = useTable({
    features                : FEATURES,
    columns                 : engineColumns,
    data                    : (rows ?? NO_ROWS).map((row) => ({ row })),
    getRowId                : (entry: EngineRow<Row>) => rowKey(entry.row),
    state                   : {
      sorting         : state.sort.map((entry) => ({ id: entry.column, desc: entry.direction === 'desc' })),
      pagination      : { pageIndex: paginate ? state.page - 1 : 0, pageSize: paginate ? state.pageSize : Math.max(total, 1) },
      columnVisibility: visibility
    },
    onSortingChange         : () => undefined,
    onPaginationChange      : () => undefined,
    onColumnVisibilityChange: () => undefined,
    autoResetPageIndex      : false
  });

  const columnByName = new Map(columns.map((column) => [ column.name, column ]));

  const pageRows = table.getRowModel().rows.map((row) => ({ id: row.id, original: row.original.row }));

  const shownColumns = table.getVisibleLeafColumns()
    .map((column) => columnByName.get(column.id))
    .filter((column): column is DataTableColumn<Row> => column !== undefined);


  // ----
  // Handlers
  // ----
  const toggleSort = (name: string): void => {
    const column = columnByName.get(name);

    if (column?.sortable !== true) {
      return;
    }

    commit({ ...state, sort: nextSort(state.sort, name, column.sortDescFirst), page: 1 }, 'sort');
  };

  const setPage = (next: number): void => {
    commit({ ...state, page: clampPage(next, total, state.pageSize) }, 'page');
  };

  const setPageSize = (size: number): void => {
    commit({ ...state, pageSize: size, page: pageForSize(state.page, state.pageSize, size) }, 'pageSize');
  };

  const setColumnVisible = (name: string, visible: boolean): void => {
    const column = columnByName.get(name);

    if (column === undefined || column.hideable === false) {
      return;
    }

    commit({ ...state, columns: withColumnVisible(state.columns, column, visible) }, 'columns');
  };

  const resetColumns = (): void => {
    commit({ ...state, columns: {} }, 'columns');
  };


  // ----
  // Model
  // ----
  return {
    rows   : pageRows,
    columns: shownColumns,
    state,
    total,
    loading: rows === undefined,
    sortOf : (name) => {
      const column = columnByName.get(name);

      return column?.sortable === true ? sortDirection(state.sort, name) : undefined;
    },
    toggleSort,
    setPage,
    setPageSize,
    setColumnVisible,
    resetColumns,
    pagination: {
      page            : state.page,
      pageSize        : state.pageSize,
      total,
      pageSizes,
      onPageChange    : setPage,
      onPageSizeChange: setPageSize
    },
    columnsMenu: {
      columns           : menuColumns(columns, state.columns),
      onVisibilityChange: setColumnVisible,
      onReset           : resetColumns
    }
  };

}
