import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import { Stack } from '@proedis/ui/layout';

import { CatalogCard } from '@/docs/CatalogCard';
import { CodeBlock } from '@/docs/CodeBlock';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { bash, css } from '@/docs/snippet';
import { DATES_NAV, pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function DatesOverviewPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            <InlineCode>@proedis/dates</InlineCode> holds the date and time controls of the Proedis interface: a day, a
            period, an instant, a time of day, a slot of a day, a duration, and two calendars, a year of days and the
            periods of many resources. The controls are controls of{' '}
            <Link to={'/ui'} className={LINK}>Proedis UI</Link>, built on it: the same frame, the same three sizes, the
            same <InlineCode>Field</InlineCode> around them, and a form binds them like any other control.
          </React.Fragment>
        )}
      />

      <PageBody>
        <Section title={'Install'}>
          <SubSection
            title={'The package and its peers'}
            lead={'None of them is optional here: every control opens a popover of Base UI, and dates are read and written with dayjs.'}
          >
            <CodeBlock snippet={bash`yarn add @proedis/dates @proedis/ui @base-ui/react dayjs`} />
          </SubSection>
          <SubSection
            title={'The stylesheet'}
            lead={'After the one of Proedis UI, which declares every token the controls paint with.'}
          >
            <CodeBlock
              title={'app.css'}
              snippet={css`
                @import 'tailwindcss';
                @import '@proedis/ui';
                @import '@proedis/dates';
              `}
            />
          </SubSection>
          <Prose>
            <p>
              Without the last line the controls render with no style of their own: their classes are generated only
              when Tailwind scans the package, and the import is what tells it to.
            </p>
          </Prose>
        </Section>

        <Section
          title={'What they share'}
          lead={'Values are plain data, typed text is checked as it is typed, and no text ships inside.'}
        >
          <Prose>
            <p>
              A date is <InlineCode>&quot;2026-11-16&quot;</InlineCode>, never a <InlineCode>Date</InlineCode>; an instant
              is the UTC ISO string an API sends; a time of day is <InlineCode>&quot;08:30&quot;</InlineCode>; a duration
              is a number of seconds. Every visible string comes in through <InlineCode>labels</InlineCode>, in the
              language of the page.
            </p>
          </Prose>
        </Section>

        <Section title={'Controls'} lead={'One subpath each, under @proedis/dates.'}>
          {DATES_NAV.slice(1).map((group) => (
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

export const Route = createFileRoute('/dates/')({
  component: DatesOverviewPage
});
