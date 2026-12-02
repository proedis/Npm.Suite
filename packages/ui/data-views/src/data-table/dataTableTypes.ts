import type * as React from 'react';

import type { LinkTarget } from '@proedis/ui/core';
import type { Tone, ToneFill } from '@proedis/ui/core';

import type { AvatarGroupItem, AvatarIdentity } from '@proedis/ui/display/person';

import type { MultiSelectLabels } from '@proedis/ui/forms/multi-select';

import type { TableCellTone, TableRowTone } from '@proedis/ui/data/table';

import type { RangeDatePickerLabels } from '@proedis/dates/range-date-picker';


/* --------
 * Columns
 * -------- */

/** What a column holds: format, alignment, the direction of the first click, the width and the empty value follow */
export type DataTableColumnKind =
  | 'code'
  | 'reference'
  | 'person'
  | 'text'
  | 'enum'
  | 'status'
  | 'date'
  | 'datetime'
  | 'number'
  | 'boolean'
  | 'custom';

/** The formats of a `number` column, applied by the formatters the application provides */
export type DataTableNumberFormat =
  | 'integer'
  | 'decimal'
  | 'quantity'
  | 'weight'
  | 'distance'
  | 'percentage'
  | 'duration'
  | 'currency';

/** 64, 96, 140 and 200px, or the rest of the row: one column only takes it */
export type DataTableColumnWidth = 'xs' | 'sm' | 'md' | 'lg' | 'fill';

/** A person in a `person` cell: the avatar, the name and, when it has one, the page it opens */
export interface DataTablePersonValue {
  readonly avatar: AvatarIdentity;
  readonly name: string;
  readonly target?: LinkTarget;
}

/** The tone of a status badge, from the module's map of the value */
export interface DataTableStatusTone {
  readonly tone: Tone;
  readonly fill?: ToneFill;
}

interface DataTableColumnBase<TData> {
  /** Stable: the key of the order and of the user's preferences */
  readonly id: string;

  /** The header, already translated */
  readonly header: string;

  /** Where the value is read: a key of the row, or a function. Defaults to the key named like the `id` */
  readonly accessor?: (keyof TData & string) | ((row: TData) => unknown);

  /** Defaults to `md`; `fill` takes the rest of the row */
  readonly width?: DataTableColumnWidth;

  /** The column sorts only when it says so */
  readonly sortable?: boolean;

  /** The field the server sorts by, when it differs from the `id`. Read by `sortingToFields` */
  readonly sortKey?: string;

  /** Whether "Columns" can hide it. Defaults to `true`; a `code` column never hides */
  readonly hideable?: boolean;

  /** Hidden until the user shows it */
  readonly defaultHidden?: boolean;

  /** The control of the column in the row of filters. Without it the column has no filter */
  readonly filter?: DataTableColumnFilter;

  /** The ink of a cell from its value: a late date in `destructive`, a total in `success` */
  readonly cellTone?: (value: unknown, row: TData) => TableCellTone | undefined;
}

/** A link to the record: weight 500, the first column after the checkbox, pinned, never hidden */
export interface DataTableCodeColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'code';
  readonly target?: (row: TData) => LinkTarget | undefined;
}

/** Another entity (a town, a contract): a link at weight 400, or text without a destination */
export interface DataTableReferenceColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'reference';
  readonly target?: (row: TData) => LinkTarget | undefined;
}

/**
 * One person (`DataTablePersonValue`) with avatar 24 and the name as a link, or several
 * (`AvatarGroupItem[]`) as an avatar group, which never sorts. Sorted by the name, as it reads.
 */
export interface DataTablePersonColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'person';

  /** The name and the head of the list of a group: "Operators: Rossi Mario, Bianchi Laura" */
  readonly group?: (items: readonly AvatarGroupItem[], row: TData) => { label: string; title: React.ReactNode };
}

/** Text, an enum label, a date or a boolean: nothing to add to the column */
export interface DataTablePlainColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'text' | 'enum' | 'date' | 'datetime' | 'boolean';
}

/** A badge with its dot: the label from the enum formatter, tone and fill from the module's map */
export interface DataTableStatusColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'status';
  readonly tone: (value: unknown, row: TData) => DataTableStatusTone;
}

/** Right aligned, tabular figures, unit and decimals from the formatter */
export interface DataTableNumberColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'number';

  /** Defaults to `integer` */
  readonly format?: DataTableNumberFormat;
}

/** The way out for what the kinds do not cover. It has to be justified in review */
export interface DataTableCustomColumn<TData> extends DataTableColumnBase<TData> {
  readonly kind: 'custom';
  readonly cell: (row: TData) => React.ReactNode;

  /** Defaults to `start` */
  readonly align?: 'start' | 'center' | 'end';

  /** The direction of the first click. Defaults to ascending */
  readonly sortDescFirst?: boolean;
}

