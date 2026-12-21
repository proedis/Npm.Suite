import type * as React from 'react';

import type { DialogDiscard, DialogLabels, DialogSize } from '@proedis/ui/overlays/dialog';

import type { DataTableCardsOption, DataTableLabels, DataTableSelectionLabels } from '../data-table/DataTable';
import type { DataTableColumn, DataTableFilter, DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

/** Why a row cannot be chosen: a short note beside its first value, and the sentence a screen reader hears */
export interface ModalSelectorUnavailable {
  /** Shown beside the first value, quiet: `Already there` */
  readonly note: string;

  /** Read by assistive technology in place of the note: `Already on the service` */
  readonly reason: string;
}

/** The words of the button that shows the rows chosen alone, in the footer of a choice of many */
export interface ModalSelectorChosenLabels {
  /** While every row shows: `Show only the chosen ones` */
  readonly show: string;

  /** While the rows chosen show alone: `Show every row` */
  readonly all: string;
}

/** Every word of the selector, those of its dialog and of its table among them: the package ships none */
export interface ModalSelectorLabels {
  /** What the table is, for assistive technology: its `caption` */
  readonly caption: string;

  /** The words of the dialog: its x, the veil of a confirmation */
  readonly dialog: DialogLabels;

  /** The words of the table: its search, its pages, its count. Not those of its choice, which are `selection` */
  readonly table: DataTableLabels;

  /** The button that closes without choosing */
  readonly cancel: string;

  /** How many rows are chosen, in the footer: `2 chosen` */
  readonly selected: (count: number) => string;

  /** What the dialog says when `onConfirm` rejects: the choice stays, to try again */
  readonly confirmError: React.ReactNode;

  /** The names of the boxes, in a choice of many: the box of the page and the box of a row */
  readonly selection?: Omit<DataTableSelectionLabels, 'bar'>;

  /** Given, a choice of many shows its rows chosen alone from a button of the footer */
  readonly chosen?: ModalSelectorChosenLabels;
}

/** What the two choices share: the dialog, the table, the words */
export interface StrictModalSelectorCommonProps<Row> {
  /** Controlled only, as the dialog */
  open: boolean;
  onOpenChange: (open: boolean) => void;

  /** The title of the dialog: what is chosen, and for what */
  title: React.ReactNode;

  /** The context, under the title */
  description?: React.ReactNode;

  /** A 32px box beside the title, and its tone, as the dialog */
  icon?: React.ReactNode;
  iconTone?: 'primary' | 'muted';

  /** The width of the dialog. Defaults to `lg` */
  size?: DialogSize;

  /** Where the focus goes on closing when the control that opened it is gone */
  returnFocus?: { readonly current: HTMLElement | null } | (() => HTMLElement | null);

  /** The columns of the table, as `DataTable` takes them */
  columns: readonly DataTableColumn<Row>[];

  /** What identifies a row: the choice keeps the rows by it */
  rowKey: (row: Row) => string;

  /** What a row is called, in the name of its box */
  rowName: (row: Row) => string;

  /** The rows: every row in memory, or the page of a server with `mode="server"`. `undefined` while they load */
  rows: readonly Row[] | undefined;

  /** The rows are being asked again: the rows on screen stay, as the table does */
  busy?: boolean;

  /** What went wrong loading the rows, in their place */
  error?: React.ReactNode;

  /** Ask for the rows again: a button under the error, with `labels.table.retry` */
  onRetry?: () => void;

  /** The filters of the table, with `labels.table.filters` */
  filters?: readonly DataTableFilter<Row>[];

  /** The rows as cards under a breakpoint, as the table draws them */
  cards?: DataTableCardsOption<Row>;

  /** What the table shows when it has no rows */
  empty: React.ReactNode;

  /**
   * A row that cannot be chosen, and why: out of the choice, its note beside its first value. A row of
   * `value` is never unavailable: it was given, and can be left
   */
  unavailable?: (row: Row) => ModalSelectorUnavailable | undefined;

  /** The text of the button that confirms, given how many rows are chosen: `Add 2 types` */
  confirmLabel: (count: number) => string;

  /** Every word the selector shows */
  labels: ModalSelectorLabels;

  className?: string;
}

/** One row, chosen by pressing it */
export interface StrictSingleModalSelectorProps<Row> extends StrictModalSelectorCommonProps<Row> {
  multiple?: false;

  /** The row chosen when the dialog opens, or none */
  value: Row | null;

  /**
   * The row confirmed. A promise keeps the dialog open under its veil until it settles; anything else
   * returned closes it at once
   */
  onConfirm: (row: Row) => unknown;
}

/** Many rows, chosen with their boxes across the pages */
export interface StrictMultipleModalSelectorProps<Row> extends StrictModalSelectorCommonProps<Row> {
  multiple: true;

  /** The rows chosen when the dialog opens */
  value: readonly Row[];

  /**
   * The rows confirmed, in the order they were chosen. A promise keeps the dialog open under its veil until it
   * settles; anything else returned closes it at once
   */
  onConfirm: (rows: readonly Row[]) => unknown;

  /** The texts of "Discard changes?", asked before closing on a choice that differs from `value` */
  discard: DialogDiscard;

  /** The names of the boxes are required here */
  labels: ModalSelectorLabels & Required<Pick<ModalSelectorLabels, 'selection'>>;
}

/**
 * Who searches, sorts and pages the rows: the selector, over every row in memory; or a server, which
 * keeps the request in the caller's state and sends a page with its `total`. The choice is never in it:
 * the caller's `onStateChange` is called for the page, the order, the search and the filters alone
 */
export type ModalSelectorModeProps =
  | { mode?: 'client'; total?: never; state?: never; onStateChange?: never }
  | {
    mode: 'server';

    /** How many rows the server holds for the search */
    total: number;

    /** The request, kept by the caller */
    state: DataTableState;

    /** Every change of the request; the choice it holds is the caller's own, left as it was */
    onStateChange: (state: DataTableState, change: DataTableStateChange) => void;
  };

/** One row or many: `multiple` tells them apart */
export type StrictModalSelectorProps<Row> = StrictSingleModalSelectorProps<Row> | StrictMultipleModalSelectorProps<Row>;

/** The choice of one row, in memory or from a server */
export type SingleModalSelectorProps<Row> = StrictSingleModalSelectorProps<Row> & ModalSelectorModeProps;

/** The choice of many rows, in memory or from a server */
export type MultipleModalSelectorProps<Row> = StrictMultipleModalSelectorProps<Row> & ModalSelectorModeProps;

/** Every prop of the selector: one row or many, in memory or from a server */
export type ModalSelectorProps<Row> = SingleModalSelectorProps<Row> | MultipleModalSelectorProps<Row>;
