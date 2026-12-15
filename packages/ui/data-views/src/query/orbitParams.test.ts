import { describe, expect, it } from 'vitest';

import { EMPTY_SELECTION } from '../data-table/dataTableState';

import { orbitOrder, orbitParams, orbitPeriod } from './orbitParams';

import type { DataTableFilter, DataTableState } from '../data-table/dataTableTypes';


/* --------
 * Fixtures
 * -------- */

const STATE: DataTableState = { sort: [], page: 3, pageSize: 25, columns: {}, selection: EMPTY_SELECTION, search: '' };

const FILTERS: readonly DataTableFilter<unknown>[] = [
  { id: 'status', label: 'State', kind: 'list', multiple: true, options: [] },
  { id: 'electric', label: 'Electric', kind: 'list', options: [] },
  { id: 'day', label: 'Day', kind: 'date', param: 'scheduledAt' }
];


/* --------
 * Tests
 * -------- */

describe('orbitOrder', () => {
  it('joins the fields by commas, a descending one led by a minus, through the map of fields', () => {
    const state = { sort: [ { column: 'day', direction: 'desc' as const }, { column: 'code', direction: 'asc' as const } ] };

    expect(orbitOrder(state, { day: 'scheduledAt' })).toBe('-scheduledAt,code');
    expect(orbitOrder({ sort: [] }, undefined, '-date')).toBe('-date');
  });
});

describe('orbitPeriod', () => {
  it('reads a period from the start of its first day to the end of its last, one bound when the other is open', () => {
    expect(orbitPeriod('2026-12-01', '2026-12-15')).toBe('>2026-12-01 00:00:00&<2026-12-15 23:59:59');
    expect(orbitPeriod('2026-12-01', null)).toBe('>2026-12-01 00:00:00');
    expect(orbitPeriod(null, '2026-12-15')).toBe('<2026-12-15 23:59:59');
    expect(orbitPeriod(null, null)).toBeUndefined();
  });
});

describe('orbitParams', () => {
  it('sends the page, its size, the order, the search and every filter set under its param', () => {
    const state: DataTableState = {
      ...STATE,
      sort   : [ { column: 'stops', direction: 'desc' } ],
      search : '  aurora ',
      filters: { status: [ 'late', 'running' ], electric: 'true', day: { from: '2026-12-01', to: null } }
    };

    expect(orbitParams(state, { filters: FILTERS })).toEqual({
      _page       : 3,
      _pageSize   : 25,
      _orderBy    : '-stops',
      search      : 'aurora',
      status      : [ 'late', 'running' ],
      electric    : 'true',
      scheduledAt : '>2026-12-01 00:00:00'
    });
  });

  it('leaves out a search of spaces and a filter that holds nothing, and takes the param of the search', () => {
    const state: DataTableState = { ...STATE, search: ' ', filters: { status: [] } };

    expect(orbitParams(state, { filters: FILTERS, defaultOrder: 'code', searchParam: 'q' })).toEqual({ _page: 3, _pageSize: 25, _orderBy: 'code' });
  });
});
