'use client';

import * as React from 'react';

import { InfiniteQueryList, QueryList } from '../query/QueryList';

import { useInfiniteSource, usePaginatedSource } from './clientSources';

import type { InfiniteQueryListProps, QueryListProps } from '../query/QueryList';
import type { ClientSourceProps } from './clientSources';


/* --------
 * Types Definition
 * -------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type StrictPaginatedListProps<Row> = ClientSourceProps<Row>;

export type PaginatedListProps<Row> = StrictPaginatedListProps<Row>
  & DistributiveOmit<QueryListProps<Row>, 'query' | 'state' | 'onStateChange'>;

export interface StrictInfiniteListProps<Row> extends ClientSourceProps<Row> {
  /** How many rows each page brings. Defaults to `50` */
  pageSize?: number;
}

export type InfiniteListProps<Row> = StrictInfiniteListProps<Row>
  & DistributiveOmit<InfiniteQueryListProps<Row>, 'query' | 'state' | 'onStateChange'>;


/* --------
 * Component Definition
 * -------- */

/** A list on an Orbit endpoint, a page at a time: `PaginatedTable`, drawn as a `DataList` */
export function PaginatedList<Row>(props: PaginatedListProps<Row>): React.ReactNode {
  const { defaultOrder, defaultState, endpoint, orderBy, persistence, request, searchParam, ...others } = props;

  const source = usePaginatedSource({
    defaultOrder,
    defaultState,
    endpoint,
    orderBy,
    persistence,
    request,
    searchParam,
    filters  : others.filters,
    pageSizes: others.pageSizes
  });

  const listProps = { ...others, ...source } as unknown as QueryListProps<Row>;

  return <QueryList {...listProps} />;
}

PaginatedList.displayName = 'PaginatedList';

/** A list on an Orbit endpoint that loads more as it scrolls: `InfiniteTable`, drawn as a `DataList` */
export function InfiniteList<Row>(props: InfiniteListProps<Row>): React.ReactNode {
  const { defaultOrder, defaultState, endpoint, orderBy, pageSize = 50, persistence, request, searchParam, ...others } = props;

  const source = useInfiniteSource({
    defaultOrder, defaultState, endpoint, orderBy, pageSize, persistence, request, searchParam, filters: others.filters
  });

  const listProps = { ...others, ...source } as unknown as InfiniteQueryListProps<Row>;

  return <InfiniteQueryList {...listProps} />;
}

InfiniteList.displayName = 'InfiniteList';
