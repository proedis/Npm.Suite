import type { ControlSize } from '../../core/control';


/* --------
 * Types Definition
 * -------- */

/** The widths of a column, the same steps the tables of the suite have always used */
export type TableTrackWidth = 'xs' | 'sm' | 'md' | 'lg';


/* --------
 * Constants Definition
 * -------- */

/** Each width in units of `--spacing`, so a theme that rescales the spacing rescales the columns */
const WIDTH_STEPS: Readonly<Record<TableTrackWidth, number>> = { xs: 16, sm: 24, md: 35, lg: 50 };


/* --------
 * Tracks
 * -------- */

function width(step: TableTrackWidth): string {
  return `calc(var(--spacing) * ${WIDTH_STEPS[step]})`;
}

/**
 * The tracks of a `Table` drawn as a grid, one per column, for its `columns` prop.
 *
 * None of them depends on the content of a cell, on purpose: every row of a grid table lays out its
 * own cells on the same template, which is what lets a virtualized body place rows one by one and still
 * keep the columns aligned. A track sized by its content would differ from row to row.
 */
export const tableTrack = {
  /** A column of one width of the scale */
  width,

  /** A column that takes the room left, never narrower than `min` (`sm` by default) */
  fill: (min: TableTrackWidth = 'sm'): string => `minmax(${width(min)}, 1fr)`,

  /** The column of the boxes that choose a row: a checkbox and the room of the cell */
  checkbox: (): string => 'calc(var(--spacing) * 4 + var(--table-cell-x) * 2)',

  /**
   * The column of the actions of a row, exactly as wide as `count` controls of `size` side by side,
   * with their gaps and the padding of the cell: never wider than what it holds.
   *
   * @param count - How many controls a row shows inline, the trigger of a menu included: three at most.
   * @param size - The size of those controls. Defaults to `sm`.
   */
  actions: (count: number, size: ControlSize = 'sm'): string => (
    `calc(var(--spacing-control-${size}) * ${count} + var(--space-xs) * ${Math.max(count - 1, 0)} + var(--table-cell-x) * 2)`
  )
} as const;
