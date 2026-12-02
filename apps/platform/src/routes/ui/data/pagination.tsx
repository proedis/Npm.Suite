import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import paginationProps from 'virtual:ui-props/StrictPaginationProps';
import themeDoc from 'virtual:ui-theme/data/pagination';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/pagination/basic.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/pagination');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function PaginationPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The pages of a list or a table: the size of the page, the position, four arrows. Controlled and nothing
            else: the page is the caller&apos;s.
            In Proedis Data views it is the footer of every{' '}
            <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link>, and a table drawn from{' '}
            <Link to={'/data-views/use-data-table'} className={LINK}>useDataTable</Link> passes it the page of the model.
          </React.Fragment>
        )}
        imports={tsx`
          import { Pagination } from '@proedis/ui/data/pagination';
          import type { PaginationLabels, PaginationProps } from '@proedis/ui/data/pagination';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Controlled'}
          lead={(
            <React.Fragment>
              <InlineCode>pageIndex</InlineCode>, <InlineCode>pageSize</InlineCode> and{' '}
              <InlineCode>rowCount</InlineCode> are the caller&apos;s, and the two handlers report what the user asked
              for. Without <InlineCode>pageSizeOptions</InlineCode> and <InlineCode>onPageSizeChange</InlineCode> the
              size cannot be changed and its select is not drawn.
            </React.Fragment>
          )}
        />

        <Section title={'Choices'}>
          <Prose>
            <p>
              No jump to a page by number: a long list is narrowed with filters and a search, not leafed through. At
              the first and the last page the arrows are off but stay in the Tab order, so their tooltip still says
              what they are. A message between the size and the position, the rows of a page that did not arrive
              with their Retry, goes in <InlineCode>children</InlineCode>. Every text comes from{' '}
              <InlineCode>labels</InlineCode>, the position as a function of the first row, the last and the total.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'pagination', part: 'The root', attributes: [ 'data-first', 'data-last' ] },
              { slot: 'pagination-size', part: 'The size of the page and its text' },
              { slot: 'pagination-message', part: 'The children, between the size and the position' },
              { slot: 'pagination-range', part: 'The position' },
              { slot: 'pagination-arrows', part: 'The four arrows' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={paginationProps} rest={'The native props of a <div> reach the root.'} />
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/ui/data/pagination')({
  component: PaginationPage
});
