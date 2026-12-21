import type * as React from 'react';

import type { MediaBreakpoint, Tone } from '@proedis/ui/core';
import type { ButtonFill } from '@proedis/ui/actions/button';
import type {
  TableColumnAlign,
  TableColumnOverflow,
  TableColumnPin,
  TableColumnSizingProps,
  TableRowTone
} from '@proedis/ui/data/table';


/* --------
 * Values
 * -------- */

/** What a column reads from a row: what it sorts by, and what it shows when it has no `cell` */
export type DataTableValue = string | number | boolean | Date | null | undefined;

/**
 * A cell drawn as an item, with the names of the props of `Table.Cell`: a title, and around it what
 * the cell holds of the row. What `cell` returns when a value is more than a line of text
 */
export interface DataTableCellContent {
  /** Before the text: an avatar, an icon */
  readonly leading?: React.ReactNode;

  /** A small accent over the title */
  readonly eyebrow?: React.ReactNode;

  /** The value of the cell */
  readonly title: React.ReactNode;

  /** A line under the title */
  readonly description?: React.ReactNode;

  /** After the text: a badge, a count */
  readonly trailing?: React.ReactNode;
}


/* --------
 * Columns
 * -------- */

/**
 * How a column reads its rows: a `value`, which it shows and may sort by, with a `cell` to draw it
 * otherwise; or a `cell` alone, which shows something no order can follow, and so does not sort.
 */
export type DataTableColumnSource<Row> =
  | {
    readonly value: (row: Row) => DataTableValue;
    readonly cell?: (row: Row) => React.ReactNode | DataTableCellContent;
    readonly sortable?: boolean;
  }
  | {
    readonly value?: never;
    readonly cell: (row: Row) => React.ReactNode | DataTableCellContent;
    readonly sortable?: false;
  };

/** A column of the table, with the names of the props of `Table.Column`, and what the engine needs on top */
export interface DataTableColumnBase {
  /** What identifies the column: the `name` of its `Table.Column`, and its key in the state */
  readonly name: string;

  /** What the column is called, in its header and in the menu of the columns */
  readonly header: string;

  /** Where the values sit, the header with them. Defaults to `start` */
  readonly align?: TableColumnAlign;

  /** What a value wider than the column does. Defaults to `truncate` */
  readonly overflow?: TableColumnOverflow;

  /** Keep the column on this side while the table scrolls sideways */
  readonly pinned?: TableColumnPin;

  /** Leave the screen under this breakpoint, whatever the state says */
  readonly hideBelow?: MediaBreakpoint;

  /** Leave the screen from this breakpoint, whatever the state says */
  readonly hideFrom?: MediaBreakpoint;

  /** A first press sorts from the highest value down: dates and amounts, read from the latest or the largest */
  readonly sortDescFirst?: boolean;

  /** On screen when nobody chose. Defaults to `true` */
  readonly defaultVisible?: boolean;

  /** Whether a person can take the column off screen: the code of a record cannot. Defaults to `true` */
  readonly hideable?: boolean;

  /**
   * How long the column stays when the table is too narrow for every column: the lowest leaves first,
   * measured against the width the table has. Without a priority, or with `hideable: false`, a column
   * never leaves. The menu of the columns shows one that left as out of reach
   */
  readonly priority?: number;

  /** What the footer and the rows of a group show under this column: the total of its values, by its `value` */
  readonly aggregate?: DataTableAggregate;

  /** How a total of the column reads: an amount with its unit. Defaults to the number as it is */
  readonly total?: (value: number) => React.ReactNode;

  /** A person can group the rows by this column, which has a `value`. Defaults to `false` */
  readonly groupable?: boolean;

  /**
   * Its place in a card, when the table is drawn as cards: `title` the name of the card (the first column
   * of data when none says it), `hidden` nowhere. Defaults to a field, its header over its value
   */
  readonly card?: 'title' | 'hidden';
}

/** How the values of a column are totalled: added up, their mean, the least, the largest, how many are given */
export type DataTableAggregate = 'sum' | 'average' | 'min' | 'max' | 'count';

export type DataTableColumn<Row> = DataTableColumnBase & DataTableColumnSource<Row> & TableColumnSizingProps;


/* --------
 * State
 * -------- */

export type DataTableSortDirection = 'asc' | 'desc';

/** One column the rows follow, and which way */
export interface DataTableSort {
  readonly column: string;
  readonly direction: DataTableSortDirection;
}

/**
 * The view of a table, everything a person changes on it: the order, the page and its size, the
 * columns on screen. Plain data, so it can be kept, saved, put in an address or sent to a server.
 */
export interface DataTableState {
  /** The columns the rows follow, the first one first. Empty: the order of the rows as given */
  readonly sort: readonly DataTableSort[];

  /** The page on screen, from 1 */
  readonly page: number;

  /** How many rows a page holds */
  readonly pageSize: number;

  /** The columns a person put on screen or took off, by name: a column not named keeps its default */
  readonly columns: Readonly<Record<string, boolean>>;

  /** The rows chosen. Neither the order nor the page changes it; a new search empties "every row but" */
  readonly selection: DataTableSelection;

