import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import columnProps from 'virtual:ui-props/DataTableColumnBase';
import labelsProps from 'virtual:ui-props/DataTableLabels';
import stateProps from 'virtual:ui-props/DataTableState';
import dataTableProps from 'virtual:ui-props/StrictDataTableProps';
import optionsProps from 'virtual:ui-props/UseDataTableOptions';
import themeDoc from 'virtual:ui-theme/data-views/data-table';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data-views/data-table/basic.tsx?example';
import engine from '@/examples/data-views/data-table/engine.tsx?example';
import states from '@/examples/data-views/data-table/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/data-table');


/* --------
 * Page
 * -------- */

function DataTablePage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A table run by its engine: give it the columns and the rows, and it sorts them by the header pressed,
            cuts them into pages and lets a person choose the columns on screen. Drawn with the parts of{' '}
            <InlineCode>@proedis/ui/data/table</InlineCode>, <InlineCode>Pagination</InlineCode> and{' '}
            <InlineCode>ColumnsMenu</InlineCode>; run by <InlineCode>useDataTable</InlineCode>, on TanStack Table,
            which a page can use alone.
          </React.Fragment>
        )}
        imports={tsx`
          import { DataTable, useDataTable } from '@proedis/data-views/data-table';

          import type { DataTableColumn, DataTableLabels, DataTableState } from '@proedis/data-views/data-table';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Columns'}
          lead={'An array of definitions, with the names of the props of Table.Column, and what the engine needs on top.'}
        >
          <Prose>
            <p>
              The columns are data, not JSX, because the engine has to know the ones off screen too: the menu lists
              them, and the state remembers them. A column reads its rows through <InlineCode>value</InlineCode>, what
              it sorts by and what it shows as text, and draws them through <InlineCode>cell</InlineCode> when a
              value is more than that: a date in its format, an amount with its unit, or the content of an item,{' '}
              <InlineCode>{'{ leading, title, description }'}</InlineCode>, as a cell of the parts takes it. A column
              with a <InlineCode>cell</InlineCode> and no <InlineCode>value</InlineCode> does not sort, and the types
              say so.
            </p>
          </Prose>
          <DocTable
            head={[ 'Value', 'How it sorts' ]}
            rows={[
              [ 'A text', 'in the order of a person: the numbers inside it by size (RD-9 before RD-10), case and accents ignored' ],
              [ 'A number, a date', 'by size' ],
              [ 'A boolean', 'false before true' ],
              [ 'Empty: null, undefined, an empty text, an invalid date', 'last, whichever way the rows go' ]
            ]}
          />
          <Prose>
            <p>
              A press on a header sorts by its column, a second press the other way, a third gives the rows back in
              their order, and every press goes back to the first page. <InlineCode>sortDescFirst</InlineCode> starts
              a column from its highest value, for days and amounts. The measures, the alignment, the pins and the
              breakpoints are the ones of <InlineCode>Table.Column</InlineCode>, written on the definition.
            </p>
          </Prose>
        </Section>

        <Section
          title={'States'}
          lead={'The rows, a first load, a refresh, no rows, an error.'}
        >
          <Example of={states} align={'stretch'} />
          <DocTable
            head={[ 'State', 'How', 'What the table shows' ]}
            rows={[
              [ 'First load', 'rows left undefined', 'rows of bars, as many as a page up to eight; the body is busy' ],
              [ 'Refresh', 'busy', 'the rows on screen, the body busy and the pages still' ],
              [ 'No rows', 'an empty array', 'empty, across every column, and no pages' ],
              [ 'Error', 'error, with onRetry', 'the error in place of the rows, a button that asks again under it' ]
            ]}
          />
        </Section>

        <Section
          title={'The state'}
          lead={'One plain object: the order, the page and its size, the columns chosen.'}
        >
          <Prose>
            <p>
              The table keeps its own state, starting from <InlineCode>defaultState</InlineCode>, or follows the
              caller&apos;s through <InlineCode>state</InlineCode> and <InlineCode>onStateChange</InlineCode>, which
              receives every change with what changed (<InlineCode>sort</InlineCode>, <InlineCode>page</InlineCode>,{' '}
              <InlineCode>pageSize</InlineCode>, <InlineCode>columns</InlineCode>). The pages count from 1, as a
              person reads them. A new size keeps the first row on screen where it is. When the rows shrink under
              the page on screen, the page is brought back to the last one while rendering, and the caller gets it
              with the next change: the correction is worked out at every render, so a page left too far in an
              address never shows.
            </p>
            <p>
              <InlineCode>columns</InlineCode> names only the columns a person moved off their default, so a column
              added in a later release keeps its default in a state saved before it. A column with{' '}
              <InlineCode>hideable: false</InlineCode> is always on screen, whatever the state says.
            </p>
          </Prose>
          <PropsTable props={stateProps} />
        </Section>

        <Section
          title={'The engine alone'}
          lead={'useDataTable, for a table the page draws itself.'}
        >
          <Example of={engine} align={'stretch'} />
          <Prose>
            <p>
              The model is the package&apos;s own: the rows of the page, the columns on screen, the state, the
              handlers, and the props of <InlineCode>Pagination</InlineCode> and <InlineCode>ColumnsMenu</InlineCode>{' '}
              ready to spread. TanStack Table runs inside and is not part of it, so one of its majors is not one of
              this package.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The table', 'named by caption, with the roles of a table written out' ],
              [ 'A sortable header', 'a button, and aria-sort on the header' ],
              [ 'A first load and a refresh', 'aria-busy on the body' ],
              [ 'The pages and the columns', 'what Pagination and ColumnsMenu give, with the words of labels' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={states}
            rows={[
              { slot: 'data-table', part: 'The root', attributes: [ 'data-loading', 'data-error' ] },
              { slot: 'data-table-tools', part: 'The row over the table, with the menu of the columns' },
              { slot: 'data-table-error', part: 'The error and the button that asks again' }
            ]}
          />
          <Prose>
            <p>
              Inside, the parts keep their slots: <InlineCode>table</InlineCode> and its rows and cells,{' '}
              <InlineCode>pagination</InlineCode>, <InlineCode>columns-menu</InlineCode>. The look the table is given
              (<InlineCode>density</InlineCode>, <InlineCode>dividers</InlineCode>, <InlineCode>frame</InlineCode>…) is
              reported where it applies, on <InlineCode>table</InlineCode>, as <InlineCode>data-density</InlineCode>,{' '}
              <InlineCode>data-dividers</InlineCode> and the others of the parts.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'DataTable'} id={'api-data-table'}>
            <PropsTable props={dataTableProps} rest={'The native props of a <div> reach the root.'} />
          </SubSection>
          <SubSection title={'DataTableColumn'} id={'api-data-table-column'}>
            <PropsTable props={columnProps} />
            <Prose>
              <p>
                With <InlineCode>value</InlineCode>, <InlineCode>cell</InlineCode> and{' '}
                <InlineCode>sortable</InlineCode> (a column with a cell alone does not sort), and the measures of{' '}
                <InlineCode>Table.Column</InlineCode>: <InlineCode>width</InlineCode>, or{' '}
                <InlineCode>minWidth</InlineCode> and <InlineCode>maxWidth</InlineCode>, or{' '}
                <InlineCode>grow</InlineCode>.
              </p>
            </Prose>
          </SubSection>
          <SubSection title={'DataTableLabels'} id={'api-data-table-labels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
          <SubSection title={'useDataTable'} id={'api-use-data-table'}>
            <PropsTable props={optionsProps} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/data-views/data-table')({
  component: DataTablePage
});
