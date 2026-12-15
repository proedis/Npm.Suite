'use client';

import { keepPreviousData } from '@tanstack/react-query';

import { useInfiniteClientQuery, usePaginatedClientQuery } from '@proedis/react-query/client';

import type { PaginatedRequestConfig } from '@proedis/react-query/client';
import { orbitParams } from '../query/orbitParams';
import { useTableState } from '../query/useTableState';


import type { DataTableFilter, DataTablePersistence, DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';
import type { InfiniteQueryTableQuery } from '../query/InfiniteQueryTable';
import type { OrbitParamsOptions } from '../query/orbitParams';
import type { QueryTableQuery } from '../query/QueryTable';


/* --------
 * Types Definition
 * -------- */

/** What a view on an Orbit endpoint is told of it: where it is, how to ask it, where the state starts */
export interface ClientSourceProps<Row> extends Omit<OrbitParamsOptions<Row>, 'filters'> {
  /** The parts of the url of the endpoint of the list, joined with `/`: `[ 'rounds' ]` */
  endpoint: (number | string)[];

  /** The request of every page: its `params` (the filters a page fixes), its `transformer` for one row */
  request?: PaginatedRequestConfig<Row>;

  /** Where the state starts */
  defaultState?: Partial<DataTableState>;

  /** Where the preferences are kept */
  persistence?: DataTablePersistence;
}

interface SourceOptions<Row> extends ClientSourceProps<Row> {
  readonly filters?: readonly DataTableFilter<Row>[];
  readonly pageSizes?: readonly number[];
}

interface Source<Query> {
  readonly state: DataTableState;
  readonly onStateChange: (state: DataTableState, change: DataTableStateChange) => void;
  readonly query: Query;
}


/* --------
 * Hooks
 * -------- */

/** The params of the state, out of the page, the size and the order the hooks of react-query take apart */
function useRequest<Row>(options: SourceOptions<Row>) {
  const { defaultOrder, defaultState, filters, orderBy, pageSizes, persistence, request, searchParam } = options;

  const table = useTableState({ defaultState, persistence, pageSizes });
  const { _orderBy, _page, _pageSize, ...params } = orbitParams(table.state, { defaultOrder, filters, orderBy, searchParam });

  return { table, _orderBy, _page, _pageSize, config: { ...request, params: { ...request?.params, ...params } } };
}

/** The state of a view and its query of one page, through `usePaginatedClientQuery`, the last page kept while the next comes */
export function usePaginatedSource<Row>(options: SourceOptions<Row>): Source<QueryTableQuery<Row>> {
  const { _orderBy, _page, _pageSize, config, table } = useRequest(options);

  const query = usePaginatedClientQuery<Row>(options.endpoint, { _orderBy, _page, _pageSize }, config, {
    placeholderData: keepPreviousData
  });

  return { ...table, query };
}

/** The state of a view and its infinite query, through `useInfiniteClientQuery`, a page of `pageSize` rows at a time */
export function useInfiniteSource<Row>(
  options: SourceOptions<Row> & { readonly pageSize: number }
): Source<InfiniteQueryTableQuery<Row>> {
  const { _orderBy, config, table } = useRequest({ ...options, pageSizes: [ options.pageSize ] });

  const query = useInfiniteClientQuery<Row>(options.endpoint, { _orderBy, _pageSize: options.pageSize }, config);

  return { ...table, query };
}
