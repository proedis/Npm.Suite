/* --------
 * Types Definition
 * -------- */

/** A column that may leave a table too narrow for it: its name and its priority, higher stays longer */
export interface FitCandidate {
  readonly name: string;
  readonly priority: number;
}

/** A column the table left out, with what it took and the room there was when it left */
export interface DroppedColumn {
  readonly name: string;

  /** Its width when it left, the table overflowing: its least */
  readonly width: number;

  /** The room the table had when it left: it comes back only with more */
  readonly room: number;
}

/** What the table measured: how much its columns overflow, the room it has, the least its columns take */
export interface FitMeasure {
  /** How far the columns run past the room, `0` when they fit */
  readonly overflow: number;

  /** The width the table has */
  readonly room: number;

  /** The least the columns on screen take together */
  readonly used: number;

  /** The least a column takes, measured while it was on screen */
  readonly widthOf: (name: string) => number;
}


/* --------
 * Constants Definition
 * -------- */

/** A column that runs past the room by less than this fits: a fraction of a pixel is rounding */
const TOLERANCE = 1;


/* --------
 * Functions
 * -------- */

/** The column that leaves next: the lowest priority, the rightmost of equals */
export function columnToDrop(candidates: readonly FitCandidate[]): string | undefined {
  let chosen: FitCandidate | undefined;

  for (const candidate of candidates) {
    if (chosen === undefined || candidate.priority <= chosen.priority) {
      chosen = candidate;
    }
  }

  return chosen?.name;
}

/**
 * The column that comes back: the last to leave, which is the most important of those out, when the
 * room has grown past the room it left at and its least width fits beside the others. The room it left
 * at is what keeps a column from leaving and coming back at the same width.
 */
export function columnToRestore(dropped: readonly DroppedColumn[], used: number, room: number): string | undefined {
  const last = dropped.at(-1);

  if (last === undefined || room <= last.room || used + last.width > room) {
    return undefined;
  }

  return last.name;
}

/**
 * The columns out after a measure: one more when the columns overflow, one back when there is room for
 * it, the same array when nothing changes so a table does not render for nothing. A column no longer a
 * candidate (taken off by a person, or given no priority) is no longer out.
 */
export function nextDropped(
  dropped: readonly DroppedColumn[],
  candidates: readonly FitCandidate[],
  measure: FitMeasure
): readonly DroppedColumn[] {
  const live = dropped.filter((column) => candidates.some((candidate) => candidate.name === column.name));

  if (measure.overflow > TOLERANCE) {
    const name = columnToDrop(candidates.filter((candidate) => !live.some((column) => column.name === candidate.name)));

    return name === undefined
      ? (live.length === dropped.length ? dropped : live)
      : [ ...live, { name, width: measure.widthOf(name), room: measure.room } ];
  }

  if (columnToRestore(live, measure.used, measure.room) !== undefined) {
    return live.slice(0, -1);
  }

  return live.length === dropped.length ? dropped : live;
}
