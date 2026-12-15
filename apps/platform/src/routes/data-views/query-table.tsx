import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import infiniteProps from 'virtual:ui-props/StrictInfiniteQueryTableProps';
import infiniteTableProps from 'virtual:ui-props/StrictInfiniteTableProps';
import optionsProps from 'virtual:ui-props/OrbitParamsOptions';
import paginatedProps from 'virtual:ui-props/StrictPaginatedTableProps';
import queryTableProps from 'virtual:ui-props/StrictQueryTableProps';
import stateProps from 'virtual:ui-props/UseTableStateOptions';

import { CodeBlock } from '@/docs/CodeBlock';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { DocTable, PropsTable } from '@/docs/Tables';
import infinite from '@/examples/data-views/data-table/infinite.tsx?example';
import query from '@/examples/data-views/data-table/query.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/query-table');


/* --------
 * Page
 * -------- */

function QueryTablePage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A table whose rows a server sends a page at a time. The state of the query is the state of the table, and
            the state of the table is the next request: <InlineCode>QueryTable</InlineCode> reads a query of any
            library by its shape, <InlineCode>orbitParams</InlineCode> writes the request of an Orbit endpoint of a
            list, and <InlineCode>PaginatedTable</InlineCode> joins the two on <InlineCode>@proedis/react-query</InlineCode>.
          </React.Fragment>
        )}
        imports={tsx`
          import { InfiniteQueryTable, QueryTable, orbitParams, useTableState } from '@proedis/data-views/query-table';
          import { InfiniteTable, PaginatedTable } from '@proedis/data-views/client-table';
        `}
      />

      <PageBody>
        <Example of={query} align={'stretch'} />

        <Section title={'The query is the table'} lead={'What QueryTable reads, and what it draws from it.'}>
          <DocTable
            head={[ 'The query', 'The table' ]}
            rows={[
              [ 'no page yet, pending', 'a first load: rows of bars' ],
              [ 'a page, fetching the next', 'the rows on screen, the body busy: give the query placeholderData: keepPreviousData' ],
              [ 'no page, an error', 'errorMessage(error) in place of the rows, and a button that calls refetch' ],
              [ 'a page, the refresh failed', 'the last page, still on screen' ],
              [ 'data.metadata.totalElementsCount', 'the count, the pages, "every row but"' ]
            ]}
          />
          <Prose>
            <p>
              The query is read by its shape (<InlineCode>data</InlineCode>, <InlineCode>isPending</InlineCode>,{' '}
              <InlineCode>isFetching</InlineCode>, <InlineCode>error</InlineCode>, <InlineCode>refetch</InlineCode>), the
              one of <InlineCode>useQuery</InlineCode> and of <InlineCode>usePaginatedClientQuery</InlineCode>: no library
              is imported by this subpath. The state is the page&apos;s, from <InlineCode>useTableState</InlineCode>, which
              starts from <InlineCode>defaultState</InlineCode> and keeps the preferences with{' '}
              <InlineCode>persistence</InlineCode>, so the request can be built before the table renders. Everything else
              is the props of <InlineCode>DataTable</InlineCode> in <InlineCode>mode=&quot;server&quot;</InlineCode>.
            </p>
          </Prose>
        </Section>

        <Section title={'More as they scroll'} lead={'InfiniteQueryTable: the pages of an infinite query, joined and virtualized.'}>
          <Example of={infinite} align={'stretch'} />
          <Prose>
            <p>
              The query is read by the shape of <InlineCode>useInfiniteQuery</InlineCode> and{' '}
              <InlineCode>useInfiniteClientQuery</InlineCode>: its <InlineCode>pages</InlineCode>, joined, are the rows,
              the count is the <InlineCode>totalElementsCount</InlineCode> of the last one. The table is a virtualized{' '}
              <InlineCode>DataTable</InlineCode> in <InlineCode>mode=&quot;server&quot;</InlineCode>, so it needs a bounded
              height and columns of a <InlineCode>width</InlineCode> or that <InlineCode>grow</InlineCode>; when one of the
              last ten rows is drawn it calls <InlineCode>fetchNextPage</InlineCode>, while there is a next page and
              nothing is on its way, and two rows of bars stand at the end while it comes. The order, the search and the
              filters are the key of the query, so a change starts the list again from its first page. The two props
              under it are <InlineCode>DataTable</InlineCode>&apos;s, for a list fed some other way:{' '}
              <InlineCode>onEndReached</InlineCode> and <InlineCode>loadingMore</InlineCode>, on a virtualized table.
            </p>
          </Prose>
        </Section>

        <Section title={'The request of Orbit'} lead={'orbitParams: the state as the query string of an endpoint of a list.'}>
          <DocTable
            head={[ 'The state', 'The param' ]}
            rows={[
              [ 'page, pageSize', '_page from 1, _pageSize' ],
              [ 'sort', '_orderBy: the fields joined by commas, a descending one led by a minus (-scheduledAt,code); defaultOrder when none' ],
              [ 'search', 'search, or searchParam, trimmed, left out when empty' ],
              [ 'a list filter', 'its param (param, or id): the value, or the values of a multiple one' ],
              [ 'a period', '>YYYY-MM-DD 00:00:00&<YYYY-MM-DD 23:59:59, one bound when the other is open' ]
            ]}
          />
          <Prose>
            <p>
              The shape is the one the QueryTable and the PaginaTable of Orbit sent, read from their source, with two of
              their defects left behind: <InlineCode>_orderBy</InlineCode> lost the direction of a column that sorted by
              one field, and a period with one end was dropped. ⚠️ A period with one end now sends its one bound: an
              endpoint that only parses both ends needs both.
            </p>
          </Prose>
        </Section>

        <Section title={'On @proedis/react-query'} lead={'PaginatedTable and InfiniteTable: the table, its state and its query in one.'}>
          <CodeBlock
            snippet={tsx`
              <PaginatedTable
                endpoint={[ 'rounds' ]}
                request={{ transformer: RoundDto, params: { depot: depotId } }}
                defaultOrder={'-scheduledAt'}
                orderBy={{ day: 'scheduledAt' }}
                columns={columns}
                filters={filters}
                rowKey={(round) => round.id}
                errorMessage={(error) => describe(error)}
                empty={'No round'}
                labels={labels}
              />
            `}
          />
          <Prose>
            <p>
              <InlineCode>InfiniteTable</InlineCode> is the same on <InlineCode>useInfiniteClientQuery</InlineCode>, a page
              of <InlineCode>pageSize</InlineCode> rows (50 when not given) at a time. Inside a{' '}
              <InlineCode>ClientWithQueryProvider</InlineCode>, <InlineCode>PaginatedTable</InlineCode> asks{' '}
              <InlineCode>usePaginatedClientQuery</InlineCode> for the page the state says, with{' '}
              <InlineCode>keepPreviousData</InlineCode>, and merges the search and the filters into the{' '}
              <InlineCode>params</InlineCode> of <InlineCode>request</InlineCode>. It is the only part of the package that
              imports <InlineCode>@proedis/react-query</InlineCode> and <InlineCode>@tanstack/react-query</InlineCode>,
              optional peers brought by <InlineCode>@proedis/data-views/client-table</InlineCode> alone.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'QueryTable'} id={'api-query-table'}>
            <PropsTable props={queryTableProps} rest={'And every prop of DataTable but the rows, their count, the mode and the state.'} />
          </SubSection>
          <SubSection title={'InfiniteQueryTable'} id={'api-infinite-query-table'}>
            <PropsTable props={infiniteProps} rest={'And every prop of DataTable but the rows, their count, the mode, the state, the pages and the virtualization.'} />
          </SubSection>
          <SubSection title={'useTableState'} id={'api-use-table-state'}>
            <PropsTable props={stateProps} />
          </SubSection>
          <SubSection title={'orbitParams'} id={'api-orbit-params'}>
            <PropsTable props={optionsProps} />
          </SubSection>
          <SubSection title={'PaginatedTable'} id={'api-paginated-table'}>
            <PropsTable props={paginatedProps} rest={'And every prop of QueryTable but the query and the state.'} />
          </SubSection>
          <SubSection title={'InfiniteTable'} id={'api-infinite-table'}>
            <PropsTable props={infiniteTableProps} rest={'And every prop of InfiniteQueryTable but the query and the state.'} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/data-views/query-table')({
  component: QueryTablePage
});
