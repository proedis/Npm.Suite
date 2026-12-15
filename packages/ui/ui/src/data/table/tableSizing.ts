import type * as React from 'react';


/* --------
 * Types Definition
 * -------- */

/**
 * A measure of a column: a number of pixels, or a length of CSS. No percentage: the table is as wide as
 * its columns need, so a share of it has nothing to be a share of. The weights of `grow` do that job
 */
export type TableColumnLength =
  | number
  | `${number}${'px' | 'rem' | 'em' | 'ch'}`
  | `calc(${string})`
  | `var(--${string})`;

/** Where the values of a column sit in their cells, and its header with them */
export type TableColumnAlign = 'start' | 'center' | 'end';

/** The side a column keeps to while the table scrolls sideways */
export type TableColumnPin = 'start' | 'end';

/**
 * What a column holds: values, the boxes that choose a row, or the controls of a row. The last two are as
 * wide as what they hold, never cut, the boxes centred and the controls at the end.
 */
export type TableColumnKind = 'data' | 'selection' | 'actions';

/**
 * A column of actions shows no header, so it has a name for assistive technology: `label`, and nothing to
 * show in its place
 */
export type TableColumnKindProps =
  | { kind?: 'data' | 'selection'; label?: string }
  | { kind: 'actions'; label: string; children?: never };

/** What a value wider than its column does: it ends in an ellipsis, or it goes on a new line */
export type TableColumnOverflow = 'truncate' | 'wrap';

/**
 * How a column takes its width, reported as `data-sizing` on its header and its cells:
 * `fixed` (`width`), `content` (as wide as its widest value, `minWidth` at least), `capped` (its content
 * up to `maxWidth`), `grow` (a share of the room left, its header or `minWidth` at least).
 */
export type TableColumnSizing = 'fixed' | 'content' | 'capped' | 'grow';

/**
 * The measures of a column, one way at a time: a `width`, or limits around its content, or a share of the
 * room left. A fixed column takes no limit, and a column that grows takes no `maxWidth`, since a grid
 * cannot cap a share of the room.
 */
export type TableColumnSizingProps =
  | { width: TableColumnLength; minWidth?: never; maxWidth?: never; grow?: false }
  | { width?: never; minWidth?: TableColumnLength; maxWidth?: TableColumnLength; grow?: false }
  | { width?: never; minWidth?: TableColumnLength; maxWidth?: never; grow: true | number };

/** The order the rows follow by a column: `none` when it can sort them and they follow another */
export type TableSortDirection = 'asc' | 'desc' | 'none';

/**
 * A sortable column takes both: the order it shows and the press that asks for another. A header that
 * shows an order and does nothing when pressed is a lie, and one that sorts and shows nothing a puzzle.
 */
export type TableColumnSortProps =
  | { sort?: never; onSort?: never }
  | { sort: TableSortDirection; onSort: (event: React.MouseEvent<HTMLButtonElement>) => void };

/**
 * A column a person can widen or narrow takes the handler of the width and the name of its handle: a handle
 * with no name cannot be found with a screen reader, and one that changes nothing is a lie
 */
export type TableColumnResizeProps =
  | { resizable?: false; onResize?: never; resizeLabel?: never }
  | { resizable: true; onResize: (width: number | undefined) => void; resizeLabel: string };

/** The measures as a column receives them, before the union has been narrowed */
interface ColumnMeasures {
  readonly width?: TableColumnLength;
  readonly minWidth?: TableColumnLength;
  readonly maxWidth?: TableColumnLength;
  readonly grow?: boolean | number;
}


/* --------
 * Tracks
 * -------- */

/** A number is a number of pixels, as in a `style` of React */
export function cssLength(value: TableColumnLength): string {
  return typeof value === 'number' ? `${value}px` : value;
}

/** The weight of a column that grows, `0` for one that does not: `true` is a weight of one */
function weightOf(grow: boolean | number | undefined): number {
  if (grow === true) {
    return 1;
  }

  return typeof grow === 'number' && grow > 0 ? grow : 0;
}

export function sizingOf(measures: ColumnMeasures): TableColumnSizing {
  if (measures.width !== undefined) {
    return 'fixed';
  }

  if (weightOf(measures.grow)) {
    return 'grow';
  }

  return measures.maxWidth !== undefined ? 'capped' : 'content';
}

/**
 * The track of a column in the template of the table.
 *
 * The table is as wide as its content (`max-content`, and the scroller at least), so every track is
 * sized against what its cells hold: a content track by its widest value, a capped one by the same up to
 * its limit, a growing one by its header alone, since its cells keep their width out of the count
 * (`contain: inline-size`) and the room left is what they share.
 */
export function trackOf(measures: ColumnMeasures): string {
  const { maxWidth, minWidth, width } = measures;

  switch (sizingOf(measures)) {
    case 'fixed':
      return cssLength(width as TableColumnLength);

    case 'grow':
      return `minmax(${minWidth !== undefined ? cssLength(minWidth) : 'auto'}, ${weightOf(measures.grow)}fr)`;

    case 'capped':
      /** The floor of a capped column is a minimum width of its header: `fit-content()` takes no floor of its own */
      return `fit-content(${cssLength(maxWidth as TableColumnLength)})`;

    default:
      return minWidth !== undefined ? `minmax(${cssLength(minWidth)}, auto)` : 'auto';
  }
}

/**
 * The name of a column as it can stand inside the name of a variable of CSS: every character that is not
 * a letter, a digit, `-` or `_` becomes `_`.
 */
export function columnVariable(name: string): string {
  return `--table-column-${name.replace(/[^\w-]/g, '_')}-width`;
}

/** Where the cells of a pinned column stick, measured by the root and written on it as a variable */
export function pinVariable(name: string): string {
  return `--table-pin-${name.replace(/[^\w-]/g, '_')}`;
}
