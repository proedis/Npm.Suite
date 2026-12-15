'use client';

import * as React from 'react';

import { DEFAULT_PAGE_SIZES, initialState, preferencesOf } from '../data-table/dataTableState';

import type { DataTablePersistence, DataTableState, DataTableStateChange } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface UseTableStateOptions {
  /** The sizes of a page offered: the first is where a state starts. Defaults to `25`, `50`, `100` */
  readonly pageSizes?: readonly number[];

  /** Where the state starts */
  readonly defaultState?: Partial<DataTableState>;

  /** Where the preferences are kept: read once, written after a change of one */
  readonly persistence?: DataTablePersistence;
}

export interface TableStateModel {
  readonly state: DataTableState;
  readonly onStateChange: (state: DataTableState, change: DataTableStateChange) => void;
}


/* --------
 * Constants Definition
 * -------- */

const PREFERENCES: readonly DataTableStateChange[] = [ 'sort', 'pageSize', 'columns', 'order', 'pin', 'width', 'group' ];


/* --------
 * Hook Definition
 * -------- */

/**
 * The state of a table kept by the page, for a table whose rows come from a server: the request is built
 * from it before the table renders. It starts where `defaultState` says, with the preferences kept by
 * `persistence` over it, and saves them after each change of one, as `DataTable` does with its own.
 *
 * ```tsx
 * const table = useTableState({ pageSizes: [ 25, 50 ] });
 * const query = usePaginatedClientQuery([ 'rounds' ], orbitParams(table.state));
 *
 * <QueryTable {...table} query={query} … />
 * ```
 */
export function useTableState(options: UseTableStateOptions = {}): TableStateModel {
  const { defaultState, pageSizes = DEFAULT_PAGE_SIZES, persistence } = options;

  const [ state, setState ] = React.useState(() => initialState(pageSizes, { ...defaultState, ...persistence?.load() }));

  const onStateChange = (next: DataTableState, change: DataTableStateChange): void => {
    setState(next);

    if (persistence !== undefined && PREFERENCES.includes(change)) {
      persistence.save(preferencesOf(next));
    }
  };

  return { state, onStateChange };
}
