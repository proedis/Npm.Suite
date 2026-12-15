import * as React from 'react';

import type { UseQueryResult } from '@tanstack/react-query';

import type { RequestError } from '@proedis/client';

import { QuerySuspense } from './QuerySuspense';

import type { QuerySuspenseViewOverrides } from './QuerySuspense';
import type { SuccessSuspendedContext, SuspendedComponent, SuspendedSkeleton } from './suspense.types';


/* --------
 * Props Definition
 * -------- */
type RenderSuccess<TData> = (data: TData, context: SuccessSuspendedContext<TData>) => React.ReactNode;

interface RenderProps<TData> {
  render: RenderSuccess<TData>;
}

export interface SuspendedProps<TData>
  extends SuspendedSkeleton<TData, RenderProps<TData>>, QuerySuspenseViewOverrides<TData> {
  /** What to render once the query succeeded with data that is not empty */
  children: RenderSuccess<TData>;

  /** The query, already in hand */
  query: UseQueryResult<TData, RequestError>;
}


/* --------
 * Internal Components
 * -------- */

/**
 * One component for every boundary, at module scope: a component made from `children` at each render
 * would be a new type each time, and React would remount the content on every render of the parent.
 */
const RenderChildren: SuspendedComponent<any, RenderProps<any>> = ({ render, reload, state }) => (
  <React.Fragment>{render(state.data, { reload, state })}</React.Fragment>
);

RenderChildren.displayName = 'SuspendedRender';


/* --------
 * Component Definition
 * -------- */

/**
 * The boundary inline, for a query already in hand: the same five views, the same skeleton, the same
 * provider as `querySuspenseComponent`, with the content written as a function of the data.
 *
 * ```tsx
 * const activity = useGetSingleActivity(id);
 *
 * return (
 *   <Suspended query={activity} NotFound={<ActivityMissing />}>
 *     {(data) => <ActivityCard activity={data} />}
 *   </Suspended>
 * );
 * ```
 *
 * What it does not do, and the builder does: the page title, `onDataChange`, and dropping the query
 * on unmount. Those belong to a component that owns its query; here the query belongs to the caller.
 */
export function Suspended<TData>(props: SuspendedProps<TData>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    query,

    ...querySuspenseProps
  } = props;


  // ----
  // Component Render
  // ----
  return (
    <QuerySuspense<TData, RenderProps<TData>>
      {...querySuspenseProps}
      Component={RenderChildren}
      innerProps={{ render: children }}
      query={query}
    />
  );

}
