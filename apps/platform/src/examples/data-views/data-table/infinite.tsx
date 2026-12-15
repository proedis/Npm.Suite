import * as React from 'react';

import { QueryClient, QueryClientProvider, useInfiniteQuery } from '@tanstack/react-query';

import { InfiniteQueryTable, useTableState } from '@proedis/data-views/query-table';

import { ROUND_FILTERS } from './filters';
import { DATA_TABLE_LABELS } from './labels';
import { fetchPage } from './query';
import { FIXED_ROUND_COLUMNS } from './virtualized';


/** One client of queries for the example; an application has its own, in `ClientWithQueryProvider` */
const QUERIES = new QueryClient();

/** How many rounds each page brings */
const PAGE_SIZE = 25;

/** The table on its infinite query: the state is the page's, every change of it starts from the first page */
function Rounds(): React.ReactNode {
  const table = useTableState({ pageSizes: [ PAGE_SIZE ] });
  const { filters, search, sort } = table.state;

  const query = useInfiniteQuery({
    queryKey        : [ 'rounds', 'infinite', sort, search, filters ],
    queryFn         : ({ pageParam }) => fetchPage({ ...table.state, page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (
      pages.length * PAGE_SIZE < last.metadata.totalElementsCount ? pages.length + 1 : undefined
    )
  });

  return (
    <InfiniteQueryTable
      {...table}
      query={query}
      caption={'Rounds, more as they scroll'}
      columns={FIXED_ROUND_COLUMNS}
      rowKey={(round) => round.id}
      filters={ROUND_FILTERS.filter((filter) => filter.id === 'status')}
      maxHeight={420}
      errorMessage={() => 'The rounds could not be loaded.'}
      empty={'No round matches'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}

/**
 * Rounds asked twenty five at a time from the simulated server, the next page asked when the last rows
 * come near the view, while the count says how many the server holds. The order, the search and the
 * filter of the states start the list again from its first page.
 */
export default function Example(): React.ReactNode {
  return (
    <QueryClientProvider client={QUERIES}>
      <Rounds />
    </QueryClientProvider>
  );
}
