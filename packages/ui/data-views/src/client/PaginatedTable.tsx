'use client';

import * as React from 'react';

import { QueryTable } from '../query/QueryTable';

import { usePaginatedSource } from './clientSources';

import type { QueryTableProps } from '../query/QueryTable';
import type { ClientSourceProps } from './clientSources';


/* --------
 * Types Definition
 * -------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type StrictPaginatedTableProps<Row> = ClientSourceProps<Row>;

export type PaginatedTableProps<Row> = StrictPaginatedTableProps<Row>
  & DistributiveOmit<QueryTableProps<Row>, 'query' | 'state' | 'onStateChange'>;


/* --------
 * Component Definition
 * -------- */

/**
 * A table on an Orbit endpoint of a list, a page at a time, through `usePaginatedClientQuery` of
 * `@proedis/react-query`: the order, the page, its size, the search and the filters of the table are the
 * request, and the page the server sends is the rows. Inside a `ClientWithQueryProvider`.
 *
 * ```tsx
 * <PaginatedTable
 *   endpoint={[ 'rounds' ]}
 *   request={{ transformer: Round }}
 *   defaultOrder={'-date'}
 *   columns={columns}
 *   rowKey={(round) => round.id}
 *   errorMessage={() => 'The rounds could not be loaded.'}
 *   empty={'No round'}
 *   labels={labels}
 * />
 * ```
 *
 * The rows of a page stay on screen while the next one comes (`keepPreviousData`). The state is the
 * table's, with `defaultState` and `persistence`; a page that needs it outside builds the same table from
 * `useTableState`, `orbitParams` and `QueryTable`.
 */
export function PaginatedTable<Row>(props: PaginatedTableProps<Row>): React.ReactNode {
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

  const tableProps = { ...others, ...source } as unknown as QueryTableProps<Row>;

  return <QueryTable {...tableProps} />;
}

PaginatedTable.displayName = 'PaginatedTable';
