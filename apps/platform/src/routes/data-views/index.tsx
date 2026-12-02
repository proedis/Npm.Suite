import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import { Stack } from '@proedis/ui/layout';

import { CatalogCard } from '@/docs/CatalogCard';
import { CodeBlock } from '@/docs/CodeBlock';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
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
            every list, the row of filters above it, the choice of records from a list. They are drawn with the{' '}
            <Link to={'/ui/data/table-parts'} className={LINK}>parts of a table</Link> and the components of Proedis UI,
            and the tables fed by a query, paginated and infinite are coming next to them.
          </React.Fragment>
        )}
      />

      <PageBody>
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

        <Section
          title={'What they share'}
          lead={'They own no data and no address: the page holds the state and the views report what changed.'}
        >
          <Prose>
            <p>
              A table reports its order, its page, its columns and its selection through one{' '}
              <InlineCode>onStateChange</InlineCode>; the filters report each value; the selector its choice. The page
              decides what goes into its address and what it asks the server. Every visible string comes in through{' '}
              <InlineCode>labels</InlineCode>.
            </p>
          </Prose>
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
