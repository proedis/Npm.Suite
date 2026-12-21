'use client';

import * as React from 'react';

import { useDelayedBusy, useMediaQuery } from '@proedis/react';

import { BREAKPOINT_WIDTHS, splitBaseProps } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { BusyVeil, Skeleton } from '@proedis/ui/primitives';

import { Button } from '@proedis/ui/actions/button';
import { Menu } from '@proedis/ui/actions/menu';

import { Checkbox } from '@proedis/ui/forms/checkbox';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Pagination } from '@proedis/ui/data/pagination';
import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table } from '@proedis/ui/data/table';

import { createSharedMenuHandle } from '@proedis/ui/kit';

import type { BaseProps, LinkTarget, MediaBreakpoint } from '@proedis/ui/core';
import type { ButtonFill } from '@proedis/ui/actions/button';
import type { ColumnsMenuProps, ColumnsMenuResetLabels } from '@proedis/ui/data/columns-menu';
import type { PaginationLabels } from '@proedis/ui/data/pagination';
import type { SelectionBarAction, SelectionBarLabels } from '@proedis/ui/data/selection-bar';
import type {
  TableColumnLength,
  TableColumnResizeProps,
  TableColumnSizingProps,
  TableColumnSortProps,
  TableDensity,
  TableDividers,
  TableFrame,
  TableHeight
} from '@proedis/ui/data/table';
import { FiltersBar } from '../filters-bar';

import { DataTableCards } from './DataTableCards';
import { DataTableCell, DataTableSearch, EndSentinel, RowActions, RowActionsMenu, VirtualRows } from './DataTableParts';
import { fitCandidates, valueText } from './dataTableState';
import { useColumnFit } from './useColumnFit';
import { useDataTable } from './useDataTable';

import type { FiltersBarFilter, FiltersBarLabels } from '../filters-bar';

import type { DataTableCardLayout } from './DataTableCards';
import type { RowActionsPayload, VirtualRowProps } from './DataTableParts';
import type {
  DataTableColumn,
  DataTableColumnBase,
  DataTableCellContent,
  DataTableColumnSource,
  DataTableFilter,
  DataTablePersistence,
  DataTableRowAction,
  DataTableRowState,
  DataTableSelection,
  DataTableState,
  DataTableStateChange
} from './dataTableTypes';
import type { DataTableEntry, DataTableGroup, DataTableModel, DataTableRow } from './useDataTable';


/* --------
 * Types Definition
 * -------- */

export interface DataTableLabels {
  /** The words of the pages under the table; with `pageSize` and `pageSizeMenu`, a menu of the sizes */
  readonly pagination?: PaginationLabels;

  /** The words of the menu of the columns: given, the menu stands over the table */
  readonly columns?: ColumnsMenuResetLabels;

  /** The button that asks for the rows again after an error, with `onRetry` */
  readonly retry?: string;

  /** The words of the choice of rows, with `selectable` */
  readonly selection?: DataTableSelectionLabels;

  /** The words of the actions of a row, with `rowActions` */
  readonly actions?: DataTableActionLabels;

  /** The words of the search: given, the field stands over the table */
  readonly search?: DataTableSearchLabels;

  /** How many rows the table holds, `312 rounds`: given, the count stands over the table */
  readonly count?: (total: number) => string;

  /** The name of the handle that resizes a column, given its header, with `resizable`: `Width of Driver` */
  readonly resize?: (header: string) => string;

  /** What the footer says in its first column of data, beside the totals: `Total`. Given, the footer shows */
  readonly total?: string;

  /** The words of the groups, with a column `groupable` */
  readonly group?: DataTableGroupLabels;

  /** The words of the detail of a row, with `rowDetail` */
  readonly detail?: DataTableDetailLabels;

  /** The words of the order of a table drawn as cards, which has no header to press */
  readonly sort?: DataTableSortLabels;

  /** The words of the filters, with `filters`: those of the `FiltersBar` */
  readonly filters?: FiltersBarLabels;

  /**
   * What a refresh is doing, `Updating the rounds`: given, the rows of a `busy` table wait under a veil with a
   * spinner and these words, shown and announced, and cannot be pressed until the new ones arrive
   */
  readonly refreshing?: string;
}

export interface DataTableSortLabels {
  /** The text of the button that opens the choice of an order, `Sort` */
  readonly trigger: string;

  /** The name of that choice */
  readonly menu: string;

  /** The order the rows are given in */
  readonly none: string;

  /** A column from its lowest value, and from its highest, given its header */
  readonly ascending: (header: string) => string;
  readonly descending: (header: string) => string;
}

/** A table drawn as cards under a breakpoint, a card or a line of a list for each row */
export interface DataTableCardsOption<Row = unknown> {
  /** Under this breakpoint the rows are cards; `always`, on every width, for a list */
  readonly below: MediaBreakpoint | 'always';

  /** A card of fields, a line of a list, or an item of a list drawn by `item`. Defaults to `card` */
  readonly layout?: DataTableCardLayout;

  /** How a row is drawn as an item, with `layout="item"`: its content, or a node. Defaults to its first column */
  readonly item?: (row: Row) => React.ReactNode | DataTableCellContent;
}

export interface DataTableGroupLabels {
  /** The text of the button that opens the choice of a column to group by, `Group by` */
  readonly trigger: string;

  /** The name of that choice */
  readonly menu: string;

  /** The choice of no group */
  readonly none: string;

  /** What a group of empty values is called */
  readonly empty: string;

