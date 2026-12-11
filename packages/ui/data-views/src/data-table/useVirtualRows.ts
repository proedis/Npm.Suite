'use client';

import * as React from 'react';

import { Virtualizer, elementScroll, observeElementOffset, observeElementRect } from '@tanstack/virtual-core';

import type { VirtualItem, VirtualizerOptions } from '@tanstack/virtual-core';


/* --------
 * Types Definition
 * -------- */

export interface UseVirtualRowsOptions {
  /** How many rows there are */
  readonly count: number;

  /** The element that scrolls them */
  readonly getScrollElement: () => HTMLElement | null;

  /** Where a row starts before it is measured */
  readonly estimate: number;

  /** How many rows are drawn past each edge of the view */
  readonly overscan?: number;
}

export interface VirtualRowsModel {
  /** The rows to draw, with where each one starts and ends */
  readonly items: readonly VirtualItem[];

  /** How tall every row is together, drawn or not */
  readonly totalSize: number;

  /** The ref of a drawn row, with its index in `data-index`: it measures the row */
  readonly measureElement: (element: HTMLElement | null) => void;
}


/* --------
 * Constants Definition
 * -------- */

/** No row to draw: the server's answer, where nothing scrolls */
const NO_ITEMS: readonly VirtualItem[] = [];


/* --------
 * Hook Definition
 * -------- */

/**
 * The rows near the view, on the core of TanStack Virtual. Not its React adapter: `useVirtualizer` returns
 * one object across renders, which the React Compiler cannot memoize safely and reports as skipped. Here
 * the object stays inside, its options are set in a layout effect, and what a render reads comes out of
 * `useSyncExternalStore`, a new array when the rows to draw change, so a compiled component follows it.
 */
export function useVirtualRows(options: UseVirtualRowsOptions): VirtualRowsModel {
  const { count, estimate, getScrollElement, overscan = 8 } = options;

  const [ engine ] = React.useState(() => {
    const listeners = new Set<() => void>();
    const notify = (): void => listeners.forEach((listener) => listener());

    const settings = (next: UseVirtualRowsOptions): VirtualizerOptions<HTMLElement, HTMLElement> => ({
      count               : next.count,
      getScrollElement    : next.getScrollElement,
      estimateSize        : () => next.estimate,
      overscan            : next.overscan ?? 8,
      observeElementRect,
      observeElementOffset,
      scrollToFn          : elementScroll,
      onChange            : notify,
      useCachedMeasurements: true
    });

    const virtualizer = new Virtualizer<HTMLElement, HTMLElement>(settings(options));

    return {
      virtualizer,
      settings,
      notify,
      subscribe: (listener: () => void): (() => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      }
    };
  });

  React.useLayoutEffect(() => engine.virtualizer._didMount(), [ engine ]);

  React.useLayoutEffect(() => {
    engine.virtualizer.setOptions(engine.settings({ count, estimate, getScrollElement, overscan }));
    engine.virtualizer._willUpdate();

    /* The count or the estimate may have changed: the rows to draw are read again */
    engine.notify();
  });

  /*
   * The scroller may be found through the ref of a parent, which React attaches after the layout effects
   * of its children: on the first render the layout effect above can find nothing, and with no render after
   * it the table would stay empty (measured: no row at all). A passive effect runs once every ref is set.
   */
  React.useEffect(() => {
    if (engine.virtualizer.scrollElement === null) {
      engine.virtualizer._willUpdate();
      engine.notify();
    }
  });

  const items = React.useSyncExternalStore(engine.subscribe, () => engine.virtualizer.getVirtualItems(), () => NO_ITEMS);
  const totalSize = React.useSyncExternalStore(engine.subscribe, () => engine.virtualizer.getTotalSize(), () => 0);

  return { items, totalSize, measureElement: engine.virtualizer.measureElement };
}
