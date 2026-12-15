import * as React from 'react';

import { plainToInstance } from 'class-transformer';

import { useQuery } from '@tanstack/react-query';

import type { UseQueryOptions, UseQueryResult } from '@tanstack/react-query';

import type { ClientRequestConfig, RequestError } from '@proedis/client';
import type { ClientTokens } from '@proedis/react-client';


/* --------
 * Public Types
 * -------- */

/** The request config of a query: everything the client accepts, the url aside, which the key builds */
export type ClientQueryRequestConfig<R> = Omit<ClientRequestConfig<ClientTokens, R>, 'url'>;

/** The options of a query: everything TanStack accepts, the three the hook owns aside */
export type ClientQueryOptions<R> = Omit<UseQueryOptions<R, RequestError, R>, 'queryKey' | 'queryFn' | 'meta'>;


/* --------
 * Hook Definition
 * -------- */

/**
 * Query an endpoint through the client in context.
 *
 * The key is the address: its parts are joined with `/` to build the url, and the request config
 * joins the key, so the same endpoint asked with other parameters is another entry in the cache. The
 * request itself is made by the default query function `ClientWithQueryProvider` installs.
 *
 * ```ts
 * // GET <base>/projects/5
 * const project = useClientQuery<ProjectDto>([ 'projects', 5 ], { transformer: ProjectDto });
 *
 * // GET <base>/projects?search=north
 * const projects = useClientQuery<ProjectDto[]>([ 'projects' ], { params: { search: 'north' } });
 * ```
 *
 * @param key The parts of the url, joined with `/`
 * @param requestConfig The request config; its `transformer` turns the payload into class instances
 * @param options Options forwarded to `useQuery`
 */
export function useClientQuery<R = unknown>(
  key: (string | number)[],
  requestConfig?: ClientQueryRequestConfig<R>,
  options?: ClientQueryOptions<R>
): UseQueryResult<R, RequestError> {

  // ----
  // Config Deconstruct
  // ----
  const {
    transformer,
    ...restRequestConfig
  } = requestConfig || {};


  // ----
  // Query
  // ----
  const {
    data,
    ...allExceptData
  } = useQuery<R, RequestError, R>({
    ...options,
    queryKey: [ ...key, restRequestConfig ],
    meta    : {
      url: key.join('/'),
      ...restRequestConfig
    }
  });


  // ----
  // Transformed Data
  // ----

  /** Transformed here rather than in `select`, which stays the caller's */
  const transformedData = React.useMemo(
    () => (data && transformer ? plainToInstance(transformer, data) as R : data),
    [ data, transformer ]
  );

  return {
    ...allExceptData,
    data: transformedData
  } as UseQueryResult<R, RequestError>;

}