  /** How many rows a group holds, `26 rounds` */
  readonly count: (count: number) => string;

  /** The name of the button that folds or unfolds a group, given its value: `Aurora` */
  readonly toggle: (value: string) => string;
}

export interface DataTableDetailLabels {
  /** The name of the column of the buttons that open the detail, which shows no header */
  readonly column: string;

  /** The name of the button that opens the detail of a row, given the name of the row */
  readonly toggle: (name: string) => string;
}

export interface DataTableSearchLabels {
  /** The name of the field, for assistive technology: what it searches */
  readonly field: string;

  /** The text in the empty field */
  readonly placeholder?: string;

  /** Name and tooltip of the action that empties the field */
  readonly clear: string;
}

export interface DataTableSelectionLabels {
  /**
   * The words of the bar under the table; with `selectAll`, its button that chooses every row. Left out,
   * no bar is drawn: a dialog that counts the choice in its own footer does without it
   */
  readonly bar?: SelectionBarLabels;

  /** The name of the box of the header, which chooses the rows of the page */
  readonly page: string;

  /** The name of the box of a row, given the name of the row: `Choose RD-24017` */
  readonly row: (name: string) => string;
}

export interface DataTableActionLabels {
  /** The name of the column of the actions, which shows no header */
  readonly column: string;

  /** Name and tooltip of the button that opens the actions past the first two */
  readonly more: string;

  /** The name of the menu of a row, given the name of the row: `Actions on RD-24017` */
  readonly menu: (name: string) => string;
}

/** What an action on the rows chosen receives: the choice, its count, and the rows in memory it reaches */
export interface DataTableChosen<Row> {
  /** The choice as the state holds it: the rows named, or every row but those named */
  readonly selection: DataTableSelection;

  /** How many rows it reaches */
  readonly count: number;

  /** The rows it reaches among those in memory, in the order given */
  readonly rows: readonly Row[];
}

/** An action on the rows chosen, on the bar under the table */
export interface DataTableSelectionAction<Row> extends Omit<SelectionBarAction, 'onSelect'> {
  /** The press, with the rows it acts on */
  readonly onSelect: (chosen: DataTableChosen<Row>) => void;
}

export interface StrictDataTableProps<Row> extends BaseProps {
  /** What the table is, for assistive technology */
  caption: string;

  /** Every column, those off screen included, in their order */
  columns: readonly DataTableColumn<Row>[];

  /** All the rows: the table sorts them and cuts the page. `undefined` while they load for the first time */
  rows: readonly Row[] | undefined;

  /** What identifies a row, unique in the table */
  rowKey: (row: Row) => string;

  /** The state, when the caller keeps it. Left out, the table keeps its own */
  state?: DataTableState;

  /** Where a state kept by the table starts */
  defaultState?: Partial<DataTableState>;

  /** Every change of the state, with what changed */
  onStateChange?: (state: DataTableState, change: DataTableStateChange) => void;

  /** The sizes of a page offered. Defaults to `25`, `50`, `100` */
  pageSizes?: readonly number[];

  /** Cut the rows into pages. Defaults to `true` */
  paginate?: boolean;

  /** The rows are being asked again, a refresh: the rows on screen stay, the body reports it */
  busy?: boolean;

  /** What went wrong loading the rows: shown in place of the rows */
  error?: React.ReactNode;

  /** Ask for the rows again: a button under the error, with `labels.retry` */
  onRetry?: () => void;

  /** What the table shows when it has no rows */
  empty: React.ReactNode;

  /**
   * Rows can be chosen, every one or those the function accepts: a box at the start of every row, one in
   * the header for the page, and the bar of the choice under the table. A disabled row never can
   */
  selectable?: boolean | ((row: Row) => boolean);

  /** The actions on the rows chosen, on the bar: the first two as buttons, the others in a menu */
  selectionActions?: readonly DataTableSelectionAction<Row>[];

  /** How a row stands apart: its tone, a mark, or disabled (muted, out of the choice) */
  rowState?: (row: Row) => DataTableRowState;

  /** The actions of a row: up to three buttons at its end, or two and a menu of the others */
  rowActions?: (row: Row) => readonly DataTableRowAction[];

  /**
   * The fill of every action of a row and of the button of their menu, unless an action says its own: `soft`
   * for square buttons on the light ground of their tone. Defaults to `ghost`
   */
  rowActionsFill?: ButtonFill;

  /** Open a row: its first value becomes the trigger, and a press anywhere on the row reaches it */
  onRowOpen?: (row: Row) => void;

  /**
   * Where a row leads: its first value becomes a link (through the `LinkProvider`, as every link of ui), and
   * a press anywhere on the row follows it, in the page, or in a new tab with Ctrl, Cmd or the middle
   * button. With both, `rowTo` wins and `onRowOpen` is never called. ⚠️ Not a union of the type, on
   * purpose: one more union over the others ran the compiler out of memory on this package
   */
  rowTo?: (row: Row) => LinkTarget;

  /** What a row is called, in the names of its box and of its menu: its code, its title */
  rowName?: (row: Row) => string;

  /**
   * Who searches, sorts and pages the rows: `client`, the table, over every row; `server`, the server,
   * which receives the state through `onStateChange` and sends the rows of a page with their `total`.
   * Defaults to `client`
   */
  mode?: 'client' | 'server';

  /** How many rows the server holds for the search, on every page */
  total?: number;

  /** Where the preferences are kept (the order, the size of a page, the columns) */
  persistence?: DataTablePersistence;

  /** The controls of the page over the table, between the search and the menu of the columns */
  toolbar?: React.ReactNode;

