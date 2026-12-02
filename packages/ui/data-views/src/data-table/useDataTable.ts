'use client';

import * as React from 'react';

import {
  columnVisibilityFeature,
  createColumnHelper,
  createPaginatedRowModel,
  createSortedRowModel,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric as sortAlphanumeric,
  sortFn_basic as sortBasic,
  sortFn_text as sortText,
  tableFeatures,
  useTable
} from '@tanstack/react-table';

import { cellText, readCellValue, sortValue } from './dataTableCells';
import { useDataTableFormats } from './dataTableFormats';
import {
  EMPTY_SELECTION,
  activeFilterCount,
  changedColumns,
  defaultVisibility,
  filterRows,
  firstSortDesc,
  initialState,
  isColumnVisible,
  isRowSelected,
  lastPageIndex,
  nextSorting,
  pageSelectionState,
  rowsBetween,
  selectionCount,
  setRowsSelected,
  withFilter,
  withoutHidden
} from './dataTableState';

import type { DataTableFormats } from './dataTableFormats';
import type {
  DataTableColumn,
  DataTableFilterValue,
  DataTablePersistence,
  DataTableSelection,
  DataTableSort,
  DataTableState,
  DataTableStateChange,
  DataTableStatus
} from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface UseDataTableOptions<TData> {
  /** The columns, in order, each with its kind */
  readonly columns: readonly DataTableColumn<TData>[];

  /** The current page (`server`) or every row (`client`). Keep it stable between meaningful changes */
  readonly data: readonly TData[];

  /** The id the selection keeps */
  readonly getRowId: (row: TData) => string;

  /**
   * `server` reports order, page and filters and shows `data` as it comes; `client` filters, sorts and
   * pages `data` in memory, for lists under ~100 rows. Defaults to `server`
   */
  readonly mode?: 'server' | 'client';

  /** The total of the result. Required with `server` */
  readonly rowCount?: number;

  /**
   * The parts of the state the page holds: the ones passed are controlled, the others the engine keeps.
   * Every change, of either kind, comes out of `onStateChange`, whole and in one call: a new order
   * already brings page 1, so the address is written once.
   */
  readonly state?: Partial<DataTableState>;
  readonly defaultState?: Partial<DataTableState>;
  readonly onStateChange?: (state: DataTableState, change: DataTableStateChange) => void;

  /** Where the user's choices live between visits: read once when mounting, written at every change */
  readonly persistence?: DataTablePersistence;

  /** The order the third click goes back to. The order is never empty */
  readonly defaultSorting?: readonly DataTableSort[];

  /** 25, 50, 100 by default; the default size is 50 when offered */
  readonly pageSizeOptions?: readonly number[];

  /** The signature of the filters the page applies outside the table: when it changes, page 1 and nothing chosen */
  readonly filterKey?: string;

  /** Whether rows can be chosen. Defaults to `false` */
  readonly selectable?: boolean;

  /** Controlled or kept by the engine, like the state */
  readonly selection?: DataTableSelection;
  readonly defaultSelection?: DataTableSelection;
  readonly onSelectionChange?: (selection: DataTableSelection) => void;

  /** `true`, or the reason a row cannot be chosen */
  readonly enableRowSelection?: (row: TData) => true | string;

  /** Rows arriving, refreshing, failed or there. Defaults to `ready` */
  readonly status?: DataTableStatus;
}

/** A row of the page, in the order on screen */
export interface DataTableRow<TData> {
  readonly id: string;
  readonly original: TData;

  /** Its position in the whole result, from 0: the page before it included */
  readonly index: number;
}

export interface DataTableSortingModel {
  /** The direction a column is sorted in, `false` when it is not */
  readonly direction: (id: string) => 'asc' | 'desc' | false;

  /** Its place in the order, from 1, or 0 when it is not in it */
  readonly position: (id: string) => number;

