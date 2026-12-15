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
  EMPTY_SELECTION,
  aggregatesOf,
  arrangedColumn,
  clampPage,
  compareValues,
  groupRows,
  initialState,
  isColumnVisible,
  isRowSelected,
  matchesFilters,
  matchesSearch,
  menuColumns,
  moveColumn,
  nextSort,
  orderColumns,
  pageForSize,
  pageSelection,
  placePinned,
  preferencesOf,
  rowsBetween,
  selectionCount,
  setRowsSelected,
  sortableValue,
  sortDirection,
  toggled,
  withColumnVisible,
  withFilter,
  withPin,
  withSearch,
  withWidth
} from './dataTableState';

import type {
  DataTableColumn,
  DataTableFilter,
  DataTableFilterValue,
  DataTablePageSelection,
  DataTablePersistence,
  DataTableRowState,
  DataTableSelection,
  DataTableState,
  DataTableStateChange,
  DataTableValue
} from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface UseDataTableOptions<Row> {
  /** Every column of the table, those off screen included, in their order */
  readonly columns: readonly DataTableColumn<Row>[];

  /**
   * The rows: all of them, which the engine searches, sorts and cuts into pages; or, in `server` mode, the
   * rows of the page, as the server sent them. `undefined` while they load for the first time
   */
  readonly rows: readonly Row[] | undefined;

  /**
   * Who searches, sorts and pages the rows. `client`, the engine, over every row in memory; `server`, the
   * server, which receives the state as its request and sends a page with its `total`. Defaults to `client`
   */
  readonly mode?: 'client' | 'server';

  /** How many rows the server holds for the search, on every page: the count of a `server` table */
  readonly total?: number;

  /** Where the preferences are kept (the order, the size of a page, the columns): read once, written on each change */
  readonly persistence?: DataTablePersistence;

  /**
   * The columns the table is too narrow for, by name: off screen whatever was chosen, and out of reach in
   * the menu. `DataTable` measures them from the `priority` of the columns
   */
  readonly unavailable?: readonly string[];

  /** The totals of the columns, from a server: in `server` mode the engine has the rows of a page alone */
  readonly aggregates?: Readonly<Record<string, number | undefined>>;

  /** The filters of the table: applied in memory, or sent to a server through the state */
  readonly filters?: readonly DataTableFilter<Row>[];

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

  /** Rows can be chosen: every one, or those the function accepts. A disabled row never can */
  readonly selectable?: boolean | ((row: Row) => boolean);

  /** How a row stands apart: its tone, a mark, or disabled */
  readonly rowState?: (row: Row) => DataTableRowState;
}

/** A row of the page on screen */
export interface DataTableRow<Row> {
  /** Its key, from `rowKey` */
  readonly id: string;

  /** The row as it was given */
  readonly original: Row;

  /** How it stands apart, from `rowState` */
  readonly state: DataTableRowState;

  /** It can be chosen */
  readonly selectable: boolean;

  /** It is chosen */
  readonly selected: boolean;

  /** It is open on its detail */
  readonly expanded: boolean;
}

/** A group of rows, by the value of the column they are grouped by */
export interface DataTableGroup {
  readonly key: string;

  /** The value the rows share */
  readonly value: DataTableValue;

  /** How many rows it holds, folded or not */
  readonly count: number;

  /** The totals of its rows, by column */
  readonly aggregates: Readonly<Record<string, number | undefined>>;

  /** It is folded: its rows are hidden */
  readonly collapsed: boolean;
}