  /**
   * Draw only the rows near the view, for thousands of rows. In a table of a bounded height
   * (`height="fill"` or `maxHeight`), with no pages, and with columns of a `width` or that `grow`: a column
   * sized by its content would change width as the rows it holds change. Every row in memory, or, in
   * `server` mode, the rows a server sent so far, with `onEndReached` asking for more. Defaults to `false`
   */
  virtualized?: boolean;

  /**
   * Called when the rows near the end of a virtualized table are drawn, for a list that loads more as it
   * scrolls: the next page of a server, appended to `rows`. Pass it only while there is more, and not
   * while it loads
   */
  onEndReached?: () => void;

  /** The next rows of a virtualized table are on their way: two rows of bars at the end of the body */
  loadingMore?: boolean;

  /**
   * Under a breakpoint, the rows are drawn as cards: a screen too narrow for the columns reads a card a row,
   * its name, its box and its actions at the top and the other columns as fields. The order is chosen from
   * a menu over them, with `labels.sort`
   */
  cards?: DataTableCardsOption<Row>;

  /**
   * The filters of the table, in a row under the search: lists (a boolean is a list of two) and periods of
   * days. They are in the state, applied at once: in memory by the table, on a server by the request
   */
  filters?: readonly DataTableFilter<Row>[];

  /** The detail of a row, opened by a button at its start, under it across every column */
  rowDetail?: (row: Row) => React.ReactNode;

  /** The totals of the columns from a server, in `server` mode: the table holds the rows of a page alone */
  aggregates?: Readonly<Record<string, number | undefined>>;

  /**
   * A person widens or narrows the columns of data with a handle on the edge of their header: the width
   * goes into the state, and the persistence keeps it. Defaults to `false`
   */
  resizable?: boolean;

  /** Every word the table shows around its rows */
  labels: DataTableLabels;

  /** How tall the rows are. Defaults to the one of the parts, `regular` */
  density?: TableDensity;

  /** The lines inside the table. Defaults to the one of the parts, `all` */
  dividers?: TableDividers;

  /** The lines around the table. Defaults to the one of the parts */
  frame?: TableFrame;

  /** Every other row tinted */
  striped?: boolean;

  /** `fill` for the height of the container, the rows scrolling under the headers, which stay in view */
  height?: TableHeight;

  /** The most the table grows before its rows scroll under the headers, which stay in view */
  maxHeight?: TableColumnLength;

  className?: string;
}

/** The labels of a table cut into pages: the words of its pages */
export type DataTablePagedLabels = DataTableLabels & Required<Pick<DataTableLabels, 'pagination'>>;

/** The pages and their words together: a table cut into pages with no words for them is a mistake */
export type DataTablePaginateProps =
  | { paginate: false }
  | { paginate?: true; labels: DataTablePagedLabels };

/** The retry and its word together: a button with no text, or a text with nothing to do, is a mistake */
export type DataTableRetryProps =
  | { onRetry?: never }
  | { onRetry: () => void; labels: DataTableLabels & Required<Pick<DataTableLabels, 'retry'>> };

/** A choice of rows has its words and the name of each row: a box needs a name, and so does the bar */
export type DataTableSelectionProps<Row> =
  | { selectable?: false; selectionActions?: never }
  | {
    selectable: true | ((row: Row) => boolean);
    rowName: (row: Row) => string;
    labels: DataTableLabels & Required<Pick<DataTableLabels, 'selection'>>;
  };

/** The actions of a row have their words and the name of each row, for the menu of the others */
export type DataTableActionsProps<Row> =
  | { rowActions?: never }
  | {
    rowActions: (row: Row) => readonly DataTableRowAction[];
    rowName: (row: Row) => string;
    labels: DataTableLabels & Required<Pick<DataTableLabels, 'actions'>>;
  };

/** A server tells how many rows it holds: without it, no page past the first could be reached */
export type DataTableModeProps =
  | { mode?: 'client'; total?: never }
  | { mode: 'server'; total: number };

/** A column whose width does not depend on its rows: a `width`, or a share of the room with its floor */
export type DataTableFixedColumn<Row> = DataTableColumnBase & DataTableColumnSource<Row> & (
  | { width: TableColumnLength; minWidth?: never; maxWidth?: never; grow?: false }
  | { width?: never; minWidth?: TableColumnLength; maxWidth?: never; grow: true | number }
);

/**
 * A virtualized table scrolls its own rows: it needs a bounded height, every row in memory and no pages,
 * and columns whose width the rows drawn do not change
 */
export type DataTableVirtualProps<Row> =
  | { virtualized?: false; onEndReached?: never; loadingMore?: never }
  | (
    & {
      virtualized: true;
      paginate: false;
      onEndReached?: () => void;
      loadingMore?: boolean;
      columns: readonly DataTableFixedColumn<Row>[];
      rowDetail?: never;
      cards?: never;
    }
    & ({ height: 'fill'; maxHeight?: never } | { height?: 'auto'; maxHeight: TableColumnLength })
  );

/** A handle that resizes has a name, given the header of its column */
export type DataTableResizeProps =
  | { resizable?: false }
  | { resizable: true; labels: DataTableLabels & Required<Pick<DataTableLabels, 'resize'>> };

/** The detail of a row has its words and the name of each row, for the button that opens it */
export type DataTableDetailProps<Row> =
  | { rowDetail?: never }
  | {
    rowDetail: (row: Row) => React.ReactNode;
    rowName: (row: Row) => string;
    labels: DataTableLabels & Required<Pick<DataTableLabels, 'detail'>>;
  };