  /** The text searched, as the field committed it; empty when none */
  readonly search: string;

  /**
   * The order a person gave the columns, by name. A column not named keeps its place after the column
   * before it by default, so one added in a later release finds its place. Left out, the order given
   */
  readonly order?: readonly string[];

  /** The side a person pinned a column to, or `none` to free one pinned by default. A column not named keeps its default */
  readonly pins?: Readonly<Record<string, DataTablePin>>;

  /** The width a person gave a column, in pixels: it takes it whatever its measures said */
  readonly widths?: Readonly<Record<string, number>>;

  /** The column the rows are grouped by, a group a row each value, every row on one page */
  readonly group?: string;

  /** The groups folded, by key: their rows hidden, their row of totals kept */
  readonly collapsed?: readonly string[];

  /** The rows opened on their detail, by key */
  readonly expanded?: readonly string[];

  /** The value of every filter set, by its `id`: the values of a list, or a period of days */
  readonly filters?: Readonly<Record<string, DataTableFilterValue>>;
}

/** What a filter holds: one value, the values chosen, or a period of days (`YYYY-MM-DD`) */
export type DataTableFilterValue = string | readonly string[] | { readonly from: string | null; readonly to: string | null };

/** The base of every filter: what identifies it, what it is called, and where it reads a row */
interface DataTableFilterBase<Row> {
  /** What identifies the filter in the state, and the name of the param a server receives unless `param` says another */
  readonly id: string;

  /** The name on its button */
  readonly label: string;

  /** The name of the param a server receives. Defaults to `id` */
  readonly param?: string;

  /** What the filter reads of a row in memory. Defaults to the `value` of the column of the same name */
  readonly read?: (row: Row) => DataTableValue;
}

/** A filter of a list: one value, or several with `multiple`. A boolean is a list of two */
export interface DataTableListFilter<Row> extends DataTableFilterBase<Row> {
  readonly kind: 'list';
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly multiple?: boolean;
}

/** A filter of a period of days, on a column of dates */
export interface DataTableDateFilter<Row> extends DataTableFilterBase<Row> {
  readonly kind: 'date';
}

export type DataTableFilter<Row> = DataTableListFilter<Row> | DataTableDateFilter<Row>;

/** Where a person pins a column: a side, or `none` for no side at all */
export type DataTablePin = 'start' | 'end' | 'none';

/** The part of the state a person expects to find again: the order of the rows, the size of a page, the columns as arranged */
export type DataTablePreferences = Pick<DataTableState, 'sort' | 'pageSize' | 'columns' | 'order' | 'pins' | 'widths' | 'group'>;

/** Where the preferences of a table are kept: read once when it mounts, written on every change of one */
export interface DataTablePersistence {
  /** The preferences kept, or nothing the first time. Synchronous: a store that answers later passes `defaultState` when ready */
  readonly load: () => Partial<DataTablePreferences> | undefined;

  /** Keep the preferences, after a change of one of them */
  readonly save: (preferences: DataTablePreferences) => void;
}

/** What changed in the state, handed with it: a page that keeps only the order, or only the columns, reads it */
export type DataTableStateChange =
  | 'sort' | 'page' | 'pageSize' | 'columns' | 'order' | 'pin' | 'width' | 'selection' | 'search' | 'group' | 'collapse' | 'expand'
  | 'filter';


/* --------
 * Selection
 * -------- */

/**
 * The rows chosen, by key. With `all` false, `ids` are the rows chosen; with `all` true, every row is
 * chosen but `ids`, so "every row but three" holds on a server too, where the keys of the rows are not
 * all known. The shape of a request.
 */
export interface DataTableSelection {
  readonly all: boolean;
  readonly ids: readonly string[];
}

/** How much of the rows of a page are chosen: what the box of the header shows */
export type DataTablePageSelection = 'all' | 'some' | 'none';


/* --------
 * Rows
 * -------- */

/** How a row stands apart: the tones and the states of a row of the parts */
export interface DataTableRowState {
  /** A tone of its own: a late round, a failed payment. Defaults to `default` */
  readonly tone?: TableRowTone;

  /** Marked: the row open beside the table, the one just added */
  readonly highlighted?: boolean;

  /** Muted, and out of the choice. Its actions stay, each with its own `disabled` */
  readonly disabled?: boolean;
}

/** An action on one row: a button with its icon and its name in a tooltip */
export interface DataTableRowAction {
  /** What identifies the action among the others of the row */
  readonly key: string;

  /** Its name: the tooltip and the accessible name of its button, or its line in the menu */
  readonly label: string;

  /** Its glyph, as a node: the package imports no icon library */
  readonly icon: React.ReactNode;

  /**
   * Its colour: one of the seven tones, or `default`, the quiet ink of the row (`muted`). A `destructive` one is
   * red in the menu too, where the others keep the ink of the menu. Defaults to `default`
   */
  readonly tone?: 'default' | Tone;

  /** Its fill, as a button. Defaults to the `rowActionsFill` of the table, `ghost` undeclared */
  readonly fill?: ButtonFill;

  /** Out of reach on this row */
  readonly disabled?: boolean;

  /** The press */
  readonly onSelect: () => void;
}
