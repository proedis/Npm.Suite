import * as React from 'react';

import { optionalContextBuilder } from '@proedis/react';

import type { TableColumnEntry, TableStore } from './tableStore';


/* --------
 * Table
 * -------- */

export interface TableContextValue {
  /** The registry of the columns, `null` outside a table */
  readonly store: TableStore | null;

  /** The role a cell takes: `gridcell` when the table is a grid or a treegrid, `cell` otherwise */
  readonly cellRole: 'cell' | 'gridcell';
}

export const [ TableContext, useTableContext ] = optionalContextBuilder<TableContextValue>(
  'Table',
  { store: null, cellRole: 'cell' }
);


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

export const [ TableSlotContext, useTableSlot ] = optionalContextBuilder<TableSlot | null>('Table.Row', null);


/* --------
 * Column of a cell
 * -------- */

const subscribeToNothing = (): (() => void) => () => undefined;

const noColumn = (): undefined => undefined;

/**
 * The column a cell belongs to: the one a header declared at the position of the cell. A cell reads it
 * alone, so a change to one column renders the cells of that column and no other.
 */
export function useTableColumn(): TableColumnEntry | undefined {
  const { store } = useTableContext();
  const slot = useTableSlot();
  const position = slot?.position;

  return React.useSyncExternalStore(
    store?.subscribe ?? subscribeToNothing,
    () => (store && position !== undefined ? store.getColumnAt(position) : undefined),
    noColumn
  );
}
