import type * as React from 'react';

import type { InfiniteQueryTableQuery } from './InfiniteQueryTable';
import type { QueryTableQuery } from './QueryTable';


/* --------
 * Types Definition
 * -------- */

/** What a table or a list takes from a query of pages: its rows, their count, its wait, its error */
export interface PagedSource<Row> {
  readonly mode: 'server';
  readonly rows: readonly Row[] | undefined;
  readonly total: number;
  readonly busy: boolean;
  readonly error: React.ReactNode;
  readonly onRetry: () => void;
}

/** And from an infinite query: no pages, the next rows as it scrolls */
export interface InfiniteSource<Row> extends PagedSource<Row> {
  readonly paginate: false;
  readonly loadingMore: boolean;
  readonly onEndReached: (() => void) | undefined;
}


/* --------
 * Functions
 * -------- */

/**
 * A query of one page as the props of a view in `server` mode: the rows and the count of the page, busy
 * while a page on screen is refreshed, the error only when there is no page to keep
 */
export function pagedSource<Row>(
  query: QueryTableQuery<Row>,
  errorMessage: (error: unknown) => React.ReactNode
): PagedSource<Row> {
  const page = query.data;
  const failed = page === undefined && !query.isPending && query.error !== null && query.error !== undefined;

  return {
    mode   : 'server',
    rows   : page?.data,
    total  : page?.metadata.totalElementsCount ?? 0,
    busy   : query.isFetching && page !== undefined,
    error  : failed ? errorMessage(query.error) : undefined,
    onRetry: () => {
      query.refetch();
    }
  };
}

/**
 * An infinite query as the props of a view in `server` mode: its pages joined, the count of the last one,
 * the next page asked only while there is one and nothing is on its way
 */
export function infiniteSource<Row>(
  query: InfiniteQueryTableQuery<Row>,
  errorMessage: (error: unknown) => React.ReactNode
): InfiniteSource<Row> {
  const pages = query.data?.pages;
  const failed = pages === undefined && !query.isPending && query.error !== null && query.error !== undefined;
  const more = query.hasNextPage && !query.isFetchingNextPage && !query.isFetching;

  return {
    mode        : 'server',
    paginate    : false,
    rows        : pages?.flatMap((page) => page.data),
    total       : pages?.at(-1)?.metadata.totalElementsCount ?? 0,
    busy        : query.isFetching && !query.isFetchingNextPage && pages !== undefined,
    loadingMore : query.isFetchingNextPage,
    onEndReached: more ? () => query.fetchNextPage() : undefined,
    error       : failed ? errorMessage(query.error) : undefined,
    onRetry     : () => {
      query.refetch();
    }
  };
}