/** What the body draws, in order: a group and its rows, or the rows alone when nothing groups them */
export type DataTableEntry<Row> =
  | { readonly kind: 'group'; readonly group: DataTableGroup }
  | { readonly kind: 'row'; readonly row: DataTableRow<Row> };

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
  readonly onMove: (key: string, index: number) => void;
  readonly onPin: (key: string, side: 'start' | 'end' | undefined) => void;
  readonly onReset: () => void;

  /** A person reordered, pinned or resized the columns: the reset has something to undo beyond the boxes */
  readonly modified: boolean;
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

  /** Move a column to a place, `index` counted in the columns as arranged, those off screen included */
  readonly moveColumn: (column: string, index: number) => void;

  /** Pin a column to a side, or free it with `undefined` */
  readonly pinColumn: (column: string, side: 'start' | 'end' | undefined) => void;

  /** Give a column a width in pixels, or give it back its own measures with `undefined` */
  readonly resizeColumn: (column: string, width: number | undefined) => void;

  /** Ready for a `Pagination` */
  readonly pagination: DataTablePagination;

  /** Ready for a `ColumnsMenu` */
  readonly columnsMenu: DataTableColumnsMenu;

  /** How many rows can be chosen, on every page */
  readonly selectableCount: number;

  /** How many rows are chosen, on every page */
  readonly selectedCount: number;

  /** The rows chosen among those in memory, in the order given: on every page, or the page of a server */
  readonly selectedRows: readonly Row[];

  /** What the box of the header shows, for the rows of the page that can be chosen */
  readonly pageSelection: DataTablePageSelection;

  /**
   * Choose a row or leave it. With `extend`, a press with Shift, every row on screen from the last one
   * pressed to this one takes the same state
   */
  readonly selectRow: (id: string, selected: boolean, extend?: boolean) => void;

  /** Choose every row of the page that can be, or leave them */
  readonly selectPage: (selected: boolean) => void;

  /** Choose every row, on every page */
  readonly selectAll: () => void;

  /** Leave every row */
  readonly clearSelection: () => void;

  /** Search a text: the first page, and "every row but" dropped. Commit the text once typed, not on every key */
  readonly setSearch: (search: string) => void;

  /** The groups and the rows of the page, in the order they are drawn */
  readonly entries: readonly DataTableEntry<Row>[];

  /** The column the rows are grouped by, if any: grouped rows are all on one page */
  readonly groupColumn: DataTableColumn<Row> | undefined;

  /** The totals of the columns that have one, over every row the search holds, or the server's */
  readonly aggregates: Readonly<Record<string, number | undefined>>;

  /** Group the rows by a column, or stop with `undefined` */
  readonly setGroup: (column: string | undefined) => void;

  /** Fold a group, or unfold it */
  readonly toggleGroup: (key: string) => void;

  /** Open a row on its detail, or close it */
  readonly toggleExpanded: (id: string) => void;

  /** Set a filter, or clear it with `undefined`: the first page, and "every row but" dropped */
  readonly setFilter: (id: string, value: DataTableFilterValue | undefined) => void;

  /** Clear every filter */
  readonly clearFilters: () => void;

  /** Sort by a column in a direction, or give the rows back in their order with `undefined` */
  readonly setSort: (column: string | undefined, direction?: 'asc' | 'desc') => void;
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

const NO_NAMES: readonly string[] = [];

const NO_FILTERS: readonly never[] = [];

