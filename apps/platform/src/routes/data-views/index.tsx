import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import { Stack } from '@proedis/ui/layout';

import { CatalogCard } from '@/docs/CatalogCard';
import { CodeBlock } from '@/docs/CodeBlock';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { DocTable } from '@/docs/Tables';
import { bash, css } from '@/docs/snippet';
import { DATA_VIEWS_NAV, pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function DataViewsOverviewPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            <InlineCode>@proedis/data-views</InlineCode> holds the views of data of the Proedis interface: the table of
            every list, the engine it runs on, the filters above it, the choice of records from a list. Everything here
            is built on <Link to={'/ui'} className={LINK}>Proedis UI</Link>: the parts a table is drawn with, its pages,
            its selection bar and its columns menu are components of ui, documented there and linked from here.
          </React.Fragment>
        )}
      />

      <PageBody>
        <Section title={'Which one'} lead={'Start from what the page needs.'}>
          <DocTable
            head={[ 'The page needs', 'Use', 'Package' ]}
            rows={[
              [
                'A list of records with columns, order, filters, pages, selection and actions',
                <Link key={'u'} to={'/data-views/data-table'} className={LINK}>DataTable</Link>,
                <span key={'p'} className={'whitespace-nowrap'}>data-views</span>
              ],
              [
                'The same behaviour drawn another way: a table of its own shape, a list of cards',
                <React.Fragment key={'u'}>
                  <Link to={'/data-views/use-data-table'} className={LINK}>useDataTable</Link>, with the parts below
                </React.Fragment>,
                <span key={'p'} className={'whitespace-nowrap'}>data-views</span>
              ],
              [
                'A table with no state: a few fixed rows, a summary, totals',
                <Link key={'u'} to={'/ui/data/table-parts'} className={LINK}>Table parts</Link>,
                <span key={'p'} className={'whitespace-nowrap'}>ui</span>
              ],
              [
                'A short list of records in a card, every row on screen',
                <Link key={'u'} to={'/ui/patterns/list'} className={LINK}>A list of records</Link>,
                <span key={'p'} className={'whitespace-nowrap'}>ui</span>
              ],
              [
                'The filters of a list, with "More filters" for those that do not fit',
                <Link key={'u'} to={'/data-views/filters-bar'} className={LINK}>FiltersBar</Link>,
                <span key={'p'} className={'whitespace-nowrap'}>data-views</span>
              ],
              [
                'Choosing one record or several from a long list, in a dialog',
                <Link key={'u'} to={'/data-views/modal-selector'} className={LINK}>ModalSelector</Link>,
                <span key={'p'} className={'whitespace-nowrap'}>data-views</span>
              ]
            ]}
          />
        </Section>

        <Section
          title={'How the pieces fit'}
          lead={'What each component of this package is made of, and where each piece is documented.'}
        >
          <DocTable
            head={[ 'Component', 'Made of' ]}
            rows={[
              [
                <Link key={'c'} to={'/data-views/data-table'} className={LINK}>DataTable</Link>,
                <React.Fragment key={'m'}>
                  <Link to={'/data-views/use-data-table'} className={LINK}>useDataTable</Link> for the state and the
                  rows; <Link to={'/ui/data/table-parts'} className={LINK}>Table parts</Link> for the grid;{' '}
                  <Link to={'/ui/data/pagination'} className={LINK}>Pagination</Link>,{' '}
                  <Link to={'/ui/data/selection-bar'} className={LINK}>SelectionBar</Link> and{' '}
                  <Link to={'/ui/data/columns-menu'} className={LINK}>ColumnsMenu</Link> around it; the controls of
                  ui in its row of filters
                </React.Fragment>
              ],
              [
                <Link key={'c'} to={'/data-views/use-data-table'} className={LINK}>useDataTable</Link>,
                'TanStack Table 9 for order, pages and visible columns; the filters, the search and the selection of the package, kept outside it'
              ],
              [
                <Link key={'c'} to={'/data-views/modal-selector'} className={LINK}>ModalSelector</Link>,
                <React.Fragment key={'m'}>
                  A Dialog of ui, the <Link to={'/ui/data/table-parts'} className={LINK}>Table parts</Link> and the
                  cells of the kinds of DataTable, the FiltersBar on top
                </React.Fragment>
              ],
              [
                <Link key={'c'} to={'/data-views/filters-bar'} className={LINK}>FiltersBar</Link>,
                'The buttons, popovers and lists of ui, and the calendar of @proedis/dates for a period'
              ]
            ]}
          />
          <Prose>
            <p>
              A DataTable and a ModalSelector read their dates, numbers and enum labels from one{' '}
              <InlineCode>DataTableFormatsProvider</InlineCode>, mounted once by the application. None of them owns its
              data or its address: the page holds the state, the components report what changed through{' '}
              <InlineCode>onStateChange</InlineCode> and their other handlers, and every visible string comes in through{' '}
              <InlineCode>labels</InlineCode>.
            </p>
          </Prose>
        </Section>

        <Section
          title={'What comes next'}
          lead={'The package is 0.x while these arrive, in this order. None of them exists yet.'}
        >
          <DocTable
            head={[ 'Next', 'What it adds' ]}
            rows={[
              [ 'Layout', 'Column priorities on narrow screens and a virtualized body for long client lists' ],
              [ 'Columns', 'Order, width and pinning chosen by the user, kept by the persistence of the table' ],
              [ 'Groups', 'Rows grouped by a column, with subtotals and a total' ],
              [ 'Cards', 'The same rows as cards, where a table does not fit' ],
              [ 'Tables fed by a query', 'QueryTable and PaginatedTable on the hooks of @proedis/react-query, the filters of the page rethought' ],
              [ 'Infinite and lists', 'InfiniteTable, and the lists fed by a query' ]
            ]}
          />
        </Section>

        <Section title={'Install'}>
          <SubSection
            title={'The package and its peers'}
            lead={'None of them is optional: the table runs on TanStack Table, the date filters on the calendar of @proedis/dates.'}
          >
            <CodeBlock snippet={bash`yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react @tanstack/react-table dayjs`} />
          </SubSection>
          <SubSection
            title={'The stylesheets'}
            lead={'In this order: ui declares the tokens, dates and data views register their classes.'}
          >
            <CodeBlock
              title={'app.css'}
              snippet={css`
                @import 'tailwindcss';
                @import '@proedis/ui';
                @import '@proedis/dates';
                @import '@proedis/data-views';
              `}
            />
          </SubSection>
        </Section>

        <Section title={'Components'} lead={'One subpath each, under @proedis/data-views.'}>
          {DATA_VIEWS_NAV.slice(1).map((group) => (
            <SubSection key={group.title} title={group.title} lead={group.description}>
              <Stack columns={{ base: 1, sm: 2, lg: 3 }} gap={3}>
                {group.items.map((item) => <CatalogCard key={item.to} item={item} />)}
              </Stack>
            </SubSection>
          ))}
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/data-views/')({
  component: DataViewsOverviewPage
});