/** Filters have the words of their bar */
export type DataTableFiltersProps<Row> =
  | { filters?: never }
  | { filters: readonly DataTableFilter<Row>[]; labels: DataTableLabels & Required<Pick<DataTableLabels, 'filters'>> };

export type DataTableProps<Row> = StrictDataTableProps<Row>
  & DataTableFiltersProps<Row>
  & DataTableDetailProps<Row>
  & DataTableResizeProps
  & DataTableVirtualProps<Row>
  & DataTableModeProps
  & DataTablePaginateProps
  & DataTableRetryProps
  & DataTableSelectionProps<Row>
  & DataTableActionsProps<Row>
  & Omit<React.ComponentProps<'div'>, keyof StrictDataTableProps<Row> | 'children'>;


/* --------
 * Helpers
 * -------- */

/**
 * The props of the panel of the columns: a column moves when the words of a move are given, and is pinned
 * when the words of a pin are. The unions of `ColumnsMenu` tie each handler to its words, which the
 * labels of a table hold optionally, so the props are put together here and checked by hand
 */
function columnsMenuProps(menu: DataTableModel<unknown>['columnsMenu'], labels: ColumnsMenuResetLabels): ColumnsMenuProps {
  const movable = labels.move !== undefined && labels.moved !== undefined;
  const pinnable = labels.pin !== undefined
    && labels.pinNone !== undefined
    && labels.pinStart !== undefined
    && labels.pinEnd !== undefined;

  return {
    columns           : menu.columns,
    onVisibilityChange: menu.onVisibilityChange,
    onReset           : menu.onReset,
    modified          : menu.modified,
    onMove            : movable ? menu.onMove : undefined,
    onPin             : pinnable ? menu.onPin : undefined,
    labels
  } as ColumnsMenuProps;
}

/** The measures of a column, narrowed to the one way of the parts it takes */
function sizingOf<Row>(column: DataTableColumn<Row>): TableColumnSizingProps {
  if (column.width !== undefined) {
    return { width: column.width };
  }

  if (column.grow !== undefined && column.grow !== false) {
    return { grow: column.grow, minWidth: column.minWidth };
  }

  return { minWidth: column.minWidth, maxWidth: column.maxWidth };
}

/** The handle of a column a person can resize: its width goes to the engine, its name from the labels */
function resizePropsOf<Row>(
  model: DataTableModel<Row>,
  column: DataTableColumn<Row>,
  label: ((header: string) => string) | undefined
): TableColumnResizeProps {
  return label === undefined
    ? {}
    : { resizable: true, onResize: (width) => model.resizeColumn(column.name, width), resizeLabel: label(column.header) };
}

/** The order of a header: a sortable column shows its direction and asks the engine for the next one */
function sortPropsOf<Row>(model: DataTableModel<Row>, column: DataTableColumn<Row>): TableColumnSortProps {
  const sort = model.sortOf(column.name);

  return sort === undefined ? {} : { sort, onSort: () => model.toggleSort(column.name) };
}

/* --------
 * Constants Definition
 * -------- */

/** The names of the two columns the table adds: a column of the caller must not take them */
const SELECTION_COLUMN = 'row-selection';

const ACTIONS_COLUMN = 'row-actions';

const DETAIL_COLUMN = 'row-detail';

/** The wait of a refresh: 200ms before the veil, 400ms at least once shown, as the body of a table waits */
const REFRESH_WAIT = { delay: 200, minDuration: 400 } as const;

/** A chevron, turned when what it opens is open */
function ChevronGlyph(): React.ReactNode {
  return (
    <svg
      viewBox={'0 0 24 24'}
      fill={'none'}
      stroke={'currentColor'}
      strokeWidth={2}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
      aria-hidden={'true'}
      focusable={'false'}
      className={'transition-transform duration-150 motion-reduce:transition-none in-aria-expanded:rotate-90 rtl:-scale-x-100'}
    >
      <path d={'m9 18 6-6-6-6'} />
    </svg>
  );
}

/** Where a virtualized row starts before it is measured: the height of a row of one line at each density */
const ROW_ESTIMATE: Readonly<Record<TableDensity, number>> = {
  compact    : 33,
  regular    : 41,
  comfortable: 49
};


/* --------
 * Component Definition
 * -------- */

/**
 * A table run by its engine: give it the columns and the rows, it sorts them, cuts the pages and lets a
 * person choose the columns on screen and the rows to act on, drawn with the parts of
 * `@proedis/ui/data/table`.
 *
 * ```tsx
 * <DataTable
 *   caption={'Rounds'}
 *   columns={columns}
 *   rows={rounds}
 *   rowKey={(round) => round.id}
 *   empty={'No round today'}
 *   labels={labels}
 * />
 * ```
 *
 * `rows` left `undefined` is a first load, drawn as rows of bars; `busy` is a refresh, the rows staying
 * on screen. `error` takes the place of the rows, with a button that asks again when `onRetry` is given.
 * `labels.search` puts a search over the table, `labels.count` the count of its rows, `toolbar` the
 * controls of the page; `mode="server"` hands the search, the order and the pages to a server, which
 * receives the state and sends a page with its `total`; `persistence` keeps the preferences.
 * `selectable` adds a box to every row and the bar of the choice under the table, with
 * `selectionActions`; `rowActions` up to three buttons at the end of a row, or two and a menu; `rowState`
 * its tone, its mark or its disabled state; `onRowOpen` the press that opens it, or `rowTo` the link it
 * is. The state (order, page, size, columns, choice) is the table's, or the caller's through `state` and
 * `onStateChange`;
 * `useDataTable` is the same engine, for a table drawn by hand.
 *
 * Parts with a slot: `data-table` (the root, with `data-loading` and `data-error`), `data-table-tools`
 * (the row over the table), `data-table-frame` (the table and the line the bar floats over),
 * `data-table-error`, `data-table-search`, `data-table-count`, `data-table-actions` (the controls at the end
 * of the row over the table), and the parts of the table, of `Pagination`, of `SelectionBar` and of `ColumnsMenu`
 * inside. No text ships: every word is in `labels`, `empty` and `error`.
 */
