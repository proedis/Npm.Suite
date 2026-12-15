'use client';

import * as React from 'react';

import { DataList } from '../data-list/DataList';

import { infiniteSource, pagedSource } from './querySource';

import type { DataListProps } from '../data-list/DataList';
import type { DataTableLabels } from '../data-table/DataTable';
import type { DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';
import type { InfiniteQueryTableQuery } from './InfiniteQueryTable';
import type { QueryTableQuery } from './QueryTable';


/* --------
 * Types Definition
 * -------- */

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** What a list takes from the page that holds its query: the state, its change, the error and its words */
interface QueryListBase {
  /** The state the query is built from, kept by the page with `useTableState` */
  state: DataTableState;

  /** Every change of the state: the page builds the next query from it */
  onStateChange: (state: DataTableState, change: DataTableStateChange) => void;

  /** What the list says when the query fails, given its error; the button under it asks again */
  errorMessage: (error: unknown) => React.ReactNode;

  /** Every word of the list, the retry included */
  labels: DataTableLabels & Required<Pick<DataTableLabels, 'retry'>>;
}

/** What the query gives a list, out of its props */
type FromQuery = 'rows' | 'total' | 'mode' | 'busy' | 'error' | 'onRetry' | 'state' | 'onStateChange' | 'defaultState'
  | 'persistence' | 'labels';

export interface StrictQueryListProps<Row> extends QueryListBase {
  /** The query of the page asked for: its rows, its count and its state are the list's */
  query: QueryTableQuery<Row>;
}

export type QueryListProps<Row> = StrictQueryListProps<Row> & DistributiveOmit<DataListProps<Row>, FromQuery>;

export interface StrictInfiniteQueryListProps<Row> extends QueryListBase {
  /** The infinite query of the list: its pages, joined, are the rows, and its next page comes as they scroll */
  query: InfiniteQueryTableQuery<Row>;
}

export type InfiniteQueryListProps<Row> = StrictInfiniteQueryListProps<Row>
  & DistributiveOmit<DataListProps<Row>, FromQuery | 'paginate' | 'onEndReached' | 'loadingMore'>;


/* --------
 * Component Definition
 * -------- */

/** A list whose rows a server sends a page at a time, from a query: `QueryTable`, drawn as a `DataList` */
export function QueryList<Row>(props: QueryListProps<Row>): React.ReactNode {
  const { errorMessage, labels, query, ...others } = props;

  const list = { ...others, ...pagedSource(query, errorMessage), labels } as unknown as DataListProps<Row>;

  return <DataList {...list} />;
}

QueryList.displayName = 'QueryList';

/**
 * A list that loads more rows as it scrolls, from an infinite query: `InfiniteQueryTable`, drawn as a
 * `DataList`, with a line after the last item that asks for the next page once it nears the view
 */
export function InfiniteQueryList<Row>(props: InfiniteQueryListProps<Row>): React.ReactNode {
  const { errorMessage, labels, query, ...others } = props;

  const list = { ...others, ...infiniteSource(query, errorMessage), labels } as unknown as DataListProps<Row>;

  return <DataList {...list} />;
}

InfiniteQueryList.displayName = 'InfiniteQueryList';
