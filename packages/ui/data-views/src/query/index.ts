/**
 * @proedis/data-views/query
 *
 * The views fed by a query of any library, read by its shape: `QueryTable` and `QueryList`, a page at a
 * time, `InfiniteQueryTable` and `InfiniteQueryList`, more as they scroll; `useTableState`, the state kept by
 * the page, and `orbitParams`, that state as the request of an Orbit endpoint of a list.
 */

export * from './InfiniteQueryTable';

export * from './orbitParams';

export * from './QueryList';

export * from './QueryTable';

export * from './useTableState';
