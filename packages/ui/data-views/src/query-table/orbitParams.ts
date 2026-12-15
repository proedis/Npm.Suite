import { isFilterSet } from '../data-table/dataTableState';

import type { DataTableFilter, DataTableState } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface OrbitParamsOptions<Row> {
  /** The field a server orders by for each column, when it is not the name of the column */
  readonly orderBy?: Readonly<Record<string, string>>;

  /** The order sent when no column is sorted: an Orbit endpoint expects one, `-date` for the latest first */
  readonly defaultOrder?: string;

  /** The param of the search. Defaults to `search` */
  readonly searchParam?: string;

  /** The filters of the table, which say the param and the shape of each value */
  readonly filters?: readonly DataTableFilter<Row>[];
}

/** What an Orbit endpoint of a list receives: the page, its size, the order, the search and the filters */
export interface OrbitParams {
  readonly _page: number;
  readonly _pageSize: number;
  readonly _orderBy: string;
  readonly [param: string]: string | number | readonly string[];
}


/* --------
 * Functions
 * -------- */

/**
 * The value of a period of days as an Orbit endpoint reads it: from the start of the first day to the
 * end of the last, `>YYYY-MM-DD 00:00:00&<YYYY-MM-DD 23:59:59`, one bound alone when the other is open
 */
export function orbitPeriod(from: string | null, to: string | null): string | undefined {
  const parts = [
    from === null ? undefined : `>${from} 00:00:00`,
    to === null ? undefined : `<${to} 23:59:59`
  ].filter((part): part is string => part !== undefined);

  return parts.length === 0 ? undefined : parts.join('&');
}

/** The order as Orbit reads it: the fields joined by commas, a descending one led by `-` */
export function orbitOrder(state: Pick<DataTableState, 'sort'>, orderBy?: Readonly<Record<string, string>>, fallback = ''): string {
  const order = state.sort.map((entry) => `${entry.direction === 'desc' ? '-' : ''}${orderBy?.[entry.column] ?? entry.column}`);

  return order.length === 0 ? fallback : order.join(',');
}

/**
 * The state of a table as the request of an Orbit endpoint of a list (`usePaginatedClientQuery` of
 * `@proedis/react-query`): `_page` from 1, `_pageSize`, `_orderBy`, the search when there is one, and
 * every filter set under its param, a list as its value or its values, a period as `orbitPeriod` writes it.
 */
export function orbitParams<Row>(state: DataTableState, options: OrbitParamsOptions<Row> = {}): OrbitParams {
  const params: Record<string, string | number | readonly string[]> = {
    _page   : state.page,
    _pageSize: state.pageSize,
    _orderBy: orbitOrder(state, options.orderBy, options.defaultOrder)
  };

  if (state.search.trim() !== '') {
    params[options.searchParam ?? 'search'] = state.search.trim();
  }

  for (const filter of options.filters ?? []) {
    const value = state.filters?.[filter.id];

    if (!isFilterSet(value) || value === undefined) {
      continue;
    }

    const param = filter.param ?? filter.id;

    if (filter.kind === 'date') {
      const range = value as { readonly from: string | null; readonly to: string | null };
      const period = orbitPeriod(range.from, range.to);

      if (period !== undefined) {
        params[param] = period;
      }
    }
    else {
      params[param] = value as string | readonly string[];
    }
  }

  return params as OrbitParams;
}
