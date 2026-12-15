import * as React from 'react';

import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useColumnFit } from './useColumnFit';

import type { FitCandidate } from './dataTableFit';


/* --------
 * Harness
 * -------- */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** The observers the hook created, so a test can say when the table resized */
const observers: (() => void)[] = [];

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', class {
    private readonly _callback: () => void;

    constructor(callback: () => void) {
      this._callback = callback;
      observers.push(() => this._callback());
    }

    /** The test says when the table resized: nothing to watch */
    observe = (): void => undefined;

    disconnect = (): void => undefined;
  });
});

afterEach(() => {
  observers.splice(0);
  vi.unstubAllGlobals();
});

/** A frame holding a scroller of `room` pixels, a table of `content`, and headers of a hundred pixels */
function setup(candidates: readonly FitCandidate[]): {
  result: { current: readonly string[] };
  layout: (room: number, content: number) => void;
} {
  const container = document.createElement('div');
  const root = createRoot(container);
  const result = { current: [] as readonly string[] };
  const box = { room: 0, content: 0 };

  function Probe(): React.ReactNode {
    const frame = React.useRef<HTMLDivElement>(null);

    result.current = useColumnFit(frame, candidates);

    return (
      <div ref={frame}>
        <div data-slot={'table'}>
          <table>
            <thead>
              <tr>
                {[ 'code', 'driver', 'weight' ].map((name) => <th key={name} data-column={name}>{name}</th>)}
              </tr>
            </thead>
          </table>
        </div>
      </div>
    );
  }

  React.act(() => root.render(<Probe />));

  const scroller = container.querySelector<HTMLElement>('[data-slot="table"]') as HTMLElement;

  Object.defineProperty(scroller, 'clientWidth', { get: () => box.room });
  Object.defineProperty(scroller, 'scrollWidth', { get: () => Math.max(box.room, box.content) });
  container.querySelectorAll('th').forEach((header) => {
    header.getBoundingClientRect = () => ({ width: 100 }) as DOMRect;
  });

  return {
    result,
    layout: (room, content) => {
      box.room = room;
      box.content = content;
      React.act(() => observers.forEach((notify) => notify()));
    }
  };
}


/* --------
 * Tests
 * -------- */

describe('useColumnFit', () => {
  it('drops the lowest priority while the table overflows, and brings it back with room', () => {
    const { layout, result } = setup([ { name: 'driver', priority: 2 }, { name: 'weight', priority: 1 } ]);

    layout(250, 300);
    expect(result.current).toEqual([ 'weight' ]);

    layout(250, 300);
    expect(result.current).toEqual([ 'weight', 'driver' ]);

    // Wider than when the driver left, and room for its hundred pixels beside the three headers measured
    layout(420, 300);
    expect(result.current).toEqual([ 'weight' ]);
  });

  it('keeps a column out at the width it left at', () => {
    const { layout, result } = setup([ { name: 'weight', priority: 1 } ]);

    layout(250, 300);
    layout(250, 250);
    expect(result.current).toEqual([ 'weight' ]);
  });
});