export type DataTableColumn<TData> =
  | DataTableCodeColumn<TData>
  | DataTableReferenceColumn<TData>
  | DataTablePersonColumn<TData>
  | DataTablePlainColumn<TData>
  | DataTableStatusColumn<TData>
  | DataTableNumberColumn<TData>
  | DataTableCustomColumn<TData>;


/* --------
 * Filters
 * -------- */

/** One choice of an `options` filter */
export interface DataTableFilterOption {
  readonly value: string;
  readonly label: string;
}

/**
 * The control of a column in the row of filters, and how a client table applies its value:
 *
 * - `text`: the formatted value contains the text, case and accents aside;
 * - `options`: the value is one of the chosen ones;
 * - `boolean`: the value is `true` or `false`;
 * - `number`: the value is inside the range, both ends included;
 * - `date`: the day of the value is inside the range, both ends included.
 */
export type DataTableColumnFilter =
  | { readonly kind: 'text' }
  | { readonly kind: 'options'; readonly options: readonly DataTableFilterOption[] }
  | { readonly kind: 'boolean' }
  | { readonly kind: 'number' }
  | { readonly kind: 'date' };

/** Two ends, either one open */
export interface DataTableRange<T> {
  readonly from?: T;
  readonly to?: T;
}

/** The value of a filter: text, the chosen options, a boolean, a range of numbers or of days (`2026-11-16`) */
export type DataTableFilterValue =
  | string
  | readonly string[]
  | boolean
  | DataTableRange<number>
  | DataTableRange<string>;


/* --------
 * State
 * -------- */

/** One column of the order */
export interface DataTableSort {
  readonly id: string;
  readonly desc: boolean;
}

/** Everything a page keeps of a table, usually in its address */
export interface DataTableState {
  /** Never empty: the default order shows its arrow too */
  readonly sorting: readonly DataTableSort[];
  readonly pageIndex: number;
  readonly pageSize: number;

  /** `false` for a hidden column; a column missing from the map follows its `defaultHidden` */
  readonly columnVisibility: Readonly<Record<string, boolean>>;

  /** The value of each filter of the row of filters, by column id. An empty filter is not in the map */
  readonly columnFilters: Readonly<Record<string, DataTableFilterValue>>;

  /** The text searched in every visible column. A client table applies it; a server one reports it */
  readonly globalFilter: string;
}

/**
 * What changed, for a page that writes only some parts to the address. `filters` is a new `filterKey`,
 * `rows` a page past the last one brought back after the rows dropped.
 */
export type DataTableStateChange =
  | 'sorting'
  | 'page'
  | 'pageSize'
  | 'columnVisibility'
  | 'columnFilters'
  | 'globalFilter'
  | 'filters'
  | 'rows';

/**
 * Where a table keeps the user's choices between visits. `load` is read once, when the table mounts,
 * and wins over `defaultState`; the controlled `state` wins over both. `save` hears every change.
 */
export interface DataTablePersistence {
  readonly load: () => Partial<DataTableState> | null | undefined;
  readonly save: (state: DataTableState, change: DataTableStateChange) => void;
}

/**
 * The rows chosen: by id, or every row of the filter but a few. Outside the engine, because the
 * engine can only choose rows it has loaded.
 */
export type DataTableSelection =
  | { readonly all?: false; readonly ids: readonly string[] }
  | { readonly all: true; readonly excludedIds: readonly string[] };

export type DataTableStatus = 'loading' | 'fetching' | 'error' | 'ready';


/* --------
 * Actions
 * -------- */

/** An action on a row, as data: the ⋯ shows them all, the row up to three of them as icon buttons */
export interface DataTableRowAction {
  readonly id: string;
  readonly label: string;

  /** A Lucide icon at 16px. An action shown on the row needs one; in the menu every action has one, or none has */
  readonly icon?: React.ReactNode;

  /** The destructive one goes last, after a separator, and always opens a confirmation */
  readonly tone?: 'default' | 'destructive';

  /** Reachable and not run: `description` says why. An action not available without a reason is left out */
  readonly disabled?: boolean;
  readonly description?: React.ReactNode;

  readonly onSelect?: () => void;
  readonly to?: LinkTarget;
}

export interface DataTableRowActions {
  readonly actions: readonly DataTableRowAction[];

  /**
   * The ids of `actions` shown on the row as icon buttons. When they are every action, up to three
   * and no menu; otherwise the first two and the ⋯ with all of them. An id with no action keeps its
   * place empty: the buttons never slide.
   */
  readonly inline?: readonly string[];
}

/** An action on the selected rows */
export interface DataTableSelectionAction {
  readonly id: string;
  readonly label: string;

  /** The label in the menu of a right click on a selected row: "Delete 3 reports" */
  readonly menuLabel?: (count: number) => string;