/** The changes of a preference, after which the persistence saves */
const PREFERENCES: readonly DataTableStateChange[] = [ 'sort', 'pageSize', 'columns', 'order', 'pin', 'width', 'group' ];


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
    mode = 'client',
    pageSizes = DEFAULT_PAGE_SIZES,
    paginate = true,
    persistence,
    rowState,
    selectable = false,
    total: totalOption,
    unavailable = NO_NAMES,
    aggregates: serverAggregates,
    filters = NO_FILTERS
  } = options;

  const server = mode === 'server';


  // ----
  // State
  // ----
  const [ ownState, setOwnState ] = React.useState(() => initialState(pageSizes, { ...defaultState, ...persistence?.load() }));

  /** The row a press last chose or left, where a press with Shift starts from */
  const anchorRef = React.useRef<string | undefined>(undefined);
  const given = stateOption ?? ownState;

  /** The rows the search holds: in memory, the engine's search; from a server, the page as it came */
  const found = server
    ? rows ?? NO_ROWS
    : (rows ?? NO_ROWS).filter((row) => (
      matchesSearch(row, columns, given.search) && matchesFilters(row, filters, given.filters, columns)
    ));
  const total = server ? totalOption ?? rows?.length ?? 0 : found.length;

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

    if (persistence !== undefined && PREFERENCES.includes(change)) {
      persistence.save(preferencesOf(next));
    }
  };


  // ----
  // Engine
  // ----
  /**
   * The columns as a person arranged them: in their order, pinned where they were put (those at the start
   * first, at the end last) and at the width they were given
   */
  const arranged = placePinned(orderColumns(columns, state.order).map((column) => arrangedColumn(column, state)));
  const originalByName = new Map(columns.map((column) => [ column.name, column ]));

  /** The column the rows are grouped by: one that has a value, in memory only */
  const groupColumn = server || state.group === undefined
    ? undefined
    : columns.find((column) => column.name === state.group && column.value !== undefined);

  /** Grouped rows follow their group first, then the order chosen, and all stand on one page */
  const sorting = groupColumn === undefined
    ? state.sort
    : [ { column: groupColumn.name, direction: 'asc' as const }, ...state.sort.filter((entry) => entry.column !== groupColumn.name) ];
  const paged = paginate && groupColumn === undefined;

  const columnHelper = createColumnHelper<typeof FEATURES, EngineRow<Row>>();

  const engineColumns = columnHelper.columns(arranged.map((column) => columnHelper.accessor(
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

  const visibility = Object.fromEntries(arranged.map((column) => [
    column.name,
    isColumnVisible(column, state.columns) && !unavailable.includes(column.name)
  ]));

  const table = useTable({
    features                : FEATURES,
    columns                 : engineColumns,
    data                    : found.map((row) => ({ row })),
    getRowId                : (entry: EngineRow<Row>) => rowKey(entry.row),
    state                   : {
      sorting         : sorting.map((entry) => ({ id: entry.column, desc: entry.direction === 'desc' })),
      pagination      : { pageIndex: paged ? state.page - 1 : 0, pageSize: paged ? state.pageSize : Math.max(total, 1) },
      columnVisibility: visibility
    },
    onSortingChange         : () => undefined,
    onPaginationChange      : () => undefined,
    onColumnVisibilityChange: () => undefined,
    manualSorting           : server,
    manualPagination        : server,
    rowCount                : total,
    autoResetPageIndex      : false
  });

  const columnByName = new Map(arranged.map((column) => [ column.name, column ]));

  const canChoose = (row: Row): boolean => {
    if (selectable === false || rowState?.(row).disabled === true) {
      return false;
    }

    return selectable === true || selectable(row);
  };

  /** The rows that can be chosen among those in memory: every row found, or the page of a server */
  const choosable = found.filter(canChoose);
  const chosen = choosable.filter((row) => isRowSelected(state.selection, rowKey(row)));

  const pageRows: DataTableRow<Row>[] = table.getRowModel().rows.map((row) => {
    const original = row.original.row;
    const rowSelectable = canChoose(original);

    return {
      id        : row.id,
      original,
      state     : rowState?.(original) ?? {},
      selectable: rowSelectable,
      selected  : rowSelectable && isRowSelected(state.selection, row.id),
      expanded  : state.expanded?.includes(row.id) ?? false
    };
  });

  const entries: DataTableEntry<Row>[] = groupColumn === undefined
    ? pageRows.map((row) => ({ kind: 'row', row }))
    : groupRows(pageRows, (row) => groupColumn.value?.(row.original)).flatMap((group) => {
      const collapsed = state.collapsed?.includes(group.key) ?? false;
      const header: DataTableEntry<Row> = {
        kind : 'group',
        group: {
          key       : group.key,
          value     : group.value,
          count     : group.rows.length,
          aggregates: aggregatesOf(columns, group.rows.map((row) => row.original)),
          collapsed
        }
      };

      return collapsed ? [ header ] : [ header, ...group.rows.map((row): DataTableEntry<Row> => ({ kind: 'row', row })) ];
    });

  const pageChoosable = pageRows.filter((row) => row.selectable).map((row) => row.id);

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
    commit({ ...state, columns: {}, order: [], pins: {}, widths: {} }, 'columns');
  };

  const moveTo = (name: string, index: number): void => {
    commit({ ...state, order: moveColumn(arranged, name, index) }, 'order');
  };

  const pinColumn = (name: string, side: 'start' | 'end' | undefined): void => {
    const column = originalByName.get(name);

    if (column !== undefined) {
      commit({ ...state, pins: withPin(state.pins, column, side) }, 'pin');
    }
  };

  const resizeColumn = (name: string, width: number | undefined): void => {
    commit({ ...state, widths: withWidth(state.widths, name, width) }, 'width');
  };

  /** A choice of every row but none is no choice: "every row" taken back down to nothing starts over */
  const commitSelection = (selection: DataTableSelection): void => {
    const empty = selection.all && (server
      ? selection.ids.length >= total
      : choosable.every((row) => !isRowSelected(selection, rowKey(row))));

    commit({ ...state, selection: empty ? EMPTY_SELECTION : selection }, 'selection');
  };

  const selectRow = (id: string, selected: boolean, extend = false): void => {
    if (!pageChoosable.includes(id)) {
      return;
    }

    const ids = extend ? rowsBetween(pageChoosable, anchorRef.current, id) : [ id ];

    anchorRef.current = id;
    commitSelection(setRowsSelected(state.selection, ids, selected));
  };

  const selectPage = (selected: boolean): void => {
    commitSelection(setRowsSelected(state.selection, pageChoosable, selected));
  };

  const selectAll = (): void => {
    commitSelection({ all: true, ids: [] });
  };

  const clearSelection = (): void => {
    anchorRef.current = undefined;
    commit({ ...state, selection: EMPTY_SELECTION }, 'selection');
  };

  const toggleGroup = (key: string): void => {
    commit({ ...state, collapsed: toggled(state.collapsed, key) }, 'collapse');
  };

  const toggleExpanded = (id: string): void => {
    commit({ ...state, expanded: toggled(state.expanded, id) }, 'expand');
  };

  const setSearch = (search: string): void => {
    if (search !== state.search) {
      commit(withSearch(state, search), 'search');
    }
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
    moveColumn: moveTo,
    pinColumn,
    resizeColumn,
    pagination: {
      page            : state.page,
      pageSize        : state.pageSize,
      total,
      pageSizes,
      onPageChange    : setPage,
      onPageSizeChange: setPageSize
    },
    columnsMenu: {
      columns           : menuColumns(arranged, state.columns, unavailable),
      onVisibilityChange: setColumnVisible,
      onMove            : moveTo,
      onPin             : pinColumn,
      onReset           : resetColumns,
      modified          : (state.order?.length ?? 0) > 0
        || Object.keys(state.pins ?? {}).length > 0
        || Object.keys(state.widths ?? {}).length > 0
    },
    selectableCount: server ? total : choosable.length,
    selectedCount  : server ? selectionCount(state.selection, total) : chosen.length,
    selectedRows   : chosen,
    pageSelection  : pageSelection(state.selection, pageChoosable),
    selectRow,
    selectPage,
    selectAll,
    clearSelection,
    setSearch,
    entries,
    groupColumn,
    aggregates: server ? serverAggregates ?? {} : aggregatesOf(columns, found),
    setGroup  : (name) => commit({ ...state, group: name, collapsed: [], page: 1 }, 'group'),
    toggleGroup,
    toggleExpanded,
    setFilter  : (id, value) => commit(withFilter(state, id, value), 'filter'),
    clearFilters: () => commit({ ...withFilter(state, '', undefined), filters: {} }, 'filter'),
    setSort    : (name, direction = 'asc') => {
      const column = name === undefined ? undefined : columnByName.get(name);
      const sort = column?.sortable === true ? [ { column: column.name, direction } ] : [];

      commit({ ...state, sort, page: 1 }, 'sort');
    }
  };

}
