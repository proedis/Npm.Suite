'use client';

import * as React from 'react';

import { useInfiniteClientQuery } from '@proedis/react-query/client';

import type { PaginatedRequestConfig } from '@proedis/react-query/client';
import { InfiniteQueryTable } from '../query-table/InfiniteQueryTable';
import { orbitParams } from '../query-table/orbitParams';
import { useTableState } from '../query-table/useTableState';


import type { DataTablePersistence, DataTableState } from '../data-table/dataTableTypes';
import type { InfiniteQueryTableProps } from '../query-table/InfiniteQueryTable';
import type { OrbitParamsOptions } from '../query-table/orbitParams';


/* --------
 * Types Definition
 * -------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface StrictInfiniteTableProps<Row> extends Omit<OrbitParamsOptions<Row>, 'filters'> {
  /** The parts of the url of the endpoint of the list, joined with `/`: `[ 'rounds' ]` */
  endpoint: (number | string)[];

  /** The request of every page: its `params` (the filters a page fixes), its `transformer` for one row */
  request?: PaginatedRequestConfig<Row>;

  /** How many rows each page brings. Defaults to `50` */
  pageSize?: number;

  /** Where the state starts */
  defaultState?: Partial<DataTableState>;

  /** Where the preferences are kept */
  persistence?: DataTablePersistence;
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

  const table = useTableState({ defaultState, persistence, pageSizes: [ pageSize ] });

  const { _orderBy, _page, _pageSize, ...params } = orbitParams(table.state, {
    defaultOrder,
    filters: others.filters,
    orderBy,
    searchParam
  });

  const query = useInfiniteClientQuery<Row>(endpoint, { _orderBy, _pageSize: pageSize }, {
    ...request,
    params: { ...request?.params, ...params }
  });

  const tableProps = { ...others, ...table, query } as unknown as InfiniteQueryTableProps<Row>;

  return <InfiniteQueryTable {...tableProps} />;
}

InfiniteTable.displayName = 'InfiniteTable';
