'use client';

import * as React from 'react';

import { keepPreviousData } from '@tanstack/react-query';

import { usePaginatedClientQuery } from '@proedis/react-query/client';

import type { PaginatedRequestConfig } from '@proedis/react-query/client';
import { orbitParams } from '../query-table/orbitParams';
import { QueryTable } from '../query-table/QueryTable';
import { useTableState } from '../query-table/useTableState';


import type { DataTablePersistence, DataTableState } from '../data-table/dataTableTypes';
import type { OrbitParamsOptions } from '../query-table/orbitParams';
import type { QueryTableProps } from '../query-table/QueryTable';


/* --------
 * Types Definition
 * -------- */

/** Every prop of a table but the query and its state, which the table holds */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface StrictPaginatedTableProps<Row> extends Omit<OrbitParamsOptions<Row>, 'filters'> {
  /** The parts of the url of the endpoint of the list, joined with `/`: `[ 'rounds' ]` */
  endpoint: (number | string)[];

  /** The request of every page: its `params` (the filters a page fixes), its `transformer` for one row */
  request?: PaginatedRequestConfig<Row>;

  /** Where the state starts */
  defaultState?: Partial<DataTableState>;

  /** Where the preferences are kept */
  persistence?: DataTablePersistence;
}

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

  const table = useTableState({ defaultState, persistence, pageSizes: others.pageSizes });

  const { _orderBy, _page, _pageSize, ...params } = orbitParams(table.state, {
    defaultOrder,
    filters: others.filters,
    orderBy,
    searchParam
  });

  const query = usePaginatedClientQuery<Row>(
    endpoint,
    { _orderBy, _page, _pageSize },
    { ...request, params: { ...request?.params, ...params } },
    { placeholderData: keepPreviousData }
  );

  const tableProps = { ...others, ...table, query } as unknown as QueryTableProps<Row>;

  return <QueryTable {...tableProps} />;
}

PaginatedTable.displayName = 'PaginatedTable';
