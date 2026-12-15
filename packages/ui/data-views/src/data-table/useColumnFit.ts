'use client';

import * as React from 'react';

import { nextDropped } from './dataTableFit';

import type { DroppedColumn, FitCandidate } from './dataTableFit';


/* --------
 * Hook Definition
 * -------- */

/**
 * The columns a table is too narrow for, measured. It watches the scroller of the table and the table
 * itself: while the columns run past the room, the one of lowest priority leaves, one per measure; when
 * the room grows past the room the last one left at, and its least width fits, it comes back.
 *
 * The least width of a column is the one measured while the table overflowed, when every column is at
 * its least, a growing one included; a column never measured so counts its width on screen, which can
 * only keep a column out longer. `frame` holds the table: the first `[data-slot="table"]` inside it.
 */
export function useColumnFit(
  frame: React.RefObject<HTMLElement | null>,
  candidates: readonly FitCandidate[]
): readonly string[] {
  const [ dropped, setDropped ] = React.useState<readonly DroppedColumn[]>([]);

  /** The candidates of the last render, read by the observer, which outlives a render */
  const candidatesRef = React.useRef(candidates);

  /** The least width of every column, as measured while the table overflowed */
  const leastRef = React.useRef(new Map<string, number>());

  React.useEffect(() => {
    candidatesRef.current = candidates;
  });

  React.useEffect(() => {
    const scroller = frame.current?.querySelector<HTMLElement>('[data-slot="table"]');
    const table = scroller?.querySelector('table');

    if (!scroller || !table) {
      return undefined;
    }

    const measure = (): void => {
      const room = scroller.clientWidth;
      const overflow = scroller.scrollWidth - room;
      const widths = new Map<string, number>();

      for (const header of table.querySelectorAll<HTMLElement>('thead th[data-column]')) {
        widths.set(header.dataset.column ?? '', header.getBoundingClientRect().width);
      }

      if (overflow > 0) {
        widths.forEach((width, name) => leastRef.current.set(name, width));
      }

      const least = (name: string): number => leastRef.current.get(name) ?? widths.get(name) ?? 0;
      let used = 0;

      widths.forEach((width, name) => {
        used += width === 0 ? 0 : least(name);
      });

      setDropped((current) => nextDropped(current, candidatesRef.current, { overflow, room, used, widthOf: least }));
    };

    const observer = new ResizeObserver(measure);

    observer.observe(scroller);
    observer.observe(table);

    return () => observer.disconnect();
  }, [ frame ]);

  return dropped
    .filter((column) => candidates.some((candidate) => candidate.name === column.name))
    .map((column) => column.name);
}
