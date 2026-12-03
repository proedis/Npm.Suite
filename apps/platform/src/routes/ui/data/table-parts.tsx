import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import cellProps from 'virtual:ui-props/ui:StrictTableCellProps';
import columnProps from 'virtual:ui-props/ui:StrictTableColumnProps';
import headProps from 'virtual:ui-props/ui:StrictTableHeadProps';
import tableProps from 'virtual:ui-props/ui:StrictTableProps';
import themeDoc from 'virtual:ui-theme/data/table';

import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { css, tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/table-parts/basic.tsx?example';
import headless from '@/examples/data/table-parts/headless.tsx?example';
import positions from '@/examples/data/table-parts/positions.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/table-parts');


/* --------
 * Page
 * -------- */

function TablePartsPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The parts a table of the suite is drawn with. The headers declare the columns, once, and every cell
            belongs to the column at its position. They hold no data and no engine: the rows, their order, their
            selection and their pages are the caller&apos;s.
          </React.Fragment>
        )}
        imports={tsx`
          import { Table } from '@proedis/ui/data/table';
        `}
      />

      <PageBody>
        <Callout title={'Being rebuilt'}>
          These parts are rebuilt one piece at a time, and this page grows with them. Here today: the columns,
          their positions and the layout. Coming next: the widths and the alignment of the columns, the variables
          of the theme, the states of a row, sorting, the empty and loading rows, scrolling and pinned columns,
          narrow screens, the actions and the selection of a row, expandable rows.
        </Callout>

        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'A compound: one import, and the parts reached through the dot.'}
        >
          <DocTable
            head={[ 'Part', 'Renders', 'What it is for' ]}
            rows={[
              [ <InlineCode key={'p'}>Table</InlineCode>, 'a scroller around the <table>', 'the name of the table, and the registry of its columns' ],
              [ <InlineCode key={'p'}>Table.Head</InlineCode>, '<thead>', 'the row of the headers, where the columns are declared' ],
              [ <InlineCode key={'p'}>Table.Body</InlineCode>, '<tbody>', 'the rows' ],
              [ <InlineCode key={'p'}>Table.Row</InlineCode>, '<tr>', 'a row: it works out the position of each of its cells' ],
              [ <InlineCode key={'p'}>Table.Column</InlineCode>, '<th>', 'the header of a column, and the column itself' ],
              [ <InlineCode key={'p'}>Table.Cell</InlineCode>, '<td>', 'a value, in the column at its position' ]
            ]}
          />
        </Section>

        <Section
          title={'Columns'}
          lead={'A column is declared once, by its header. There is nothing to count and nothing to repeat on the cells.'}
        >
          <Prose>
            <p>
              A <InlineCode>Table.Column</InlineCode> registers its column with the table while it is mounted, at the
              position it has in the row of the headers. The table learns how many columns it has and lays them out;
              a cell learns which column it belongs to from its own position in its row. Its{' '}
              <InlineCode>name</InlineCode> identifies the column: every cell of it reports the name as{' '}
              <InlineCode>data-column</InlineCode>, so one selector reaches a whole column from a stylesheet.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              /* Every value of the column of the stops, the header included */
              [data-slot='table'] [data-column='stops'] { font-variant-numeric: tabular-nums; }
            `}
          />
        </Section>

        <Section
          title={'Positions'}
          lead={'The n-th cell of a row belongs to the n-th column, counted with the columns the cells before it cover.'}
        >
          <Example of={positions} align={'stretch'} />
          <Prose>
            <p>
              A cell with a <InlineCode>colSpan</InlineCode> covers that many columns from its own position, and
              belongs to the first of them; the cells after it move along. A child left empty takes no position,
              so a column shown under a condition is written with the same condition in the header and in the rows,
              and the columns after it close up in both. A span counts the columns on screen: the row of the total
              above covers three with the driver and two without.
            </p>
          </Prose>
          <Callout tone={'warning'} title={'What the row cannot see'}>
            The row counts its direct children. A Fragment counts as one, whatever it holds, and so does a component
            of yours that renders two cells: the cells after it land one column early. Give the cells their own
            place in the row, or keep such a component to one cell.
          </Callout>
        </Section>

        <Section
          title={'Without a visible header'}
          lead={'A table that shows no header still has one, hidden from the eye and read by a screen reader.'}
        >
          <Example of={headless} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>visuallyHidden</InlineCode> on <InlineCode>Table.Head</InlineCode> keeps the headers in the
              page for assistive technology, which announces every value with the name of its column, and for the
              table, which still takes its columns from them. A table of data without headers is a defect for a
              screen reader, not a lighter design.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Layout'}
          lead={'The browser lays out the table until the headers have registered, then a grid does.'}
        >
          <Prose>
            <p>
              Once the columns are known the root reports <InlineCode>data-layout=&quot;grid&quot;</InlineCode>: the{' '}
              <InlineCode>&lt;table&gt;</InlineCode> holds one track per column and is at least as wide as the
              scroller, and every section and row is a subgrid on those tracks, so the widest value of a column sizes
              it in every row. Before that, the elements are laid out as the browser&apos;s table,{' '}
              <InlineCode>data-layout=&quot;native&quot;</InlineCode>: the HTML of a page rendered on the server
              shows a correct table, and a page rendered on the client never paints that state, because the headers
              register before the first paint.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              It is a <InlineCode>&lt;table&gt;</InlineCode> in both layouts, and its roles are written out on every
              element, since a browser may drop the semantics of table elements drawn as a grid.{' '}
              <InlineCode>caption</InlineCode> is required and names the table, visible only with{' '}
              <InlineCode>showCaption</InlineCode>. A <InlineCode>role</InlineCode> of <InlineCode>grid</InlineCode>{' '}
              or <InlineCode>treegrid</InlineCode> given through <InlineCode>tableProps</InlineCode> turns the cells
              into <InlineCode>gridcell</InlineCode>: the keyboard model that role promises is the caller&apos;s.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={basic}
            rows={[
              { slot: 'table', part: 'The root, the scroller', attributes: [ 'data-layout', 'data-show-caption' ] },
              { slot: 'table-element', part: 'The <table>' },
              { slot: 'table-caption', part: 'The name of the table' },
              { slot: 'table-head', part: 'The <thead>', attributes: [ 'data-visually-hidden' ] },
              { slot: 'table-body', part: 'The <tbody>' },
              { slot: 'table-row', part: 'A row' },
              { slot: 'table-column', part: 'The header of a column', attributes: [ 'data-column' ] },
              { slot: 'table-cell', part: 'A value', attributes: [ 'data-column' ] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'Table'} id={'api-table'}>
            <PropsTable props={tableProps} rest={'The native props of a <div> reach the root, the scroller.'} />
          </SubSection>
          <SubSection title={'Table.Head'} id={'api-table-head'}>
            <PropsTable props={headProps} rest={'The native props of a <thead> reach the section.'} />
          </SubSection>
          <SubSection title={'Table.Column'} id={'api-table-column'}>
            <PropsTable
              props={columnProps}
              rest={'The native props of a <th> reach the header, but colSpan and scope: a header declares one column.'}
            />
          </SubSection>
          <SubSection title={'Table.Cell'} id={'api-table-cell'}>
            <PropsTable props={cellProps} rest={'The native props of a <td> reach the cell.'} />
          </SubSection>
          <SubSection title={'Table.Body, Table.Row'} id={'api-table-body-row'}>
            <Prose>
              <p>Their children and the native props of a <InlineCode>&lt;tbody&gt;</InlineCode> and a{' '}
                <InlineCode>&lt;tr&gt;</InlineCode>.</p>
            </Prose>
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/ui/data/table-parts')({
  component: TablePartsPage
});
