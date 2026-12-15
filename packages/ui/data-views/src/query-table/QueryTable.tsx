'use client';

import * as React from 'react';

import { DataTable } from '../data-table/DataTable';

import type { DataTableLabels, DataTableProps } from '../data-table/DataTable';
import type { DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

/** A page of an Orbit endpoint of a list: its rows, and how many there are on every page */
export interface QueryTablePage<Row> {
  readonly data: readonly Row[];
  readonly metadata: { readonly totalElementsCount: number };
}

/**
 * What the table reads of a query, by its shape: what `useQuery` and `usePaginatedClientQuery` return.
 * No library is imported, so any query of that shape fits.
 */
export interface QueryTableQuery<Row> {
  readonly data?: QueryTablePage<Row> | undefined;
  readonly isPending: boolean;
  readonly isFetching: boolean;
  readonly error: unknown;
  readonly refetch: () => unknown;
}

/** Every prop of a table, but what the query gives: the rows, their count, the wait, the error */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export interface StrictQueryTableProps<Row> {
  /** The query of the page asked for: its rows, its count and its state are the table's */
  query: QueryTableQuery<Row>;

  /** The state the query is built from, kept by the page with `useTableState` */
  state: DataTableState;

  /** Every change of the state: the page builds the next request from it */
  onStateChange: (state: DataTableState, change: DataTableStateChange) => void;

  /** What the table says when the query fails, given its error; the button under it asks again */
  errorMessage: (error: unknown) => React.ReactNode;

  /** Every word of the table, the retry included */
  labels: DataTableLabels & Required<Pick<DataTableLabels, 'retry'>>;
}

export type QueryTableProps<Row> = StrictQueryTableProps<Row> & DistributiveOmit<
  DataTableProps<Row>,
  'rows' | 'total' | 'mode' | 'busy' | 'error' | 'onRetry' | 'state' | 'onStateChange' | 'defaultState' | 'persistence'
  | 'virtualized' | 'labels'
>;


/* --------
 * Component Definition
 * -------- */

/**
 * A table whose rows a server sends a page at a time, from a query: the state of the query is the state
 * of the table, and the state of the table is the next request.
 *
 * ```tsx
 * const table = useTableState();
 * const query = usePaginatedClientQuery<Round>([ 'rounds' ], orbitParams(table.state), { transformer: Round },
 *   { placeholderData: keepPreviousData });
 *
 * <QueryTable {...table} query={query} columns={columns} rowKey={(round) => round.id} … />
 * ```
 *
 * A first load (no page yet) draws rows of bars; a refresh keeps the rows on screen with the body busy;
 * a failed query with no page shows `errorMessage` and a button that calls `refetch`, and a failed
 * refresh keeps the last page. The count is `metadata.totalElementsCount`. Give the query
 * `placeholderData: keepPreviousData`, or every new page starts from no rows.
 */
export function QueryTable<Row>(props: QueryTableProps<Row>): React.ReactNode {
  const { errorMessage, labels, query, ...others } = props;

  const page = query.data;
  const failed = page === undefined && !query.isPending && query.error !== null && query.error !== undefined;
  const table = {
    ...others,
    mode   : 'server',
    rows   : page?.data,
    total  : page?.metadata.totalElementsCount ?? 0,
    busy   : query.isFetching && page !== undefined,
    error  : failed ? errorMessage(query.error) : undefined,
    onRetry: () => {
      query.refetch();
    },
    labels
  } as unknown as DataTableProps<Row>;

  return <DataTable {...table} />;
}

QueryTable.displayName = 'QueryTable';
