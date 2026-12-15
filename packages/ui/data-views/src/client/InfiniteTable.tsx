'use client';

import * as React from 'react';

import { InfiniteQueryTable } from '../query/InfiniteQueryTable';

import { useInfiniteSource } from './clientSources';

import type { InfiniteQueryTableProps } from '../query/InfiniteQueryTable';
import type { ClientSourceProps } from './clientSources';


/* --------
 * Types Definition
 * -------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface StrictInfiniteTableProps<Row> extends ClientSourceProps<Row> {
  /** How many rows each page brings. Defaults to `50` */
  pageSize?: number;
}

export type InfiniteTableProps<Row> = StrictInfiniteTableProps<Row>
  & DistributiveOmit<InfiniteQueryTableProps<Row>, 'query' | 'state' | 'onStateChange'>;


/* --------
 * Component Definition
 * -------- */

/**
 * A table on an Orbit endpoint of a list that loads more rows as it scrolls, through
 * `useInfiniteClientQuery` of `@proedis/react-query`: the order, the search and the filters of the table are
 * the request, the pages joined are the rows, virtualized. Inside a `ClientWithQueryProvider`.
 *
 * ```tsx
 * <InfiniteTable
 *   endpoint={[ 'rounds' ]}
 *   request={{ transformer: Round }}
 *   defaultOrder={'-scheduledAt'}
 *   columns={columns}
 *   height={'fill'}
 *   rowKey={(round) => round.id}
 *   errorMessage={() => 'The rounds could not be loaded.'}
 *   empty={'No round'}
 *   labels={labels}
 * />
 * ```
 */
export function InfiniteTable<Row>(props: InfiniteTableProps<Row>): React.ReactNode {
  const { defaultOrder, defaultState, endpoint, orderBy, pageSize = 50, persistence, request, searchParam, ...others } = props;

  const source = useInfiniteSource({
    defaultOrder, defaultState, endpoint, orderBy, pageSize, persistence, request, searchParam, filters: others.filters
  });

  const tableProps = { ...others, ...source } as unknown as InfiniteQueryTableProps<Row>;

  return <InfiniteQueryTable {...tableProps} />;
}

InfiniteTable.displayName = 'InfiniteTable';
