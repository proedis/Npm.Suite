import * as React from 'react';

import { QueryClient, QueryClientProvider, keepPreviousData, useQuery } from '@tanstack/react-query';

import { QueryTable, orbitParams, useTableState } from '@proedis/data-views/query-table';
import { Stack } from '@proedis/ui/layout';

import type { DataTableState } from '@proedis/data-views/data-table';
import { fetchRounds } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { ROUND_FILTERS } from './filters';
import { DATA_TABLE_LABELS } from './labels';


/** One client of queries for the example; an application has its own, in `ClientWithQueryProvider` */
const QUERIES = new QueryClient();

/** The fields the simulated server orders by, as an Orbit endpoint would name them */
const ORDER_BY = { day: 'scheduledAt', weight: 'weightKg' };

/** The simulated server reads its own query: the state of the table told in its words */
export async function fetchPage(state: DataTableState): Promise<{ data: Awaited<ReturnType<typeof fetchRounds>>['rows']; metadata: { totalElementsCount: number } }> {
  const day = state.filters?.scheduled as { from: string | null; to: string | null } | undefined;
  const page = await fetchRounds({
    sorting  : state.sort.map((entry) => ({ field: ORDER_BY[entry.column as keyof typeof ORDER_BY] ?? entry.column, desc: entry.direction === 'desc' })),
    pageIndex: state.page - 1,
    pageSize : state.pageSize,
    search   : state.search,
    status   : state.filters?.status as string[] | undefined,
    scheduled: day
  });

  return { data: page.rows, metadata: { totalElementsCount: page.total } };
}

/** The table on its query: the state is the page's, the query is built from it, the table reads the query */
function Rounds(): React.ReactNode {
  const table = useTableState({ pageSizes: [ 10, 25 ] });

  const query = useQuery({
    queryKey       : [ 'rounds', table.state.sort, table.state.page, table.state.pageSize, table.state.search, table.state.filters ],
    queryFn        : () => fetchPage(table.state),
    placeholderData: keepPreviousData
  });

  const params = orbitParams(table.state, { orderBy: ORDER_BY, defaultOrder: '-scheduledAt', filters: ROUND_FILTERS });

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <QueryTable
        {...table}
        query={query}
        caption={'Rounds, from a query'}
        columns={ROUND_COLUMNS}
        rowKey={(round) => round.id}
        filters={ROUND_FILTERS.filter((filter) => filter.id !== 'electric')}
        errorMessage={() => 'The rounds could not be loaded.'}
        empty={'No round matches'}
        labels={DATA_TABLE_LABELS}
      />
      <pre className={'overflow-x-auto rounded-md bg-muted p-3 text-xs'}>{JSON.stringify(params)}</pre>
    </Stack>
  );
}

/**
 * A table on a query of TanStack Query against the simulated server: the first load, the refresh and the
 * error are the state of the query, and the state of the table is the next request. Printed under it,
 * what an Orbit endpoint of a list would receive for the same state, from `orbitParams`.
 */
export default function Example(): React.ReactNode {
  return (
    <QueryClientProvider client={QUERIES}>
      <Rounds />
    </QueryClientProvider>
  );
}
