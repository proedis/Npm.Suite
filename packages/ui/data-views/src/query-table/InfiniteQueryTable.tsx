'use client';

import * as React from 'react';

import { DataTable } from '../data-table/DataTable';

import type { DataTableFixedColumn, DataTableLabels, DataTableProps } from '../data-table/DataTable';
import type { DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';
import type { QueryTablePage } from './QueryTable';


/* --------
 * Types Definition
 * -------- */

/**
 * What the table reads of an infinite query, by its shape: what `useInfiniteQuery` and
 * `useInfiniteClientQuery` return. No library is imported, so any query of that shape fits.
 */
export interface InfiniteQueryTableQuery<Row> {
  readonly data?: { readonly pages: readonly QueryTablePage<Row>[] } | undefined;
  readonly isPending: boolean;
  readonly isFetching: boolean;
  readonly isFetchingNextPage: boolean;
  readonly hasNextPage: boolean;
  readonly fetchNextPage: () => unknown;
  readonly error: unknown;
  readonly refetch: () => unknown;
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface StrictInfiniteQueryTableProps<Row> {
  /** The infinite query of the list: its pages, joined, are the rows, and its next page comes as they scroll */
  query: InfiniteQueryTableQuery<Row>;

  /** The state the query is built from, kept by the page with `useTableState`: the order, the search, the filters */
  state: DataTableState;

  /** Every change of the state: the page builds the next query from it, which starts again from its first page */
  onStateChange: (state: DataTableState, change: DataTableStateChange) => void;

  /** The columns, each of a `width` or that `grow`: the table is virtualized */
  columns: readonly DataTableFixedColumn<Row>[];

  /** What the table says when the query fails, given its error; the button under it asks again */
  errorMessage: (error: unknown) => React.ReactNode;

  /** Every word of the table, the retry included */
  labels: DataTableLabels & Required<Pick<DataTableLabels, 'retry'>>;
}

export type InfiniteQueryTableProps<Row> = StrictInfiniteQueryTableProps<Row> & DistributiveOmit<
  DataTableProps<Row>,
  | 'rows' | 'total' | 'mode' | 'busy' | 'error' | 'onRetry' | 'state' | 'onStateChange' | 'defaultState' | 'persistence'
  | 'virtualized' | 'paginate' | 'onEndReached' | 'loadingMore' | 'columns' | 'labels' | 'rowDetail' | 'cards'
>;


/* --------
 * Component Definition
 * -------- */

/**
 * A table that loads more rows as it scrolls, from an infinite query: the pages joined are the rows, drawn
 * virtualized, and the next page is asked when the rows near the end are drawn. The order, the search and
 * the filters are the state of the page, so a change starts the query again from its first page.
 *
 * ```tsx
 * const table = useTableState();
 * const { _orderBy, _pageSize, ...params } = orbitParams(table.state);
 * const query = useInfiniteClientQuery<Round>([ 'rounds' ], { _orderBy, _pageSize }, { transformer: Round, params });
 *
 * <InfiniteQueryTable {...table} query={query} columns={columns} height={'fill'} … />
 * ```
 *
 * The count is the `totalElementsCount` of the last page. A refresh of the whole list keeps the rows with
 * the body busy; a failed query with no page shows `errorMessage` and a button that calls `refetch`.
 */
export function InfiniteQueryTable<Row>(props: InfiniteQueryTableProps<Row>): React.ReactNode {
  const { errorMessage, labels, query, ...others } = props;

  const pages = query.data?.pages;
  const rows = pages?.flatMap((page) => page.data);
  const failed = pages === undefined && !query.isPending && query.error !== null && query.error !== undefined;
  const more = query.hasNextPage && !query.isFetchingNextPage && !query.isFetching;

  const table = {
    ...others,
    mode        : 'server',
    virtualized : true,
    paginate    : false,
    rows,
    total       : pages?.at(-1)?.metadata.totalElementsCount ?? 0,
    busy        : query.isFetching && !query.isFetchingNextPage && pages !== undefined,
    loadingMore : query.isFetchingNextPage,
    onEndReached: more ? () => query.fetchNextPage() : undefined,
    error       : failed ? errorMessage(query.error) : undefined,
    onRetry     : () => {
      query.refetch();
    },
    labels
  } as unknown as DataTableProps<Row>;

  return <DataTable {...table} />;
}

InfiniteQueryTable.displayName = 'InfiniteQueryTable';