  /** The press on a sortable header, `multi` with Shift. Returns the new order, for the announcement */
  readonly toggle: (id: string, multi: boolean) => readonly DataTableSort[];
}

export interface DataTableSelectionModel<TData> {
  readonly enabled: boolean;
  readonly value: DataTableSelection;
  readonly count: number;

  /** The checkbox of the header: the rows of the page that can be chosen, none, some or all chosen */
  readonly pageState: 'none' | 'some' | 'all';

  /** The ids of the page that can be chosen */
  readonly choosableIds: readonly string[];

  readonly isSelected: (id: string) => boolean;

  /** `true`, or the reason the row cannot be chosen */
  readonly reason: (row: TData) => true | string;

  /** A row in or out; with `range`, every row from the last one pressed */
  readonly toggle: (id: string, range: boolean) => void;
  readonly togglePage: () => void;

  /** Every row of the result, the ones not loaded included */
  readonly selectAll: () => void;
  readonly clear: () => void;
}

export interface DataTableModel<TData> {
  /** The state in effect: what the page holds over what the engine keeps, the page brought back in range */
  readonly state: DataTableState;

  /** Every column, and the ones in view in order */
  readonly columns: readonly DataTableColumn<TData>[];
  readonly visibleColumns: readonly DataTableColumn<TData>[];

  /** The rows of the page */
  readonly rows: readonly DataTableRow<TData>[];

  /** The rows of the result: the total of a server table, the filtered rows of a client one */
  readonly rowCount: number;
  readonly pageSizeOptions: readonly number[];

  readonly sorting: DataTableSortingModel;
  readonly setPage: (pageIndex: number) => void;
  readonly setPageSize: (pageSize: number) => void;

  readonly setColumnVisible: (id: string, visible: boolean) => void;
  readonly resetColumns: () => void;

  /** How many columns differ from the default ones */
  readonly changedColumns: number;

  readonly setColumnFilter: (id: string, value: DataTableFilterValue | undefined) => void;
  readonly setGlobalFilter: (text: string) => void;
  readonly clearFilters: () => void;

  /** How many filters of the table are set, the search included */
  readonly activeFilters: number;

  readonly selection: DataTableSelectionModel<TData>;

  /** The formats the cells read, for the parts that draw them */
  readonly formats: DataTableFormats;
}


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_PAGE_SIZES = [ 25, 50, 100 ] as const;

const NO_SORTING: readonly DataTableSort[] = [];

const FEATURES = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  sortedRowModel   : createSortedRowModel(),
  sortFns          : { alphanumeric: sortAlphanumeric, text: sortText, basic: sortBasic },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel()
});

type EngineRow = Record<string, unknown>;

const columnHelper = createColumnHelper<typeof FEATURES, EngineRow>();

const ALWAYS = (): true => true;


/* --------
 * Hook Definition
 * -------- */

/**
 * The engine of the tables of the package, on TanStack Table: the state of the view (order, page,
 * columns in view, filters, search), the rows of the page and the selection, with nothing drawn. The
 * tables of the package are drawn from it; a page that needs a table of its own can be too.
 *
 * ```tsx
 * const table = useDataTable({
 *   columns,
 *   data         : page.rows,
 *   rowCount     : page.total,
 *   getRowId     : (row) => row.id,
 *   state        : view,
 *   onStateChange: setView
 * });
 * ```
 *
 * Every slice of the state is controlled or kept by the engine, and one `onStateChange(state, change)`
 * reports them; what follows from the props (a page past the last one after the rows dropped, page 1
 * after a new `filterKey`, an "all" selection left empty) is adjusted while rendering and reported
 * after. The selection lives outside TanStack Table: "every row of the filter but a few" is a state
 * the engine of rows it has loaded cannot hold.
 */
