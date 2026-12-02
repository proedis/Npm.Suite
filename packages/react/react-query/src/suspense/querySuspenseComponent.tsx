import * as React from 'react';

import { useQueryClient } from '@tanstack/react-query';

import type { QueryKey, UseQueryResult } from '@tanstack/react-query';

import { useSyncedRef, useUnmountEffect } from '@proedis/react';

import type { RequestError } from '@proedis/client';

import { QuerySuspense } from './QuerySuspense';
import { useQuerySuspenseConfig } from './QuerySuspenseConfig.context';

import type { QuerySuspenseViewOverrides } from './QuerySuspense';
import type {
  PageTitleResolver,
  QuerySuspensePageTitle,
  SuspendedComponent,
  SuspendedSkeleton
} from './suspense.types';


/* --------
 * Public Types
 * -------- */

/**
 * The query of a suspended component, built from its props.
 *
 * It runs during render, as the first hook of the component, so it calls a query hook directly: a
 * generated `useGetX`, `useClientQuery`, `usePaginatedClientQuery`, or any `useQuery`. It may call
 * other hooks before that one (a route reading `useParams()`), always the same ones in the same order.
 */
export type SuspendedQueryBuilder<TData, TProps extends {} = {}> =
  (props: SuspendedComponentOuterProps<TData, TProps>) => UseQueryResult<TData, RequestError>;


export interface SuspendedComponentOptions<TData, TProps extends {} = {}>
  extends SuspendedSkeleton<TData, TProps>, QuerySuspenseViewOverrides<TData> {
  /** Page title per query state, pushed through `config.onTitleChange` */
  pageTitle?: QuerySuspensePageTitle<TData>;

  /**
   * Drop these queries from the cache when the component unmounts: a key, or the prefix of several.
   *
   * For a detail reached from a list it is usually what you want: coming back shows a loader over
   * fresh data instead of an entity edited elsewhere meanwhile. A generated `getXQueryKey(id)` is the
   * key of that one entity, `getXQueryKey()` the whole resource. Declare the options as a function of
   * the props to build the key from them.
   */
  resetOnUnmount?: QueryKey;
}


/** The props of a built component: the caller's own, plus the boundary's escape hatch */
export type SuspendedComponentOuterProps<TData, TProps extends {} = {}> = TProps & {
  /** Called on every data change: for a parent that has to mirror the data */
  onDataChange?: (data: TData | undefined) => void;
};


/* --------
 * Internal Types
 * -------- */
type PlainOrBuilder<TOut, TProps> = TOut | ((props: TProps) => TOut);


/* --------
 * Helpers
 * -------- */
function resolveTitle<TData>(
  resolver: PageTitleResolver<TData> | undefined,
  data: TData,
  tools: object
): string | undefined {
  if (typeof resolver === 'function') {
    return resolver({ ...tools, data } as any);
  }

  return resolver;
}


/* --------
 * Component Builder
 * -------- */

/**
 * Pair a component with the query that feeds it.
 *
 * The second argument is the query itself, built from the props: whatever hook returns it, the data
 * type has to be the one the component renders, so a wrong hook or a wrong transformer does not
 * compile.
 *
 * ```tsx
 * const ActivityDetail = querySuspenseComponent(
 *   ActivityDetailRender,
 *   (props) => useGetSingleActivity(props.id),
 *   (props) => ({
 *     pageTitle     : { success: ({ data }) => data.name },
 *     resetOnUnmount: getSingleActivityQueryKey(props.id)
 *   })
 * );
 * ```
 *
 * @param Component - What renders once the data is there. Usually built with `suspendedComponent`.
 * @param useSuspendedQuery - The query, from the props. See `SuspendedQueryBuilder`.
 * @param options - See `SuspendedComponentOptions`; a function of the props when an option needs them.
 */
export function querySuspenseComponent<TData, TProps extends {} = {}>(
  Component: SuspendedComponent<TData, TProps>,
  useSuspendedQuery: SuspendedQueryBuilder<TData, TProps>,
  options?: PlainOrBuilder<SuspendedComponentOptions<TData, TProps>, SuspendedComponentOuterProps<TData, TProps>>
): React.FunctionComponent<SuspendedComponentOuterProps<TData, TProps>> {

  const SuspendedHoc: React.FunctionComponent<SuspendedComponentOuterProps<TData, TProps>> = (props) => {

    // ----
    // Props Deconstruct
    // ----
    const {
      onDataChange,
      ...componentProps
    } = props;


    // ----
    // Options Deconstruct
    // ----
    const {
      pageTitle,
      resetOnUnmount,
      ...querySuspenseProps
    } = (typeof options === 'function' ? options(props) : options) ?? {};


    // ----
    // Query Data
    // ----

    /** First, so the hooks it calls keep their place in the order whatever the options say */
    const query = useSuspendedQuery(props);


    // ----
    // Internal Hooks
    // ----
    const { defaultTitles, onTitleChange, titleTools } = useQuerySuspenseConfig();
    const queryClient = useQueryClient();

    const onDataChangeRef = useSyncedRef(onDataChange);
    const onTitleChangeRef = useSyncedRef(onTitleChange);
    const pageTitleRef = useSyncedRef(pageTitle);
    const defaultTitlesRef = useSyncedRef(defaultTitles);
    const titleToolsRef = useSyncedRef(titleTools);
    const resetOnUnmountRef = useSyncedRef(resetOnUnmount);

    /** The last title pushed out, so a stable title is never emitted twice */
    const emittedTitleRef = React.useRef<string | null>(null);


    // ----
    // Lifecycle Events
    // ----
    React.useEffect(
      () => {
        const { current: emitTitle } = onTitleChangeRef;
        const { current: titles } = pageTitleRef;

        if (!emitTitle || !titles) {
          return;
        }

        const tools = titleToolsRef.current ?? {};
        const fallbacks = defaultTitlesRef.current;

        const nextTitle = (() => {
          if (query.status === 'pending') {
            return resolveTitle(titles.pending, null, tools) ?? fallbacks?.pending;
          }

          if (query.status === 'error') {
            return resolveTitle(titles.error, null, tools) ?? fallbacks?.error;
          }

          return resolveTitle(titles.success, query.data, tools);
        })();

        if (nextTitle && nextTitle !== emittedTitleRef.current) {
          emittedTitleRef.current = nextTitle;
          emitTitle(nextTitle);
        }
      },
      [ defaultTitlesRef, onTitleChangeRef, pageTitleRef, query.data, query.status, titleToolsRef ]
    );

    React.useEffect(
      () => {
        onDataChangeRef.current?.(query.data);
      },
      [ onDataChangeRef, query.data ]
    );

    useUnmountEffect(() => {
      const { current: queryKey } = resetOnUnmountRef;

      if (queryKey) {
        queryClient.removeQueries({ queryKey });
      }
    });


    // ----
    // Component Render
    // ----
    return (
      <QuerySuspense<TData, TProps>
        {...querySuspenseProps}
        Component={Component}
        innerProps={componentProps as unknown as TProps}
        query={query}
      />
    );

  };

  SuspendedHoc.displayName = `Suspended(${Component.displayName || Component.name || 'Component'})`;

  return SuspendedHoc;

}
