import { describe, expect, it } from 'vitest';

import { columnToDrop, columnToRestore, nextDropped } from './dataTableFit';

import type { FitMeasure } from './dataTableFit';


/* --------
 * Fixtures
 * -------- */

const CANDIDATES = [
  { name: 'driver', priority: 3 },
  { name: 'vehicle', priority: 1 },
  { name: 'weight', priority: 2 },
  { name: 'notes', priority: 1 }
];

const measure = (values: Partial<FitMeasure>): FitMeasure => ({
  overflow: 0,
  room    : 600,
  used    : 500,
  widthOf : () => 120,
  ...values
});


/* --------
 * Tests
 * -------- */

describe('columnToDrop', () => {
  it('drops the lowest priority, the rightmost of equals', () => {
    expect(columnToDrop(CANDIDATES)).toBe('notes');
    expect(columnToDrop(CANDIDATES.slice(0, 3))).toBe('vehicle');
    expect(columnToDrop([])).toBeUndefined();
  });
});

describe('columnToRestore', () => {
  const dropped = [ { name: 'notes', width: 120, room: 500 }, { name: 'vehicle', width: 90, room: 480 } ];

  it('brings back the last column out once it fits in more room than it left at', () => {
    expect(columnToRestore(dropped, 380, 490)).toBe('vehicle');
  });

  it('keeps it out at the room it left at, or when it does not fit', () => {
    expect(columnToRestore(dropped, 300, 480)).toBeUndefined();
    expect(columnToRestore(dropped, 450, 520)).toBeUndefined();
    expect(columnToRestore([], 0, 1000)).toBeUndefined();
  });
});

describe('nextDropped', () => {
  it('drops one column per measure while the columns overflow', () => {
    const first = nextDropped([], CANDIDATES, measure({ overflow: 80, room: 500 }));
    const second = nextDropped(first, CANDIDATES, measure({ overflow: 10, room: 500, widthOf: () => 90 }));

    expect(first).toEqual([ { name: 'notes', width: 120, room: 500 } ]);
    expect(second.map((column) => column.name)).toEqual([ 'notes', 'vehicle' ]);
  });

  it('brings them back one at a time, the last out first', () => {
    const dropped = [ { name: 'notes', width: 120, room: 500 }, { name: 'vehicle', width: 90, room: 500 } ];

    expect(nextDropped(dropped, CANDIDATES, measure({ room: 640, used: 520 }))).toEqual([ dropped[0] ]);
  });

  it('keeps the same array when nothing changes, and forgets a column no longer a candidate', () => {
    const dropped = [ { name: 'notes', width: 120, room: 500 } ];

    expect(nextDropped(dropped, CANDIDATES, measure({ room: 500, used: 450 }))).toBe(dropped);
    expect(nextDropped(dropped, CANDIDATES.slice(0, 3), measure({ room: 500, used: 450 }))).toEqual([]);
  });

  it('does not count a fraction of a pixel as an overflow', () => {
    expect(nextDropped([], CANDIDATES, measure({ overflow: 0.6 }))).toEqual([]);
  });
});