export function DataTable<Row>(props: DataTableProps<Row>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    busy = false,
    caption,
    className,
    columns,
    defaultState,
    density,
    dividers,
    empty,
    error,
    frame,
    height,
    labels,
    maxHeight,
    onRetry,
    onStateChange,
    pageSizes,
    paginate = true,
    mode,
    onRowOpen,
    persistence,
    rowActions,
    rowActionsFill = 'ghost',
    rowKey,
    rowName,
    rowState,
    rowTo,
    rows,
    selectable = false,
    selectionActions,
    state,
    striped,
    toolbar,
    total,
    virtualized = false,
    onEndReached,
    loadingMore,
    resizable = false,
    rowDetail,
    aggregates,
    cards,
    filters,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Engine
  // ----
  /*
   * The columns the table is too narrow for: measured after a render, so they leave in the next one. The
   * candidates are the columns on screen by choice with a priority, read from the state of the last render.
   */
  const frameRef = React.useRef<HTMLDivElement>(null);
  const [ fitChoices, setFitChoices ] = React.useState(state?.columns ?? defaultState?.columns ?? {});
  const unavailable = useColumnFit(frameRef, fitCandidates(columns, fitChoices));

  const model = useDataTable({
    columns,
    rows,
    rowKey,
    state,
    defaultState,
    onStateChange,
    pageSizes,
    paginate,
    selectable,
    rowState,
    mode,
    total,
    persistence,
    unavailable,
    aggregates,
    filters
  });

  if (model.state.columns !== fitChoices) {
    setFitChoices(model.state.columns);
  }

  const choosing = selectable !== false;
  const baseId = React.useId();
  const [ menuHandle ] = React.useState(() => createSharedMenuHandle<RowActionsPayload>());

  /** Whether the press that changes a box held Shift: read when the box reports its change */
  const extendRef = React.useRef(false);

  const nameOf = (row: Row): string => rowName?.(row) ?? '';
  const chosen = { selection: model.state.selection, count: model.selectedCount, rows: model.selectedRows };
  const barActions = (selectionActions ?? []).map((action) => ({ ...action, onSelect: () => action.onSelect(chosen) }));
  const selectionLabels = labels.selection;

  /** Under the breakpoint of the cards, the rows are cards; on the server, the columns until the first paint */
  const narrow = useMediaQuery(cards === undefined || cards.below === 'always'
    ? 'not all'
    : `(max-width: ${BREAKPOINT_WIDTHS[cards.below] - 0.02}px)`);
  const compact = cards?.below === 'always' || narrow;
  const detailed = rowDetail !== undefined && labels.detail !== undefined;
  const groupable = labels.group !== undefined
    && columns.some((column) => column.groupable === true && column.value !== undefined);
  const footed = labels.total !== undefined && columns.some((column) => column.aggregate !== undefined);
  const firstData = model.columns[0]?.name;

  /** The total of a column as it reads: its own format, else the number, else nothing */
  const totalOf = (column: DataTableColumn<Row>, totals: Readonly<Record<string, number | undefined>>): React.ReactNode => {
    const value = totals[column.name];

    return value === undefined ? null : column.total?.(value) ?? String(Math.round(value * 100) / 100);
  };
  const tools = toolbar !== undefined
    || groupable
    || (compact && labels.sort !== undefined)
    || labels.search !== undefined
    || labels.count !== undefined
    || labels.columns !== undefined;

  const failed = error !== undefined && error !== null && error !== false;

  /*
   * The cards wait for a refresh under the veil the body of the table draws for its rows (`Table.Body`), with
   * the same timing: a press is refused at once, the veil comes after 200ms and stays 400ms at least
   */
  const refreshing = busy && !model.loading && labels.refreshing !== undefined;
  const refreshWait = useDelayedBusy(refreshing && compact, REFRESH_WAIT);

  const { pagination } = labels;
  const sizeLabels = pagination?.pageSize !== undefined && pagination.pageSizeMenu !== undefined
    && model.pagination.pageSizes.length > 1
    ? { pageSize: pagination.pageSize, pageSizeMenu: pagination.pageSizeMenu }
    : undefined;


  // ----
  // Rows
  // ----
  /** A filter of the table as the bar draws it, its value from the state and its change to the engine */
  const barFilter = (filter: DataTableFilter<Row>): FiltersBarFilter => {
    const value = model.state.filters?.[filter.id];

    if (filter.kind === 'date') {
      const range = value !== undefined && typeof value === 'object' && !Array.isArray(value)
        ? value as { from: string | null; to: string | null }
        : { from: null, to: null };

      return { id: filter.id, label: filter.label, kind: 'date', value: range, onValueChange: (next) => model.setFilter(filter.id, next) };
    }

    if (filter.multiple === true) {
      return {
        id           : filter.id,
        label        : filter.label,
        multiple     : true,
        options      : filter.options,
        value        : Array.isArray(value) ? value : [],
        onValueChange: (next) => model.setFilter(filter.id, next)
      };
    }

    return {
      id           : filter.id,
      label        : filter.label,
      options      : filter.options,
      value        : typeof value === 'string' ? value : null,
      onValueChange: (next: string | null) => model.setFilter(filter.id, next ?? undefined)
    };
  };

  /** The button that opens the detail of a row, in its first cell or at the top of its card */
  const detailToggle = (row: DataTableRow<Row>, detailId?: string): React.ReactNode => (
    <Table.ActionIconButton
      size={'sm'}
      label={labels.detail?.toggle(nameOf(row.original)) ?? ''}
      icon={<ChevronGlyph />}
      aria-expanded={row.expanded}
      aria-controls={row.expanded ? detailId ?? `${baseId}-detail-${row.id}` : undefined}
      onClick={() => model.toggleExpanded(row.id)}
    />
  );

  /** The row of a group: its fold, its value and its count in the first column of data, its totals under theirs */
  const renderGroup = (group: DataTableGroup, measure?: VirtualRowProps, alone = false): React.ReactNode => {
    const text = group.key === '' ? labels.group?.empty ?? '' : valueText(group.value) ?? group.key;
    const label = (
      <Stack direction={'horizontal'} align={'center'} gap={'xs'} data-slot={'data-table-group-label'}>
        <Table.ActionIconButton
          size={'sm'}
          label={labels.group?.toggle(text) ?? text}
          icon={<ChevronGlyph />}
          aria-expanded={!group.collapsed}
          onClick={() => model.toggleGroup(group.key)}
        />
        <span className={'min-w-0 truncate font-medium'}>{text}</span>
        <span className={'text-muted-foreground'}>{labels.group?.count(group.count)}</span>
      </Stack>
    );

    if (alone) {
      return label;
    }

    return (
      <Table.Row key={`group:${group.key}`} {...measure} tone={'muted'} data-slot={'data-table-group'} data-collapsed={group.collapsed || undefined}>
        {detailed && <Table.Cell />}
        {choosing && selectionLabels !== undefined && <Table.Cell />}
        {model.columns.map((column) => (
          <Table.Cell key={column.name}>
            {column.name === firstData ? label : totalOf(column, group.aggregates)}
          </Table.Cell>
        ))}
        {rowActions !== undefined && labels.actions !== undefined && <Table.Cell />}
      </Table.Row>
    );
  };

  /** A row of the body; a virtualized one carries what measures it */
  const renderRow = (row: DataTableRow<Row>, measure?: VirtualRowProps, detailId?: string): React.ReactNode => (
    <Table.Row
      key={row.id}
      {...measure}
      expanded={detailed ? row.expanded : undefined}
      tone={row.state.tone}
      selected={row.selected}
      highlighted={row.state.highlighted}
      disabled={row.state.disabled}
    >
      {detailed && <Table.Cell>{detailToggle(row, detailId)}</Table.Cell>}
      {choosing && selectionLabels !== undefined && (
        <Table.Cell>
          <Checkbox
            aria-label={selectionLabels.row(nameOf(row.original))}
            checked={row.selected}
            disabled={!row.selectable}
            onPointerDown={(event) => {
              extendRef.current = event.shiftKey;
            }}
            onKeyDown={(event) => {
              extendRef.current = event.shiftKey;
            }}
            onCheckedChange={(checked) => {
              model.selectRow(row.id, checked, extendRef.current);
              extendRef.current = false;
            }}
          />
        </Table.Cell>
      )}
      {model.columns.map((column, index) => (
        <DataTableCell
          key={column.name}
          column={column}
          row={row.original}
          onOpen={index === 0 && onRowOpen !== undefined ? () => onRowOpen(row.original) : undefined}
          to={index === 0 && rowTo !== undefined ? rowTo(row.original) : undefined}
        />
      ))}
      {rowActions !== undefined && labels.actions !== undefined && (
        <Table.Cell>
          <RowActions
            actions={rowActions(row.original)}
            fill={rowActionsFill}
            handle={menuHandle}
            id={`${baseId}-more-${row.id}`}
            moreLabel={labels.actions.more}
            name={nameOf(row.original)}
          />
        </Table.Cell>
      )}
    </Table.Row>
  );


  /** A group or a row, with its detail under it when it is open */
  const renderEntry = (entry: DataTableEntry<Row>, measure?: VirtualRowProps): React.ReactNode => {
    if (entry.kind === 'group') {
      return renderGroup(entry.group, measure);
    }

    if (!detailed || measure !== undefined) {
      return renderRow(entry.row, measure);
    }

    const detailId = `${baseId}-detail-${entry.row.id}`;

    return (
      <React.Fragment key={entry.row.id}>
        {renderRow(entry.row, undefined, detailId)}
        {entry.row.expanded && <Table.RowDetail id={detailId}>{rowDetail?.(entry.row.original)}</Table.RowDetail>}
      </React.Fragment>
    );
  };


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={'sm'}
      data-slot={'data-table'}
      data-loading={model.loading || undefined}
      data-error={failed || undefined}
      className={cn('min-w-0', baseClasses, className)}
      {...rest}
    >
      {tools && (
        <Stack direction={'horizontal'} align={'center'} gap={'sm'} wrap data-slot={'data-table-tools'}>
          {labels.search !== undefined && (
            <DataTableSearch
              value={model.state.search}
              onSearch={model.setSearch}
              label={labels.search.field}
              placeholder={labels.search.placeholder}
              clear={labels.search.clear}
            />
          )}
          {labels.count !== undefined && !model.loading && (
            <span data-slot={'data-table-count'} aria-live={'polite'} className={'text-sm text-muted-foreground'}>
              {labels.count(model.total)}
            </span>
          )}
          <Stack
            direction={'horizontal'}
            align={'center'}
            gap={'sm'}
            className={'ms-auto'}
            data-slot={'data-table-actions'}
          >
            {compact && labels.sort !== undefined && columns.some((column) => column.sortable === true) && (
              <Menu
                aria-label={labels.sort.menu}
                trigger={<Button size={'sm'} fill={'subtle'} tone={'muted'} data-slot={'data-table-sort-by'}>{labels.sort.trigger}</Button>}
              >
                <Menu.RadioGroup
                  value={model.state.sort[0] === undefined ? '' : `${model.state.sort[0].column}:${model.state.sort[0].direction}`}
                  onValueChange={(value) => {
                    const [ name, direction ] = value.split(':');
                    model.setSort(name === '' ? undefined : name, direction === 'desc' ? 'desc' : 'asc');
                  }}
                >
                  <Menu.RadioItem value={''}>{labels.sort.none}</Menu.RadioItem>
                  {columns.filter((column) => column.sortable === true).flatMap((column) => [
                    <Menu.RadioItem key={`${column.name}:asc`} value={`${column.name}:asc`}>{labels.sort?.ascending(column.header)}</Menu.RadioItem>,
                    <Menu.RadioItem key={`${column.name}:desc`} value={`${column.name}:desc`}>{labels.sort?.descending(column.header)}</Menu.RadioItem>
                  ])}
                </Menu.RadioGroup>
              </Menu>
            )}
            {groupable && labels.group !== undefined && (
              <Menu
                aria-label={labels.group.menu}
                trigger={<Button size={'sm'} fill={'subtle'} tone={'muted'} data-slot={'data-table-group-by'}>{labels.group.trigger}</Button>}
              >
                <Menu.RadioGroup value={model.groupColumn?.name ?? ''} onValueChange={(value) => model.setGroup(value === '' ? undefined : value)}>
                  <Menu.RadioItem value={''}>{labels.group.none}</Menu.RadioItem>
                  {columns.filter((column) => column.groupable === true && column.value !== undefined).map((column) => (
                    <Menu.RadioItem key={column.name} value={column.name}>{column.header}</Menu.RadioItem>
                  ))}
                </Menu.RadioGroup>
              </Menu>
            )}
            {toolbar}
            {labels.columns !== undefined && <ColumnsMenu {...columnsMenuProps(model.columnsMenu, labels.columns)} />}
          </Stack>
        </Stack>
      )}

      {filters !== undefined && filters.length > 0 && labels.filters !== undefined && (
        <FiltersBar filters={filters.map(barFilter)} onClear={model.clearFilters} labels={labels.filters} />
      )}

      <Stack gap={0} data-slot={'data-table-frame'} ref={frameRef}>
        {compact && cards !== undefined && (
          <Stack
            gap={'sm'}
            data-slot={'data-table-compact'}
            aria-busy={busy || model.loading || undefined}
            className={cn(labels.refreshing !== undefined && 'relative', refreshing && '*:pointer-events-none')}
          >
            {failed && (
              <Stack gap={'sm'} align={'center'} data-slot={'data-table-error'} className={'py-md text-center'}>
                {error}
                {onRetry !== undefined && (
                  <Button size={'sm'} fill={'soft'} tone={'secondary'} onClick={onRetry}>{labels.retry}</Button>
                )}
              </Stack>
            )}
            {!failed && model.loading && Array.from({ length: 3 }, (_, index) => <Skeleton key={index} shape={'block'} className={'h-24'} />)}
            {!failed && !model.loading && model.rows.length === 0 && <div className={'py-md text-center text-muted-foreground'}>{empty}</div>}
            {!failed && !model.loading && (
              <DataTableCards
                entries={model.entries}
                columns={model.columns}
                layout={cards.layout ?? 'card'}
                label={caption}
                item={cards.item}
                onOpen={onRowOpen}
                to={rowTo}
                renderGroup={(group) => renderGroup(group, undefined, true)}
                renderSelect={choosing && selectionLabels !== undefined
                  ? (row) => (
                    <Checkbox
                      aria-label={selectionLabels.row(nameOf(row.original))}
                      checked={row.selected}
                      disabled={!row.selectable}
                      onCheckedChange={(checked) => model.selectRow(row.id, checked)}
                    />
                  )
                  : undefined}
                renderActions={rowActions !== undefined && labels.actions !== undefined
                  ? (row) => (
                    <React.Fragment>
                      {detailed && detailToggle(row)}
                      <RowActions
                        actions={rowActions(row.original)}
                        fill={rowActionsFill}
                        handle={menuHandle}
                        id={`${baseId}-more-${row.id}`}
                        moreLabel={labels.actions?.more ?? ''}
                        name={nameOf(row.original)}
                      />
                    </React.Fragment>
                  )
                  : detailed ? detailToggle : undefined}
                renderDetail={detailed ? (row) => <div id={`${baseId}-detail-${row.id}`}>{rowDetail?.(row.original)}</div> : undefined}
              />
            )}
            {!failed && !model.loading && loadingMore === true && (
              Array.from({ length: 2 }, (_, index) => <Skeleton key={index} shape={'block'} className={'h-12'} />)
            )}
            {!failed && !model.loading && onEndReached !== undefined && (
              <EndSentinel count={model.rows.length} onEnd={onEndReached} />
            )}
            {labels.refreshing !== undefined && <BusyVeil visible={refreshWait.visible} label={labels.refreshing} />}
          </Stack>
        )}
        {!(compact && cards !== undefined) && (
          <Table
            caption={caption}
            density={density}
            dividers={dividers}
            frame={frame}
            striped={striped}
            height={height}
            maxHeight={maxHeight}
            stickyHeader={height === 'fill' || maxHeight !== undefined}
          >
            <Table.Head>
              <Table.Row>
                {detailed && (
                  <Table.Column name={DETAIL_COLUMN} kind={'actions'} align={'start'} label={labels.detail?.column ?? ''} pinned={'start'} />
                )}
                {choosing && selectionLabels !== undefined && (
                  <Table.Column name={SELECTION_COLUMN} kind={'selection'} pinned={'start'}>
                    <Checkbox
                      aria-label={selectionLabels.page}
                      checked={model.pageSelection === 'all'}
                      indeterminate={model.pageSelection === 'some'}
                      disabled={!model.rows.some((row) => row.selectable)}
                      onCheckedChange={model.selectPage}
                    />
                  </Table.Column>
                )}
                {model.columns.map((column) => (
                  <Table.Column
                    key={column.name}
                    name={column.name}
                    align={column.align}
                    overflow={column.overflow}
                    pinned={column.pinned}
                    hideBelow={column.hideBelow}
                    hideFrom={column.hideFrom}
                    {...sizingOf(column)}
                    {...sortPropsOf(model, column)}
                    {...resizePropsOf(model, column, resizable ? labels.resize : undefined)}
                  >
                    {column.header}
                  </Table.Column>
                ))}
                {rowActions !== undefined && labels.actions !== undefined && (
                  <Table.Column name={ACTIONS_COLUMN} kind={'actions'} label={labels.actions.column} pinned={'end'} />
                )}
              </Table.Row>
            </Table.Head>

            <Table.Body busy={busy || model.loading} busyLabel={model.loading ? undefined : labels.refreshing}>
              {failed && (
                <Table.Empty>
                  <Stack gap={'sm'} align={'center'} data-slot={'data-table-error'}>
                    {error}
                    {onRetry !== undefined && (
                      <Button size={'sm'} fill={'soft'} tone={'secondary'} onClick={onRetry}>{labels.retry}</Button>
                    )}
                  </Stack>
                </Table.Empty>
              )}

              {!failed && model.loading && <Table.SkeletonRows rows={Math.min(model.state.pageSize, 8)} />}

              {!failed && !model.loading && model.rows.length === 0 && <Table.Empty>{empty}</Table.Empty>}

              {!failed && (virtualized
                ? (
                  <VirtualRows
                    rows={model.entries}
                    frame={frameRef}
                    estimate={ROW_ESTIMATE[density ?? 'regular']}
                    render={renderEntry}
                    onEnd={onEndReached}
                  />
                )
                : model.entries.map((entry) => renderEntry(entry)))}

              {!failed && !model.loading && loadingMore === true && <Table.SkeletonRows rows={2} />}
            </Table.Body>

            {footed && !failed && !model.loading && model.total > 0 && (
              <Table.Footer>
                <Table.Row>
                  {detailed && <Table.Cell />}
                  {choosing && selectionLabels !== undefined && <Table.Cell />}
                  {model.columns.map((column) => (
                    <Table.Cell key={column.name} data-slot={'data-table-total'}>
                      {column.aggregate === undefined
                        ? (column.name === firstData ? labels.total : null)
                        : totalOf(column, model.aggregates)}
                    </Table.Cell>
                  ))}
                  {rowActions !== undefined && labels.actions !== undefined && <Table.Cell />}
                </Table.Row>
              </Table.Footer>
            )}
          </Table>
        )}

        {choosing && selectionLabels?.bar !== undefined && (
          selectionLabels.bar.selectAll === undefined
            ? (
              <SelectionBar
                count={model.selectedCount}
                actions={barActions}
                onClear={model.clearSelection}
                labels={selectionLabels.bar}
              />
            )
            : (
              <SelectionBar
                count={model.selectedCount}
                actions={barActions}
                onClear={model.clearSelection}
                total={model.selectableCount}
                onSelectAll={model.selectAll}
                labels={{ ...selectionLabels.bar, selectAll: selectionLabels.bar.selectAll }}
              />
            )
        )}
      </Stack>

      {rowActions !== undefined && labels.actions !== undefined && (
        <RowActionsMenu handle={menuHandle} label={labels.actions.menu} />
      )}

      {paginate && pagination !== undefined && !failed && model.total > 0 && model.groupColumn === undefined && (
        sizeLabels === undefined
          ? (
            <Pagination
              page={model.pagination.page}
              pageSize={model.pagination.pageSize}
              total={model.total}
              onPageChange={model.pagination.onPageChange}
              busy={busy}
              labels={pagination}
            />
          )
          : (
            <Pagination
              page={model.pagination.page}
              pageSize={model.pagination.pageSize}
              total={model.total}
              pageSizes={model.pagination.pageSizes}
              onPageChange={model.pagination.onPageChange}
              onPageSizeChange={model.pagination.onPageSizeChange}
              busy={busy}
              labels={{ ...pagination, ...sizeLabels }}
            />
          )
      )}
    </Stack>
  );

}

DataTable.displayName = 'DataTable';
