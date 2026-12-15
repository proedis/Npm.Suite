import * as React from 'react';

import { QueryClient, QueryClientProvider, useInfiniteQuery } from '@tanstack/react-query';

import { InfiniteQueryList, useTableState } from '@proedis/data-views/query';
import { Avatar } from '@proedis/ui/display/person';

import type { DataTableColumn } from '@proedis/data-views/data-table';
import { fetchPage } from '../data-table/query';
import { DATA_TABLE_LABELS } from '../data-table/labels';

import type { Round } from '../../data/fixtures';


/** One client of queries for the example; an application has its own, in `ClientWithQueryProvider` */
const QUERIES = new QueryClient();

/** How many rounds each page brings */
const PAGE_SIZE = 20;

/** What the server sorts the rounds by: the fields of the list */
const FIELDS: readonly DataTableColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.code, sortable: true },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, sortable: true }
];

/** The list on its infinite query: the order and the search start it again from its first page */
function Rounds(): React.ReactNode {
  const table = useTableState({ pageSizes: [ PAGE_SIZE ] });
  const { search, sort } = table.state;

  const query = useInfiniteQuery({
    queryKey        : [ 'rounds', 'list', sort, search ],
    queryFn         : ({ pageParam }) => fetchPage({ ...table.state, page: pageParam, pageSize: PAGE_SIZE }),
    initialPageParam: 1,
    getNextPageParam: (last, pages) => (
      pages.length * PAGE_SIZE < last.metadata.totalElementsCount ? pages.length + 1 : undefined
    )
  });

  return (
    <InfiniteQueryList
      {...table}
      query={query}
      caption={'Rounds'}
      fields={FIELDS}
      item={(round) => ({
        leading    : <Avatar {...round.driver.avatar} size={32} />,
        eyebrow    : round.code,
        title      : round.driver.name,
        description: `${round.district} · ${round.stops} stops`
      })}
      rowKey={(round) => round.id}
      errorMessage={() => 'The rounds could not be loaded.'}
      empty={'No round matches'}
      labels={DATA_TABLE_LABELS}
      className={'max-h-120 w-full max-w-xl overflow-y-auto'}
    />
  );
}

/**
 * Rounds asked twenty at a time from the simulated server, drawn as a list in a box that scrolls: a line
 * after the last item asks for the next page once it nears the view, two bars stand there while it comes.
 */
export default function Example(): React.ReactNode {
  return (
    <QueryClientProvider client={QUERIES}>
      <Rounds />
    </QueryClientProvider>
  );
}