export function useDataTable<TData>(options: UseDataTableOptions<TData>): DataTableModel<TData> {

  // ----
  // Options Deconstruct
  // ----
  const {
    columns,
    data,
    defaultSelection,
    defaultSorting = NO_SORTING,
    defaultState,
    enableRowSelection,
    filterKey = '',
    getRowId,
    mode = 'server',
    onSelectionChange,
    onStateChange,
    pageSizeOptions = DEFAULT_PAGE_SIZES,
    persistence,
    rowCount: rowCountOption,
    selectable = false,
    selection: selectionOption,
    state: stateOption,
    status = 'ready'
  } = options;


  // ----
  // Internal Hooks
  // ----
  const formats = useDataTableFormats();


  // ----
  // Internal State
  // ----
  const [ ownState, setOwnState ] = React.useState<DataTableState>(() => {
    const defaultPageSize = pageSizeOptions.includes(50) ? 50 : pageSizeOptions[0] ?? 50;

    return {
      ...initialState(columns, defaultSorting, defaultPageSize),
      ...defaultState,
      ...persistence?.load()
    };
  });

  const [ ownSelection, setOwnSelection ] = React.useState<DataTableSelection>(defaultSelection ?? EMPTY_SELECTION);

  /* New outside filters: page 1 and nothing chosen. Adjusted while rendering, told to the page after */
  const [ seenFilterKey, setSeenFilterKey ] = React.useState(filterKey);

  if (seenFilterKey !== filterKey) {
    setSeenFilterKey(filterKey);
    setOwnState((current) => ({ ...current, pageIndex: 0 }));
    setOwnSelection(EMPTY_SELECTION);
  }


  // ----
  // Internal Refs
  // ----
  const anchorRowRef = React.useRef<string | null>(null);
  const filterKeyRef = React.useRef(filterKey);

  /** The state and the handler of the last commit, for an effect keyed on something else */
  const latestRef = React.useRef<{ state: DataTableState | null; onStateChange: UseDataTableOptions<TData>['onStateChange'] }>({
    state        : null,
    onStateChange: undefined
  });

  /** The page and the selection of the last commit: what a change of filters has to report as reset */
  const committedRef = React.useRef<{ pageIndex: number; selection: DataTableSelection; rowCount: number }>({
    pageIndex: 0,
    selection: EMPTY_SELECTION,
    rowCount : 0
  });


  // ----
  // Memoized Data
  // ----
  const server = mode === 'server';
  const settled = status === 'ready' || status === 'fetching';
  const asked = React.useMemo<DataTableState>(() => ({ ...ownState, ...stateOption }), [ ownState, stateOption ]);

  const columnById = new Map(columns.map((column) => [ column.id, column ]));

  const visibility = React.useMemo(
    () => ({ ...defaultVisibility(columns), ...asked.columnVisibility }),
    [ asked.columnVisibility, columns ]
  );

  /* A client table filters and searches in memory; a server one shows what the server sent */
  const shownData = server
    ? data
    : filterRows(data, columns, { ...asked, columnVisibility: visibility }, {
      raw : readCellValue,
      text: (column, row) => cellText(column, readCellValue(column, row), formats) ?? ''
    });

  const rowCount = server ? rowCountOption ?? data.length : shownData.length;
  const lastPage = lastPageIndex(rowCount, asked.pageSize);

  /* The rows dropped and the page asked for is not there any more: the last one that is */
  const outOfRange = settled && asked.pageIndex > lastPage;
  const state = React.useMemo<DataTableState>(
    () => (outOfRange ? { ...asked, pageIndex: lastPage } : asked),
    [ asked, lastPage, outOfRange ]
  );


  /*
   * "Every row" taken back down to none is no selection. Only once the rows are settled: while they
   * load the count is 0, and a page that keeps "every row" in its address lost it on every load.
   */
  const keptSelection = selectionOption ?? ownSelection;
  const selection = settled && keptSelection.all && selectionCount(keptSelection, rowCount) === 0
    ? EMPTY_SELECTION
    : keptSelection;

  const engineColumns = React.useMemo(
    () => columnHelper.columns(columns.map((column) => columnHelper.accessor(
      (row: EngineRow) => sortValue(column, row as unknown as TData),
      {
        id           : column.id,
        enableSorting: column.sortable === true,
        enableHiding : column.kind !== 'code' && column.hideable !== false,
        sortDescFirst: firstSortDesc(column),
        sortUndefined: 'last',
        sortFn       : column.kind === 'code' ? 'alphanumeric' : ([ 'text', 'reference', 'person' ].includes(column.kind) ? 'text' : 'basic')
      }
    ))),
    [ columns ]
  );


  // ----
  // Engine
  // ----
  const table = useTable({
    features                : FEATURES,
    columns                 : engineColumns,
    data                    : shownData as unknown as EngineRow[],
    getRowId                : (row: EngineRow) => getRowId(row as unknown as TData),
    state                   : {
      sorting         : [ ...state.sorting ],
      pagination      : { pageIndex: state.pageIndex, pageSize: state.pageSize },
      columnVisibility: visibility
    },
    onSortingChange         : () => undefined,
    onPaginationChange      : () => undefined,
    onColumnVisibilityChange: () => undefined,
    manualSorting           : server,
    manualPagination        : server,
    rowCount,
    autoResetPageIndex      : false
  });

  const rows: DataTableRow<TData>[] = table.getRowModel().rows.map((row, index) => ({
    id      : row.id,
    original: row.original as unknown as TData,
    index   : state.pageIndex * state.pageSize + index
  }));

  const visibleColumns = table.getVisibleLeafColumns()
    .map((engineColumn) => columnById.get(engineColumn.id))
    .filter((column): column is DataTableColumn<TData> => column !== undefined);

  const rowById = new Map(rows.map((row) => [ row.id, row.original ]));
  const pageIds = rows.map((row) => row.id);
  const reason = (row: TData): true | string => (selectable ? enableRowSelection?.(row) ?? true : true);
  const canChoose = (id: string): boolean => {
    const row = rowById.get(id);

    return selectable && row !== undefined && reason(row) === true;
  };
  const choosableIds = pageIds.filter(canChoose);


  // ----
  // Handlers
  // ----
  const commit = (next: DataTableState, change: DataTableStateChange): void => {
    setOwnState(next);
    onStateChange?.(next, change);
    persistence?.save(next, change);
  };

  const setSelection = (next: DataTableSelection): void => {
    setOwnSelection(next);
    onSelectionChange?.(next);
  };

  /** A filter of the table changed: like a new `filterKey`, page 1 and nothing chosen */
  const commitFilters = (next: DataTableState, change: DataTableStateChange): void => {
    commit({ ...next, pageIndex: 0 }, change);
    anchorRowRef.current = null;

    if (selectionCount(selection, rowCount) > 0) {
      setSelection(EMPTY_SELECTION);
    }
  };

  const toggleSort = (id: string, multi: boolean): readonly DataTableSort[] => {
    const column = columnById.get(id);

    if (!column) {
      return state.sorting;
    }

    const sorting = nextSorting(state.sorting, id, firstSortDesc(column), multi, defaultSorting);

    commit({ ...state, sorting, pageIndex: 0 }, 'sorting');

    return sorting;
  };

  const setVisibility = (next: Record<string, boolean>): void => {
    const sorting = withoutHidden(state.sorting, (id) => {
      const column = columnById.get(id);

      return column ? isColumnVisible(column, next) : true;
    }, defaultSorting);

    commit({ ...state, columnVisibility: next, sorting, pageIndex: sorting === state.sorting ? state.pageIndex : 0 }, 'columnVisibility');
  };

  const toggleRow = (id: string, range: boolean): void => {
    if (!canChoose(id)) {
      return;
    }

    const value = !isRowSelected(selection, id);
    const anchor = anchorRowRef.current;
    const ids = range && anchor ? rowsBetween(pageIds, anchor, id).filter(canChoose) : [ id ];

    anchorRowRef.current = id;
    setSelection(setRowsSelected(selection, ids, value));
  };

  const togglePage = (): void => {
    const all = pageSelectionState(selection, choosableIds) === 'all';

    setSelection(setRowsSelected(selection, choosableIds, !all));
  };


  // ----
  // Lifecycle Events
  // ----

  /**
   * The page hears of what the engine adjusted on its own.
   *
   * What was reset is read from the **previous commit**, not from this one: uncontrolled, the reset
   * already happened while rendering, so this commit's page is 0 and its selection empty, and a check
   * against them would never report anything. The previous values are written by the effect below,
   * which runs after this one.
   */
  React.useEffect(
    () => {
      if (filterKeyRef.current === filterKey) {
        return;
      }

      const before = committedRef.current;

      filterKeyRef.current = filterKey;
      anchorRowRef.current = null;

      if (before.pageIndex !== 0) {
        onStateChange?.({ ...asked, pageIndex: 0 }, 'filters');
      }

      if (selectionCount(before.selection, before.rowCount) > 0) {
        onSelectionChange?.(EMPTY_SELECTION);
      }
    },
    [ asked, filterKey, onSelectionChange, onStateChange ]
  );

  React.useEffect(() => {
    committedRef.current = { pageIndex: asked.pageIndex, selection: keptSelection, rowCount };
    latestRef.current = { state, onStateChange };
  });

  /*
   * A page brought back in range is told once, when it happens: keyed on two numbers, not on the
   * state, whose identity follows every render of a page passing its `state` inline.
   */
  React.useEffect(
    () => {
      const latest = latestRef.current;

      if (outOfRange && latest.state) {
        latest.onStateChange?.(latest.state, 'rows');
      }
    },
    [ outOfRange, lastPage ]
  );

  React.useEffect(
    () => {
      if (selection !== keptSelection) {
        onSelectionChange?.(EMPTY_SELECTION);
      }
    },
    [ keptSelection, onSelectionChange, selection ]
  );


  // ----
  // Hook Return
  // ----
  return {
    state,
    columns,
    visibleColumns,
    rows,
    rowCount,
    pageSizeOptions,
    formats,

    sorting: {
      direction: (id) => {
        const sort = state.sorting.find((candidate) => candidate.id === id);

        return sort ? (sort.desc ? 'desc' : 'asc') : false;
      },
      position: (id) => state.sorting.findIndex((sort) => sort.id === id) + 1,
      toggle  : toggleSort
    },

    setPage    : (pageIndex) => commit({ ...state, pageIndex }, 'page'),
    setPageSize: (pageSize) => commit({ ...state, pageSize, pageIndex: 0 }, 'pageSize'),

    setColumnVisible: (id, visible) => setVisibility({ ...visibility, [id]: visible }),
    resetColumns    : () => setVisibility(defaultVisibility(columns)),
    changedColumns  : changedColumns(columns, visibility),

    setColumnFilter: (id, value) => commitFilters({ ...state, columnFilters: withFilter(state.columnFilters, id, value) }, 'columnFilters'),
    setGlobalFilter: (text) => commitFilters({ ...state, globalFilter: text }, 'globalFilter'),
    clearFilters   : () => commitFilters({ ...state, columnFilters: {}, globalFilter: '' }, 'columnFilters'),
    activeFilters  : activeFilterCount(state),

    selection: {
      enabled   : selectable,
      value     : selection,
      count     : selectable ? selectionCount(selection, rowCount) : 0,
      pageState : pageSelectionState(selection, choosableIds),
      choosableIds,
      isSelected: (id) => selectable && canChoose(id) && isRowSelected(selection, id),
      reason    : selectable ? reason : ALWAYS,
      toggle    : toggleRow,
      togglePage,
      selectAll : () => setSelection({ all: true, excludedIds: [] }),
      clear     : () => {
        anchorRowRef.current = null;
        setSelection(EMPTY_SELECTION);
      }
    }
  };

}
