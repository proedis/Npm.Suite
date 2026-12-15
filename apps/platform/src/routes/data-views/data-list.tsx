import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import infiniteListProps from 'virtual:ui-props/StrictInfiniteListProps';
import infiniteQueryListProps from 'virtual:ui-props/StrictInfiniteQueryListProps';
import listProps from 'virtual:ui-props/StrictDataListProps';
import paginatedListProps from 'virtual:ui-props/StrictPaginatedListProps';
import queryListProps from 'virtual:ui-props/StrictQueryListProps';

import { CodeBlock } from '@/docs/CodeBlock';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/data-views/data-list/basic.tsx?example';
import infinite from '@/examples/data-views/data-list/infinite.tsx?example';
import labels from '@/examples/data-views/data-list/labels.ts?source';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/data-list');


/* --------
 * Page
 * -------- */

function DataListPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A list of records run by the engine of <InlineCode>DataTable</InlineCode>: the same state, the same words,
            in memory or on a server, a page at a time or more as it scrolls, drawn as the items of one list on a
            surface.
          </React.Fragment>
        )}
        imports={tsx`
          import { DataList } from '@proedis/data-views/data-list';
          import { InfiniteQueryList, QueryList } from '@proedis/data-views/query';
          import { InfiniteList, PaginatedList } from '@proedis/data-views/client';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section title={'Fields and items'} lead={'What the engine reads of a row, and what the list draws of it.'}>
          <Prose>
            <p>
              <InlineCode>fields</InlineCode> are columns with the names of a table that are never drawn: the search
              looks in their <InlineCode>value</InlineCode>, the menu of the orders offers the{' '}
              <InlineCode>sortable</InlineCode> ones (<InlineCode>labels.sort</InlineCode>), a filter or a group reads
              them. <InlineCode>item</InlineCode> draws a row: an item of <InlineCode>leading</InlineCode>,{' '}
              <InlineCode>eyebrow</InlineCode>, <InlineCode>title</InlineCode>, <InlineCode>description</InlineCode> and{' '}
              <InlineCode>trailing</InlineCode>, the names of a cell of a table, or a node. Everything else is{' '}
              <InlineCode>DataTable</InlineCode>&apos;s: the search and the count, the pages, the choice with its bar,
              the actions of a row and its <InlineCode>rowState</InlineCode>, <InlineCode>onRowOpen</InlineCode> (the
              item becomes a button), <InlineCode>mode=&quot;server&quot;</InlineCode>, the persistence.
            </p>
            <p>
              It is the table drawn as items on every width (<InlineCode>cards</InlineCode> with{' '}
              <InlineCode>below: &apos;always&apos;</InlineCode> and <InlineCode>layout: &apos;item&apos;</InlineCode>),
              so a list and a table of the same records share their state, their labels and their request.
            </p>
          </Prose>
          <CodeBlock snippet={labels} title={labels.file} maxHeight={420} />
        </Section>

        <Section title={'From a query'} lead={'QueryList and InfiniteQueryList, PaginatedList and InfiniteList.'}>
          <Example of={infinite} align={'stretch'} />
          <Prose>
            <p>
              The four are the tables of the page of <InlineCode>QueryTable</InlineCode>, drawn as a list:{' '}
              <InlineCode>QueryList</InlineCode> and <InlineCode>InfiniteQueryList</InlineCode> read a query of any
              library by its shape, with the state kept by <InlineCode>useTableState</InlineCode>;{' '}
              <InlineCode>PaginatedList</InlineCode> and <InlineCode>InfiniteList</InlineCode> ask an Orbit endpoint
              through <InlineCode>@proedis/react-query</InlineCode>. A list loads more with a line after its last item
              that asks once it nears the view, and two bars stand there while the page comes. It is not virtualized:
              a list of thousands of items in memory is a table&apos;s job.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'DataList'} id={'api-data-list'}>
            <PropsTable props={listProps} rest={'And every prop of DataTable but its columns and what only a table draws: the measures, the lines, the cards, the totals.'} />
          </SubSection>
          <SubSection title={'QueryList'} id={'api-query-list'}>
            <PropsTable props={queryListProps} rest={'And every prop of DataList but the rows, their count, the mode and the state.'} />
          </SubSection>
          <SubSection title={'InfiniteQueryList'} id={'api-infinite-query-list'}>
            <PropsTable props={infiniteQueryListProps} rest={'And every prop of DataList but the rows, their count, the mode, the state and the pages.'} />
          </SubSection>
          <SubSection title={'PaginatedList'} id={'api-paginated-list'}>
            <PropsTable props={paginatedListProps} rest={'And every prop of QueryList but the query and the state.'} />
          </SubSection>
          <SubSection title={'InfiniteList'} id={'api-infinite-list'}>
            <PropsTable props={infiniteListProps} rest={'And every prop of InfiniteQueryList but the query and the state.'} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/data-views/data-list')({
  component: DataListPage
});
