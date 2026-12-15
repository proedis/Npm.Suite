import * as React from 'react';

import { optionalContextBuilder } from '@proedis/react';

import { NO_COLUMNS } from './tableStore';

import type { TableColumnEntry, TableStore } from './tableStore';


/* --------
 * Table
 * -------- */

export interface TableContextValue {
  /** The registry of the columns, `null` outside a table */
  readonly store: TableStore | null;

  /** The even rows of the body with no fill of their own take the stripe */
  readonly striped: boolean;

  /** The role a cell takes: `gridcell` when the table is a grid or a treegrid, `cell` otherwise */
  readonly cellRole: 'cell' | 'gridcell';
}

export const [ TableContext, useTableContext ] = optionalContextBuilder<TableContextValue>(
  'Table',
  { store: null, striped: false, cellRole: 'cell' }
);


/* --------
 * Section
 * -------- */

/** The section a row is in: the row of the headers declares the columns, the others read them */
export interface TableSectionValue {
  readonly section: 'head' | 'body' | 'foot';

  /** The headers are hidden from the eye, and kept for assistive technology and for the widths */
  readonly visuallyHidden: boolean;
}

export const [ TableSectionContext, useTableSection ] = optionalContextBuilder<TableSectionValue>(
  'Table.Section',
  { section: 'body', visuallyHidden: false }
);


/* --------
 * Row
 * -------- */

/** What a row says to the parts inside it */
export interface TableRowValue {
  /** The row cannot be acted on: its trigger is disabled too */
  readonly disabled: boolean;
}

export const [ TableRowContext, useTableRow ] = optionalContextBuilder<TableRowValue>('Table.Row', { disabled: false });


/* --------
 * Position in a row
 * -------- */

/** Where a cell sits in its row, worked out by the row from the cells before it */
export interface TableSlot {
  /** The position of the first column the cell covers */
  readonly position: number;

  /** How many columns it covers */
  readonly span: number;
}

export const [ TableSlotContext, useTableSlot ] = optionalContextBuilder<TableSlot | null>('Table.Slot', null);


/* --------
 * Column of a cell
 * -------- */

const subscribeToNothing = (): (() => void) => () => undefined;

const noColumn = (): undefined => undefined;

/**
 * The column a cell belongs to: the one named by `column` when the cell gives one, the one a header
 * declared at the position of the cell otherwise. A cell reads it alone, so a change to one column
 * renders the cells of that column and no other.
 */
export function useTableColumn(column?: string): TableColumnEntry | undefined {
  const { store } = useTableContext();
  const slot = useTableSlot();
  const position = slot?.position;

  return React.useSyncExternalStore(
    store?.subscribe ?? subscribeToNothing,
    () => {
      if (!store) {
        return undefined;
      }

      if (column !== undefined) {
        return store.getColumnByName(column);
      }

      return position !== undefined ? store.getColumnAt(position) : undefined;
    },
    noColumn
  );
}


const noColumns = (): readonly TableColumnEntry[] => NO_COLUMNS;

/**
 * Every column of the table, for the parts that span them or stand in for them (the empty row, the rows
 * of a first load): they render again when a column comes or goes, and only then.
 */
export function useTableColumns(): readonly TableColumnEntry[] {
  const { store } = useTableContext();

  return React.useSyncExternalStore(store?.subscribe ?? subscribeToNothing, store?.getColumns ?? noColumns, noColumns);
}


const noSpans = (): undefined => undefined;

/**
 * The spans of a cell covering more than one column, at every breakpoint, as the store writes them
 * (`2,2,1,1,1,1`): a column hidden at a breakpoint takes a column off the span there. `undefined` for a
 * cell covering one column, which reads nothing.
 */
export function useTableSpans(span: number | undefined): string | undefined {
  const { store } = useTableContext();
  const position = useTableSlot()?.position;

  return React.useSyncExternalStore(
    store?.subscribe ?? subscribeToNothing,
    () => (store && position !== undefined && span !== undefined ? store.getSpansAt(position, span) : undefined),
    noSpans
  );
}
