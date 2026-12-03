import { columnVariable } from './tableSizing';

import type { TableColumnAlign, TableColumnOverflow, TableColumnSizing } from './tableSizing';


/* --------
 * Types Definition
 * -------- */

/** A column as the table knows it, registered by its header while it is mounted */
export interface TableColumnEntry {
  /** The name the column was declared with, reported by every cell of it as `data-column` */
  readonly name: string;

  /** Where the column sits in a row: the position of its header */
  readonly position: number;

  /** Its track in the template of the table, before the variable of the theme that can replace it */
  readonly track: string;

  /** How it takes its width, which decides whether its cells may be narrower than their value */
  readonly sizing: TableColumnSizing;

  readonly align: TableColumnAlign;

  readonly overflow: TableColumnOverflow;
}

/**
 * The registry of the columns of one table. The headers register while they are mounted, the root and
 * the cells read it: the root for the template of the grid, a cell for the column it belongs to.
 */
export interface TableStore {
  /** Listen to every change of the columns, for `useSyncExternalStore` */
  readonly subscribe: (listener: () => void) => () => void;

  /** The columns in the order of their positions. The same array until a column changes */
  readonly getColumns: () => readonly TableColumnEntry[];

  /** The column at a position, if a header declared one there */
  readonly getColumnAt: (position: number) => TableColumnEntry | undefined;

  /** The column of a name, for a cell that names its column instead of taking it from its position */
  readonly getColumnByName: (name: string) => TableColumnEntry | undefined;

  /**
   * Declare a column. The function returned takes it out again, and does nothing once another column
   * has taken its position, so a header that changes does not remove the one that replaced it.
   */
  readonly register: (entry: TableColumnEntry) => () => void;

  /**
   * Report a mistake of the markup once per table, in development: a table re-renders often, and a
   * console with the same line a hundred times hides the one that matters.
   */
  readonly warnOnce: (key: string, message: string) => void;
}


/* --------
 * Constants Definition
 * -------- */

/** The columns of a table before its headers have registered, and on the server */
export const NO_COLUMNS: readonly TableColumnEntry[] = [];


/* --------
 * Store
 * -------- */

export function createTableStore(): TableStore {

  // ----
  // Internal State
  // ----
  const listeners = new Set<() => void>();
  const byPosition = new Map<number, TableColumnEntry>();
  const warned = new Set<string>();
  let columns: readonly TableColumnEntry[] = NO_COLUMNS;


  // ----
  // Handlers
  // ----
  const publish = (): void => {
    /** A new array on every change, the old one untouched: it is the snapshot React compares */
    columns = [ ...byPosition.values() ].sort((a, b) => a.position - b.position);
    listeners.forEach((listener) => listener());
  };

  const warnOnce = (key: string, message: string): void => {
    if (warned.has(key)) {
      return;
    }

    warned.add(key);
    console.error(`[@proedis/ui Table] ${message}`);
  };

  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    getColumns: () => columns,

    getColumnAt: (position) => byPosition.get(position),

    getColumnByName: (name) => columns.find((column) => column.name === name),

    register: (entry) => {
      const twin = columns.find((column) => column.name === entry.name && column.position !== entry.position);
      if (twin && process.env.NODE_ENV !== 'production') {
        warnOnce(`twin:${entry.name}`, `Two columns are named "${entry.name}": a name identifies one column of the table.`);
      }

      byPosition.set(entry.position, entry);
      publish();

      return () => {
        if (byPosition.get(entry.position) !== entry) {
          return;
        }

        byPosition.delete(entry.position);
        publish();
      };
    },

    warnOnce
  };

}


/* --------
 * Template
 * -------- */

/**
 * The tracks of the grid, one per column in the order of their positions. Each one reads the variable of
 * its column first, so a stylesheet sets the width of a column by its name without touching the markup.
 */
export function columnsTemplate(columns: readonly TableColumnEntry[]): string {
  return columns.map((column) => `var(${columnVariable(column.name)}, ${column.track})`).join(' ');
}
