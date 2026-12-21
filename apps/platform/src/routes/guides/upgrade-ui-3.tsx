import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import { CodeBlock } from '@/docs/CodeBlock';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { bash, css } from '@/docs/snippet';
import { DocTable } from '@/docs/Tables';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/guides/upgrade-ui-3');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function UpgradeUi3Page(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The release of December 2026 moves code between packages: the queries leave{' '}
            <InlineCode>@proedis/react-client</InlineCode> for <InlineCode>@proedis/react-query</InlineCode>, the dates
            and the views of data leave <InlineCode>@proedis/ui</InlineCode> for two packages of their own. This page
            puts the moves in the order an application makes them; the table of each package is in its README, under
            &ldquo;Migrating to&rdquo;.
          </React.Fragment>
        )}
      />

      <PageBody>
        <Section title={'What moves'}>
          <DocTable
            head={[ 'Package', 'From', 'To', 'Why it moves' ]}
            rows={[
              [ <InlineCode key={'p'}>@proedis/react-client</InlineCode>, '4.x', '5.0', 'the query hooks leave it' ],
              [ <InlineCode key={'p'}>@proedis/react-query</InlineCode>, '1.x', '2.0', 'the query hooks arrive; the boundary takes the query' ],
              [ <InlineCode key={'p'}>@proedis/cli</InlineCode>, '2.x', '3.0', 'the generated hooks import from react-query' ],
              [ <InlineCode key={'p'}>@proedis/ui</InlineCode>, '2.x', '3.0', 'the dates and the views of data leave it; plain is subtle' ],
              [ <InlineCode key={'p'}>@proedis/dates</InlineCode>, '', '0.1', 'new: the date and time controls of ui' ],
              [ <InlineCode key={'p'}>@proedis/data-views</InlineCode>, '', '0.1', 'new: the filters of ui, the tables rebuilt, the lists' ]
            ]}
          />
          <Prose>
            <p>
              The other packages of the suite are released with them, by the cascade of their dependencies, with no
              change an application has to make.
            </p>
          </Prose>
        </Section>

        <Section title={'1. The queries'} lead={'react-client 5.0 and react-query 2.0, together, then the hooks generated again.'}>
          <CodeBlock snippet={bash`yarn add @proedis/react-client@^5 @proedis/react-query@^2 @proedis/cli@^3`} />
          <DocTable
            head={[ 'Was, in @proedis/react-client', 'Is now, in @proedis/react-query' ]}
            rows={[
              [ 'useClientQuery, useClientMutation', 'same names' ],
              [ 'usePaginatedClientQuery, PaginatedRequest, PaginatedResponse, PaginatedResponseMetadata', 'same names' ],
              [ 'ClientWithQueryProvider, ClientWithQueryProviderProps', 'same names' ],
              [ 'useQueryClientOptions, createQueryClientDefaultOptions, defaultStructuralSharing', 'same names' ],
              [ 'querySuspenseComponent(C, (props) => getXQueryArgs(props.id))', 'querySuspenseComponent(C, (props) => useGetX(props.id))' ]
            ]}
          />
          <Prose>
            <p>
              Then <InlineCode>proedis scaffold hooks</InlineCode> again: the folder is rebuilt with imports from{' '}
              <InlineCode>@proedis/react-query</InlineCode>, and <InlineCode>--check</InlineCode> before it says which
              files would change. The peers <InlineCode>@tanstack/react-query</InlineCode> and{' '}
              <InlineCode>class-transformer</InlineCode> are asked for by react-query now, not by react-client.
            </p>
          </Prose>
        </Section>

        <Section title={'2. The interface'} lead={'ui 3.0, and the two packages that left it.'}>
          <CodeBlock snippet={bash`yarn add @proedis/ui@^3 @proedis/dates @proedis/data-views dayjs @tanstack/react-table`} />
          <CodeBlock
            title={'app.css'}
            snippet={css`
              @import 'tailwindcss';
              @import '@proedis/ui';
              @import '@proedis/dates';
              @import '@proedis/data-views';
            `}
          />
          <Prose>
            <p>
              ⚠️ The order of the stylesheets is the order of the packages: ui declares the tokens, the other two only
              register their classes. Without the line of a package its components render with no style of their own,
              and nothing reports it.
            </p>
          </Prose>
          <DocTable
            head={[ 'Was, in @proedis/ui 2.x', 'Is now' ]}
            rows={[
              [ 'forms/date-picker, range-date-picker, date-time-picker, date-time-range-picker, time-input, time-range-picker, duration-input', 'the same name under @proedis/dates/<name>' ],
              [ 'data/filters-bar', '@proedis/data-views/filters-bar, unchanged but for the import' ],
              [ 'data/table, the table with its engine', 'DataTable of @proedis/data-views/data-table: the columns are data, the state one object' ],
              [ 'data/modal-selector', 'ModalSelector of @proedis/data-views/modal-selector: the value is the rows, single or multiple, on DataTable' ],
              [ 'fill="plain", data-fill="plain"', 'fill="subtle", data-fill="subtle"' ],
              [ 'dayjs, @tanstack/react-table as optional peers of ui', 'peers of dates and data-views' ]
            ]}
          />
        </Section>

        <Section title={'3. The tables'} lead={'A table of 2.x is a DataTable, or a view of a query.'}>
          <Prose>
            <p>
              The table of 2.x took its columns and its engine in one component. In 3.0 the parts of a table stay in
              ui (<InlineCode>@proedis/ui/data/table</InlineCode>, no data, no engine) and the engine is{' '}
              <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link>: columns as definitions with the names
              of <InlineCode>Table.Column</InlineCode>, one plain state (order, page, size, columns, choice, search,
              filters), every word through <InlineCode>labels</InlineCode>. A table whose rows come from an Orbit endpoint
              is a <Link to={'/data-views/query'} className={LINK}>PaginatedTable or an InfiniteTable</Link>, and a list of
              the same records a <Link to={'/data-views/data-list'} className={LINK}>DataList</Link>.
            </p>
          </Prose>
        </Section>

        <Section title={'For a coding agent'}>
          <Prose>
            <p>
              The MCP server of the suite answers with the pages of the versions a project installs, these guides
              included, and tells when they differ: <Link to={'/ui/ai'} className={LINK}>AI and agents</Link>.
            </p>
          </Prose>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/guides/upgrade-ui-3')({
  component: UpgradeUi3Page
});
