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
            <InlineCode>@proedis/data-views</InlineCode> holds the views of data of the Proedis interface, built on{' '}
            <Link to={'/ui'} className={LINK}>Proedis UI</Link>: a table run by its engine, the same engine drawn as a list,
            the filters of a list, and the tables and lists fed by a query, a page at a time or more as they scroll.
          </React.Fragment>
        )}
      />

      <PageBody>
        <Section title={'Install'}>
          <SubSection
            title={'The package and its peers'}
            lead={'The filters open popovers of Base UI, a period is picked on the calendar of @proedis/dates, and the table runs on TanStack Table.'}
          >
            <CodeBlock snippet={bash`yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react @tanstack/react-table dayjs`} />
          </SubSection>
          <SubSection
            title={'The optional peers'}
            lead={'Only @proedis/data-views/client imports them: the tables and lists on an Orbit endpoint through @proedis/react-query.'}
          >
            <CodeBlock snippet={bash`yarn add @proedis/react-query @tanstack/react-query`} />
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
          <Prose>
            <p>
              Without the last line the components render with no style of their own: their classes are generated
              only when Tailwind scans the package, and the import is what tells it to.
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
