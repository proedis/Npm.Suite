import * as React from 'react';

import { plainToInstance } from 'class-transformer';

import { useInfiniteQuery } from '@tanstack/react-query';

import type {
  InfiniteData,
  QueryKey,
  UseInfiniteQueryOptions,
  UseInfiniteQueryResult
} from '@tanstack/react-query';

import { useClient } from '@proedis/react-client';

import type { RequestError } from '@proedis/client';

import type { PaginatedRequest, PaginatedRequestConfig, PaginatedResponse } from './usePaginatedClientQuery';


/* --------
 * Public Types
 * -------- */

/** What a paginated endpoint is asked besides the page: the order and the size, which every page shares */
export type InfinitePageRequest = Omit<PaginatedRequest, '_page'>;

/** The pages loaded so far, each one the envelope the endpoint answered with */
export type InfiniteClientData<R> = InfiniteData<PaginatedResponse<R>, number>;

/** The options of the query, without what the hook derives from the paginated envelope */
export type InfiniteClientQueryOptions<R> = Omit<
  UseInfiniteQueryOptions<PaginatedResponse<R>, RequestError, InfiniteClientData<R>, QueryKey, number>,
  'queryKey' | 'queryFn' | 'meta' | 'initialPageParam' | 'getNextPageParam' | 'getPreviousPageParam' | 'select'
>;


/* --------
 * Constants Definition
 * -------- */

/**
 * Closes the key of an infinite query. The same endpoint asked page by page holds one envelope, asked
 * as an infinite list it holds all of them: two shapes that must not share a cache entry. Placed last,
 * it leaves the key a prefix of nothing else, so invalidating the endpoint still reaches it.
 */
const INFINITE_KEY_MARK = 'infinite';


/* --------
 * Hook Definition
 * -------- */

/**
 * Query a paginated endpoint one page after the other, for a list that loads more as it scrolls.
 *
 * The endpoint is the one `usePaginatedClientQuery` reads: the same `PaginatedRequest` in the query
 * string, the same `PaginatedResponse` back. The page number is the hook's own, starting at 1, and the
 * next one exists while the metadata says `hasNextPage`. Changing the order, the size or the params
 * changes the key, so the list starts again from its first page.
 *
 * ```ts
 * const activities = useInfiniteClientQuery<ActivityDto>(
 *   [ 'activities' ],
 *   { _orderBy: '-date', _pageSize: 50 },
 *   { transformer: ActivityDto, params: { state: 'open' } }
 * );
 *
 * const rows = activities.data?.pages.flatMap((page) => page.data) ?? [];
 * ```
 *
 * @param key The parts of the url, joined with `/`
 * @param page The order and the size of every page
 * @param requestConfig The request config, whose transformer describes a single item
 * @param options Options forwarded to `useInfiniteQuery`
 */
export function useInfiniteClientQuery<R = unknown>(
  key: (number | string)[],
  page: InfinitePageRequest,
  requestConfig?: PaginatedRequestConfig<R>,
  options?: InfiniteClientQueryOptions<R>
): UseInfiniteQueryResult<InfiniteClientData<R>, RequestError> {

  // ----
  // Config Deconstruct
  // ----
  const {
    transformer,
    params,
    ...restRequestConfig
  } = requestConfig || {};


  // ----
  // Internal Hooks
  // ----
  const client = useClient();


  // ----
  // Memoized Data
  // ----

  /** Stable across renders, or TanStack runs it again on every one */
  const select = React.useCallback(
    (data: InfiniteClientData<R>): InfiniteClientData<R> => (transformer
      ? {
        ...data,
        pages: data.pages.map((response) => ({
          data    : plainToInstance(transformer, response.data) as R[],
          metadata: response.metadata
        }))
      }
      : data),
    [ transformer ]
  );


  // ----
  // Query
  // ----
  const sharedParams = { ...params, ...page };

  return useInfiniteQuery<PaginatedResponse<R>, RequestError, InfiniteClientData<R>, QueryKey, number>({
    ...options,
    queryKey: [ ...key, { ...restRequestConfig, params: sharedParams }, INFINITE_KEY_MARK ],
    queryFn : ({ pageParam }) => client.request<PaginatedResponse<R>>({
      method: 'GET',
      ...restRequestConfig,
      url   : key.join('/'),
      params: { ...sharedParams, _page: pageParam }
    }),
    initialPageParam    : 1,
    getNextPageParam    : (last) => (last.metadata.hasNextPage ? last.metadata.currentPage + 1 : undefined),
    getPreviousPageParam: (first) => (first.metadata.hasPreviousPage ? first.metadata.currentPage - 1 : undefined),
    select
  });

}