  readonly icon?: React.ReactNode;
  readonly tone?: 'default' | 'destructive';
  readonly disabled?: boolean;
  readonly description?: React.ReactNode;

  /** Whether it works on a filter too: only when every action does, "Select all" appears */
  readonly supportsAll?: boolean;

  readonly onSelect: (selection: DataTableSelection) => void;
}


/* --------
 * Texts
 * -------- */

/** Every text of the table. The ones naming the entity are written once per entity by the module */
export interface DataTableLabels<TData> {
  /** The hidden header of the actions column: "Actions" */
  readonly actionsHeader: string;

  /** Name and tooltip of the ⋯ of a row: "Actions" */
  readonly rowMenu: string;

  /** The name of the menu of a row: "Actions on SG-2038" */
  readonly rowMenuLabel: (row: TData) => string;

  /** The name of the menu of the selection: "Actions on the 3 selected" */
  readonly selectionMenuLabel: (count: number) => string;

  readonly selectPage: string;
  readonly selectRow: (row: TData) => string;

  readonly rowsPerPage: string;
  readonly firstPage: string;
  readonly previousPage: string;
  readonly nextPage: string;
  readonly lastPage: string;

  /** Name and tooltip of the columns button, and title of its panel */
  readonly columns: string;
  readonly columnsReset: string;

  /** Under the code column in the panel: why it cannot be hidden */
  readonly columnsLocked: string;

  /** The close button of the columns panel */
  readonly close: string;

  /** The accessible name of an empty cell, read in place of `noValueMark` */
  readonly noValue: string;

  /** What an empty cell shows, hidden from a screen reader. Defaults to `-` */
  readonly noValueMark?: string;
  readonly yes: string;
  readonly no: string;

  readonly retry: string;
  readonly clearFilters: string;
  readonly clearFiltersAndSearch: string;

  /** "Clear selection", when every row of the filter is selected */
  readonly clearSelection: string;

  /** "Deselect", at the end of the selection bar */
  readonly deselect: string;

  /** Name and tooltip of the ⋯ of the selection bar: "More actions" */
  readonly moreActions: string;

  /** "No report with these filters" */
  readonly noResults: string;
  readonly noResultsHint?: string;

  readonly error: string;
  readonly errorHint?: string;
  readonly invalidView: string;
  readonly invalidViewHint?: string;

  /** "312 reports", with the domain plural */
  readonly count: (count: number) => string;

  /** "1–50 of 312" */
  readonly range: (from: number, to: number, total: number) => string;

  /** "3 reports selected" */
  readonly selected: (count: number) => string;

  /** "Select all 312" */
  readonly selectAll: (count: number) => string;

  /** "311 reports selected, all but 1" */
  readonly allSelected: (count: number, excluded: number) => string;

  /** The announcement of a new order: "Sorted by Town, ascending" */
  readonly sortedBy: (column: string, direction: 'asc' | 'desc') => string;

  /** In the name of a sort button past the first: "second sort, ascending" */
  readonly sortPriority: (position: number, direction: 'asc' | 'desc') => string;

  /** The description of the columns button when the columns are not the default ones: "2 changed" */
  readonly columnsChanged: (count: number) => string;

  /** In the footer, when a page did not arrive: "Rows 101–150 did not arrive." */
  readonly rowsError: (from: number, to: number) => string;

  /** The texts of the row of filters. Required as soon as a column has a `filter` */
  readonly filters?: DataTableFilterLabels;

  /** The name of the search of the toolbar and of its clear button. Required with `searchable` */
  readonly search?: { readonly label: string; readonly placeholder?: string; readonly clear: string };
}

/** The texts of the row of filters */
export interface DataTableFilterLabels {
  /** The name of the row, for assistive technology: "Filters" */
  readonly row: string;

  /** The name of the filter of a column: "Filter by Town" */
  readonly filter: (column: string) => string;

  /** The two ends of a range of numbers: "From", "To" */
  readonly from: string;
  readonly to: string;

  /** The empty choice of a `boolean` filter: "Any" */
  readonly any: string;

  /** The clear button of a text filter and of a `boolean` one */
  readonly clear: string;

  readonly options: MultiSelectLabels;
  readonly dates: RangeDatePickerLabels;
}

/** How a row stands apart: a soft tone, the eye drawn to it, or not acted on */
export interface DataTableRowModifiers {
  readonly tone?: TableRowTone;
  readonly highlighted?: boolean;
  readonly disabled?: boolean;
}

/** The empty table at first use: the page's text and, unless it is already in the header, an action */
export interface DataTableEmpty {
  readonly icon: React.ReactNode;
  readonly title: React.ReactNode;
  readonly description?: React.ReactNode;
  readonly action?: {
    readonly label: string;
    readonly onClick?: () => void;
    readonly target?: LinkTarget;
    readonly icon?: React.ReactNode;
  };
}
