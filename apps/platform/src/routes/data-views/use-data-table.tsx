import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import modelProps from 'virtual:ui-props/DataTableModel';
import persistenceProps from 'virtual:ui-props/DataTablePersistence';
import stateProps from 'virtual:ui-props/DataTableState';
import engineProps from 'virtual:ui-props/UseDataTableOptions';

import { CodeBlock } from '@/docs/CodeBlock';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { DocTable, PropsTable } from '@/docs/Tables';
import FormatsShell from '@/examples/data/FormatsShell';
import engine from '@/examples/data-views/data-table/engine.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/use-data-table');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function UseDataTablePage(): React.ReactNode {
  return (
    <FormatsShell>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The engine a <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link> runs on, with nothing
            drawn: the state of the view, controlled or kept, the rows of the page, the order, the filters, the search
            and the selection. A page that needs the same behaviour in another shape draws it from the model, with
            the <Link to={'/ui/data/table-parts'} className={LINK}>parts of a table</Link> and the{' '}
            <Link to={'/ui/data/pagination'} className={LINK}>Pagination</Link> of Proedis UI.
          </React.Fragment>
        )}
        imports={tsx`
          import { useDataTable } from '@proedis/data-views/data-table';
          import type { DataTableModel, DataTablePersistence, DataTableState, UseDataTableOptions } from '@proedis/data-views/data-table';
        `}
      />

      <PageBody>
        <Example of={engine} align={'stretch'} previewClassName={'p-3 sm:p-5'} />

        <Section
          title={'The state'}
          lead={(
            <React.Fragment>
              Six slices: the order, the page, its size, the visible columns, the filters of the columns and the
              search. Each one is controlled when the page passes it in <InlineCode>state</InlineCode>, kept by the
              engine otherwise, starting from <InlineCode>defaultState</InlineCode>.
            </React.Fragment>
          )}
        >
          <Prose>
            <p>
              Every change of either kind comes out of <InlineCode>onStateChange(state, change)</InlineCode>, whole and
              in one call, and <InlineCode>change</InlineCode> says which slice moved, so a page that keeps only some
              of them in its address writes it once. What follows from the props is adjusted while rendering and
              reported after: a page past the last one after the rows dropped comes back with{' '}
              <InlineCode>&apos;rows&apos;</InlineCode>, a new <InlineCode>filterKey</InlineCode> brings page 1 with{' '}
              <InlineCode>&apos;filters&apos;</InlineCode>.
            </p>
            <p>
              <InlineCode>mode=&#123;&apos;client&apos;&#125;</InlineCode> filters, searches, sorts and pages{' '}
              <InlineCode>data</InlineCode> in memory, for a list under a hundred rows.{' '}
              <InlineCode>server</InlineCode>, the default, shows <InlineCode>data</InlineCode> as it comes and reports
              the state, for the request; <InlineCode>rowCount</InlineCode> is the total.
            </p>
          </Prose>
        </Section>

        <Section title={'The model'} lead={'What the hook returns, everything a table needs to draw and to act.'}>
          <DocTable
            head={[ 'Member', 'What it is' ]}
            rows={[
              [ <InlineCode key={'m'}>state</InlineCode>, 'The state in effect: what the page holds over what the engine keeps, the page brought back in range' ],
              [ <InlineCode key={'m'}>rows</InlineCode>, 'The rows of the page, each with its id, the original record and its index in the result' ],
              [ <InlineCode key={'m'}>visibleColumns</InlineCode>, 'The columns in view, in order' ],
              [ <InlineCode key={'m'}>rowCount</InlineCode>, 'The total of a server table, the filtered rows of a client one' ],
              [ <InlineCode key={'m'}>sorting</InlineCode>, 'direction(id), position(id), and toggle(id, multi) for the press on a header' ],
              [ <InlineCode key={'m'}>setPage, setPageSize</InlineCode>, 'The pages; a new size goes back to page 1' ],
              [ <InlineCode key={'m'}>setColumnVisible, resetColumns</InlineCode>, 'The columns; hiding a sorted column takes it out of the order' ],
              [ <InlineCode key={'m'}>setColumnFilter, setGlobalFilter, clearFilters</InlineCode>, 'The filters; each change brings page 1 and empties the selection' ],
              [ <InlineCode key={'m'}>selection</InlineCode>, 'The chosen rows, by id or every row but a few, with toggle, togglePage, selectAll, clear' ]
            ]}
          />
        </Section>

        <Section
          title={'Persistence'}
          lead={(
            <React.Fragment>
              <InlineCode>persistence</InlineCode> keeps the user&apos;s choices between visits.{' '}
              <InlineCode>load</InlineCode> is read once, when the table mounts, and wins over{' '}
              <InlineCode>defaultState</InlineCode>; <InlineCode>save</InlineCode> hears every change with what moved.
              The adapter decides which slices it keeps: the columns and the size of the page, usually, never the page
              itself.
            </React.Fragment>
          )}
        >
          <CodeBlock
            snippet={tsx`
              const persistence: DataTablePersistence = {
                load: () => readPreferences('rounds'),
                save: (state) => writePreferences('rounds', { columnVisibility: state.columnVisibility, pageSize: state.pageSize })
              };
            `}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'useDataTable'} id={'api-use-data-table'}>
            <PropsTable props={engineProps} />
          </SubSection>
          <SubSection title={'DataTableModel'} id={'api-data-table-model'}>
            <PropsTable props={modelProps} />
          </SubSection>
          <SubSection title={'DataTableState'} id={'api-data-table-state'}>
            <PropsTable props={stateProps} />
          </SubSection>
          <SubSection title={'DataTablePersistence'} id={'api-data-table-persistence'}>
            <PropsTable props={persistenceProps} />
          </SubSection>
        </Section>
      </PageBody>
    </FormatsShell>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/data-views/use-data-table')({
  component: UseDataTablePage
});
