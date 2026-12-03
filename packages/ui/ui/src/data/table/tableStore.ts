/* --------
 * Types Definition
 * -------- */

/** A column as the table knows it, registered by its header while it is mounted */
export interface TableColumnEntry {
  /** The name the column was declared with, reported by every cell of it as `data-column` */
  readonly name: string;

  /** Where the column sits in a row: the position of its header, the empty ones counted */
  readonly position: number;
}

/**
 * The registry of the columns of one table. The headers register while they are mounted, the root and
 * the cells read it: the root for the template of the grid, a cell for the column at its position.
 */
export interface TableStore {
  /** Listen to every change of the columns, for `useSyncExternalStore` */
  readonly subscribe: (listener: () => void) => () => void;

  /** The columns in the order of their positions. The same array until a column changes */
  readonly getColumns: () => readonly TableColumnEntry[];

  /** The column at a position, if a header declared one there */
  readonly getColumnAt: (position: number) => TableColumnEntry | undefined;

  /**
   * Declare a column. The function returned takes it out again, and does nothing once another column
   * has taken its position, so a header that changes does not remove the one that replaced it.
   */
  readonly register: (entry: TableColumnEntry) => () => void;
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
  let columns: readonly TableColumnEntry[] = NO_COLUMNS;


  // ----
  // Handlers
  // ----
  const publish = (): void => {
    /** A new array on every change, the old one untouched: it is the snapshot React compares */
    columns = [ ...byPosition.values() ].sort((a, b) => a.position - b.position);
    listeners.forEach((listener) => listener());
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

    register: (entry) => {
      byPosition.set(entry.position, entry);
      publish();

      return () => {
        if (byPosition.get(entry.position) !== entry) {
          return;
        }

        byPosition.delete(entry.position);
        publish();
      };
    }
  };

}


/* --------
 * Template
 * -------- */

/**
 * The tracks of the grid, one per column in the order of their positions. Every track is sized by its
 * content for now: the rows share it through `subgrid`, so the widest cell of a column sizes all of it.
 */
export function columnsTemplate(columns: readonly TableColumnEntry[]): string {
  return columns.map(() => 'auto').join(' ');
}
