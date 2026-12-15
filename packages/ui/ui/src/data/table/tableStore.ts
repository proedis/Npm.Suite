import { BREAKPOINTS } from '../../core/responsive';

import { columnVariable } from './tableSizing';

import type { Breakpoint, MediaBreakpoint } from '../../core/responsive';

import type { TableColumnAlign, TableColumnKind, TableColumnOverflow, TableColumnPin, TableColumnSizing } from './tableSizing';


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

  /** What the column holds, which decides how its cells lay their content out */
  readonly kind: TableColumnKind;

  /** The side the column keeps to while the table scrolls sideways */
  readonly pinned?: TableColumnPin;

  /** The column leaves below this breakpoint, its header, its cells and its track */
  readonly hideBelow?: MediaBreakpoint;

  /** The column leaves from this breakpoint up */
  readonly hideFrom?: MediaBreakpoint;
}

/**
 * A column as the table knows it: what its header declared, and what only the other columns can tell,
 * whether a pinned column is the inner one of its side, the one that draws the shade. Where it sticks is
 * measured on screen by the root, which writes it as a variable of the column.
 */
export interface TableColumnEntry extends TableColumnDeclaration {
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
   * How many columns on screen a cell covering `span` columns from `position` covers at each breakpoint,
   * as one string (`2,2,1,1,1,1`): a string compares by value, so a cell renders again only when its spans
   * change, not when any column does
   */
  readonly getSpansAt: (position: number, span: number) => string;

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
 * Breakpoints
 * -------- */

/** Whether a column is on screen at a breakpoint: from its `hideBelow` up, below its `hideFrom` */
export function isShownAt(column: TableColumnDeclaration, breakpoint: Breakpoint): boolean {
  const at = BREAKPOINTS.indexOf(breakpoint);

  if (column.hideBelow !== undefined && at < BREAKPOINTS.indexOf(column.hideBelow)) {
    return false;
  }

  return column.hideFrom === undefined || at < BREAKPOINTS.indexOf(column.hideFrom);
}


/* --------
 * Pins
 * -------- */

/** Whether a pinned column is the inner one of its side: the last pinned to the start, the first to the end */
function resolve(column: TableColumnDeclaration, ordered: readonly TableColumnDeclaration[]): TableColumnEntry {
  if (!column.pinned) {
    return column;
  }

  const side = ordered.filter((other) => other.pinned === column.pinned);
  const inner = column.pinned === 'start' ? side.at(-1) : side[0];

  return inner === column ? { ...column, pinEdge: column.pinned } : column;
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

    getSpansAt: (position, span) => {
      const covered = columns.filter((column) => column.position >= position && column.position < position + span);
      return BREAKPOINTS.map((breakpoint) => covered.filter((column) => isShownAt(column, breakpoint)).length).join(',');
    },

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
export function columnsTemplate(columns: readonly TableColumnEntry[], breakpoint: Breakpoint = 'base'): string {
  const shown = columns.filter((column) => isShownAt(column, breakpoint));
  return shown.length ? shown.map((column) => `var(${columnVariable(column.name)}, ${column.track})`).join(' ') : 'none';
}

/**
 * The template at every breakpoint, as the variables the classes of the table read: `--table-columns`
 * below the first breakpoint, `--table-columns-sm` from it, and so on
 */
export function columnsTemplates(columns: readonly TableColumnEntry[]): Record<string, string> {
  return Object.fromEntries(BREAKPOINTS.map((breakpoint) => [
    breakpoint === 'base' ? '--table-columns' : `--table-columns-${breakpoint}`,
    columnsTemplate(columns, breakpoint)
  ]));
}
