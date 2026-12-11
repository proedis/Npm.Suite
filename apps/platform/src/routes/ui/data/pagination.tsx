import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import labelsProps from 'virtual:ui-props/ui:PaginationLabels';
import paginationProps from 'virtual:ui-props/ui:StrictPaginationProps';
import themeDoc from 'virtual:ui-theme/data/pagination';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/pagination/basic.tsx?example';
import busy from '@/examples/data/pagination/busy.tsx?example';
import cursor from '@/examples/data/pagination/cursor.tsx?example';
import underTable from '@/examples/data/pagination/under-table.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/pagination');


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
            The navigation between the pages of a list: the size of a page when it can change, the position, four
            arrows. Controlled: it shows the page it is given and reports the press, while the rows of the page, and
            where they come from, are the caller&apos;s.
          </React.Fragment>
        )}
        imports={tsx`
          import { Pagination } from '@proedis/ui/data/pagination';

          import type { PaginationLabels, PaginationSizeLabels } from '@proedis/ui/data/pagination';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'Three groups on one line, at the end of the whole width it is given.'}
        >
          <DocTable
            head={[ 'Part', 'What it is', 'Shown' ]}
            rows={[
              [ 'The size of a page', 'a quiet button that opens a menu of the sizes, with the size chosen', 'with pageSizes and onPageSizeChange' ],
              [ 'The position', 'the rows of the page shown and how many there are, in the words of labels.range', 'always' ],
              [ 'The arrows', 'the first, the previous, the next and the last page, icon buttons named by their tooltip', 'the last with a count' ]
            ]}
          />
          <Prose>
            <p>
              <InlineCode>page</InlineCode> counts from 1, as a person reads it. Every word is in{' '}
              <InlineCode>labels</InlineCode>, the position included: <InlineCode>range</InlineCode> receives the first
              and the last row of the page and the count, and writes them as the application does, with its own
              format of the numbers. An empty list shows a range of 0 to 0.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Without a count'}
          lead={'A list read by a cursor knows whether there is a next page, not how many there are.'}
        >
          <Example of={cursor} align={'stretch'} />
          <Prose>
            <p>
              Without <InlineCode>total</InlineCode>, <InlineCode>hasNextPage</InlineCode> says whether the next arrow
              leads anywhere, there is no last arrow, and the position receives no count. One of the two is required:
              a pagination given neither does not compile, since it could not tell whether the next page exists.
            </p>
          </Prose>
        </Section>

        <Section
          title={'The size of a page'}
          lead={'Offered with its sizes, its handler and its words, or not at all.'}
        >
          <Prose>
            <p>
              <InlineCode>pageSizes</InlineCode> and <InlineCode>onPageSizeChange</InlineCode> come together, and with
              them <InlineCode>labels.pageSize</InlineCode>, the words of a size, and{' '}
              <InlineCode>labels.pageSizeMenu</InlineCode>, the name of the menu: the type refuses a menu of sizes that
              changes nothing or has no name. The menu is a quiet button rather than a field, since it sits beside
              the arrows and holds a choice, not a value of a form. A new size usually brings the list back to its
              first page: the example does it in its handler, which is where the page lives.
            </p>
          </Prose>
        </Section>

        <Section
          title={'While a page loads'}
          lead={'The position moves at once, the arrows wait for the rows.'}
        >
          <Example of={busy} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>busy</InlineCode> disables the arrows and the menu of the sizes while the rows of the page
              asked for arrive, so a second press does not ask for a third page before the second is shown. The
              position is already the new one: it says where the press led.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Under a table'}
          lead={'In the footer of the card that holds the table.'}
        >
          <Example of={underTable} align={'stretch'} />
          <Prose>
            <p>
              The pagination knows nothing of the table: the example slices its rows by the page and the size it
              holds. The tables of <InlineCode>@proedis/data-views</InlineCode> will hold that state themselves and
              draw this pagination under their rows.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The navigation', 'a nav landmark named by labels.navigation' ],
              [ 'The arrows', 'buttons named by their labels, the same names in their tooltips; disabled at the ends' ],
              [ 'The position', 'announced when it changes (aria-live polite), so a press is heard where it led' ],
              [ 'The size', 'a menu of radio items named by labels.pageSizeMenu, the size chosen checked' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={basic}
            rows={[
              { slot: 'pagination', part: 'The root, a nav', attributes: [ 'data-size', 'data-busy' ] },
              { slot: 'pagination-size', part: 'The button of the sizes', attributes: [ 'data-fill', 'data-size' ] },
              { slot: 'pagination-range', part: 'The position' },
              { slot: 'pagination-arrows', part: 'The four arrows' },
              { slot: 'pagination-first', part: 'The arrow to the first page', attributes: [ 'data-disabled' ] },
              { slot: 'pagination-previous', part: 'The arrow to the previous page', attributes: [ 'data-disabled' ] },
              { slot: 'pagination-next', part: 'The arrow to the next page', attributes: [ 'data-disabled' ] },
              { slot: 'pagination-last', part: 'The arrow to the last page', attributes: [ 'data-disabled' ] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'Pagination'} id={'api-pagination'}>
            <PropsTable props={paginationProps} rest={'The native props of a <nav> reach the root.'} />
          </SubSection>
          <SubSection title={'PaginationLabels'} id={'api-pagination-labels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/ui/data/pagination')({
  component: PaginationPage
});
