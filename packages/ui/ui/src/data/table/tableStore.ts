import { columnVariable } from './tableSizing';

import type { TableColumnAlign, TableColumnOverflow, TableColumnPin, TableColumnSizing } from './tableSizing';


/* --------
 * Types Definition
 * -------- */

/** A column as its header declares it, while it is mounted */
export interface TableColumnDeclaration {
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

  /** The side the column keeps to while the table scrolls sideways */
  readonly pinned?: TableColumnPin;

  /** The width of a fixed column, as a length: what a pinned column after it is offset by */
  readonly width?: string;
}

/**
 * A column as the table knows it: what its header declared, and what only the other columns can tell,
 * where a pinned column sticks and whether it is the last of its side, the one that draws the edge.
 */
export interface TableColumnEntry extends TableColumnDeclaration {
  /** How far from its side a pinned column sticks: the widths of the pinned columns between it and the side */
  readonly offset?: string;

  /** The pinned column at the inner edge of its side, which draws the shade over what scrolls under it */
  readonly pinEdge?: TableColumnPin;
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
  readonly register: (declaration: TableColumnDeclaration) => () => void;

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
 * Pins
 * -------- */

/** The width of a column as the template reads it: the variable of its name first */
function widthOf(column: TableColumnDeclaration): string {
  return `var(${columnVariable(column.name)}, ${column.width ?? '0px'})`;
}

/**
 * Where a pinned column sticks: the widths of the columns pinned to the same side between it and that
 * side, summed, and whether it is the inner one of its side.
 */
function resolve(column: TableColumnDeclaration, ordered: readonly TableColumnDeclaration[]): TableColumnEntry {
  if (!column.pinned) {
    return column;
  }

  const side = ordered.filter((other) => other.pinned === column.pinned);
  const before = column.pinned === 'start'
    ? side.filter((other) => other.position < column.position)
    : side.filter((other) => other.position > column.position);

  const inner = column.pinned === 'start' ? side.at(-1) : side[0];

  return {
    ...column,
    offset : before.length ? `calc(${before.map(widthOf).join(' + ')})` : '0px',
    pinEdge: inner === column ? column.pinned : undefined
  };
}

function sameEntry(a: TableColumnEntry, b: TableColumnEntry): boolean {
  return (Object.keys(a) as (keyof TableColumnEntry)[]).every((key) => a[key] === b[key])
    && Object.keys(a).length === Object.keys(b).length;
}


/* --------
 * Store
 * -------- */

export function createTableStore(): TableStore {

  // ----
  // Internal State
  // ----
  const listeners = new Set<() => void>();
  const declared = new Map<number, TableColumnDeclaration>();
  const warned = new Set<string>();
  let resolved = new Map<number, TableColumnEntry>();
  let columns: readonly TableColumnEntry[] = NO_COLUMNS;


  // ----
  // Handlers
  // ----
  const publish = (): void => {
    const ordered = [ ...declared.values() ].sort((a, b) => a.position - b.position);
    const next = new Map<number, TableColumnEntry>();

    for (const declaration of ordered) {
      const entry = resolve(declaration, ordered);
      const previous = resolved.get(declaration.position);

      /** The same object while nothing of it changed, so the cells of an untouched column do not render */
      next.set(declaration.position, previous && sameEntry(previous, entry) ? previous : entry);
    }

    resolved = next;

    /** A new array on every change, the old one untouched: it is the snapshot React compares */
    columns = [ ...next.values() ];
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

    getColumnAt: (position) => resolved.get(position),

    getColumnByName: (name) => columns.find((column) => column.name === name),

    register: (declaration) => {
      const { name, position } = declaration;
      const twin = columns.find((column) => column.name === name && column.position !== position);
      if (twin && process.env.NODE_ENV !== 'production') {
        warnOnce(`twin:${name}`, `Two columns are named "${name}": a name identifies one column of the table.`);
      }

      declared.set(position, declaration);
      publish();

      return () => {
        if (declared.get(position) !== declaration) {
          return;
        }

        declared.delete(position);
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
