import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';
import actionsCellProps from 'virtual:ui-props/ui:StrictTableActionsCellProps';
import actionsHeaderProps from 'virtual:ui-props/ui:StrictTableActionsHeaderProps';
import cellProps from 'virtual:ui-props/ui:StrictTableCellProps';
import emptyProps from 'virtual:ui-props/ui:StrictTableEmptyProps';
import headerCellProps from 'virtual:ui-props/ui:StrictTableHeaderCellProps';
import rowProps from 'virtual:ui-props/ui:StrictTableRowProps';
import skeletonRowsProps from 'virtual:ui-props/ui:StrictTableSkeletonRowsProps';
import tableProps from 'virtual:ui-props/ui:StrictTableProps';
import themeDoc from 'virtual:ui-theme/data/table';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/table-parts/basic.tsx?example';
import grid from '@/examples/data/table-parts/grid.tsx?example';
import modifiers from '@/examples/data/table-parts/modifiers.tsx?example';
import responsive from '@/examples/data/table-parts/responsive.tsx?example';
import sorting from '@/examples/data/table-parts/sorting.tsx?example';
import states from '@/examples/data/table-parts/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/table-parts');

const LINK = 'font-medium text-primary hover:underline';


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
            The parts a table of the suite is drawn with: the header, the rows, the cells, the column of the actions,
            the rows of a first load and the row of an empty list. They hold no data and no engine: the rows, their
            order, their selection and their pages are the caller&apos;s. The table that sorts, filters, pages and
            chooses is <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link>, built on them in{' '}
            <InlineCode>@proedis/data-views</InlineCode>; a table of its own shape with the same behaviour takes its
            state from <Link to={'/data-views/use-data-table'} className={LINK}>useDataTable</Link> and is drawn with
            these parts.
          </React.Fragment>
        )}
        imports={tsx`
          import { Table, tableTrack } from '@proedis/ui/data/table';

          import type { TableBorders, TableDensity, TableRowTone, TableSortDirection } from '@proedis/ui/data/table';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'A compound: one import, and the parts reached through the dot.'}
        >
          <DocTable
            head={[ 'Part', 'Renders', 'What it is for' ]}
            rows={[
              [ <InlineCode key={'p'}>Table</InlineCode>, 'a scroller around the <table>', 'the name, the layout and every choice of the table, as data-*' ],
              [ <InlineCode key={'p'}>Table.Head</InlineCode>, '<thead>', 'the row of the headers' ],
              [ <InlineCode key={'p'}>Table.Body</InlineCode>, '<tbody>', 'the rows' ],
              [ <InlineCode key={'p'}>Table.Footer</InlineCode>, '<tfoot>', 'the totals, on the muted fill' ],
              [ <InlineCode key={'p'}>Table.Row</InlineCode>, '<tr>', 'a row, with its tone and its states' ],
              [ <InlineCode key={'p'}>Table.HeaderCell</InlineCode>, '<th>', 'the header of a column, a button when it sorts' ],
              [ <InlineCode key={'p'}>Table.Cell</InlineCode>, '<td>', 'a value, with its alignment, its ink and its pin' ],
              [ <InlineCode key={'p'}>Table.ActionsHeader</InlineCode>, '<th>', 'the header of the actions, named for assistive technology alone' ],
              [ <InlineCode key={'p'}>Table.ActionsCell</InlineCode>, '<td>', 'the actions of a row, never wider than they are' ],
              [ <InlineCode key={'p'}>Table.SkeletonRows</InlineCode>, 'rows of <tr>', 'the rows of a first load' ],
              [ <InlineCode key={'p'}>Table.Empty</InlineCode>, 'a <tr>', 'the one row of an empty list, across every column' ]
            ]}
          />
        </Section>

        <Section
          title={'The actions of a row'}
          lead={(
            <React.Fragment>
              The primary actions as <InlineCode>IconButton</InlineCode>s, the others in a <InlineCode>Menu</InlineCode>{' '}
              whose trigger is the last button: three things to press at most. The column is as wide as what it holds.
            </React.Fragment>
          )}
        >
          <Prose>
            <p>
              In a table with the browser&apos;s layout the column of the actions is one pixel wide, and the browser gives
              it its content: two buttons and a menu take what they take, on every row, and nothing more. In a grid
              the same width comes from <InlineCode>tableTrack.actions(count, size)</InlineCode>: the controls, their
              gaps and the room of the cell, from the tokens, so it follows a theme that changes the height of the
              controls.
            </p>
          </Prose>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Two icon buttons and a menu'}>
              The actions used on every row stay on the row, named by their tooltips; the rest wait in the menu.
            </Guidance>
            <Guidance kind={'dont'} title={'A row of four buttons'}>
              Past three things to press the row is a toolbar: the secondary actions go in the menu.
            </Guidance>
          </GuidanceGrid>
        </Section>

        <Section
          title={'Modifiers'}
          lead={'A row has a tone, can be chosen, highlighted, disabled; the table has a density, its lines and its stripes.'}
        >
          <Example of={modifiers} align={'stretch'} />
          <DocTable
            head={[ 'On', 'Prop', 'Reported as' ]}
            rows={[
              [ 'the table', <InlineCode key={'p'}>density</InlineCode>, <InlineCode key={'a'}>data-density</InlineCode> ],
              [ 'the table', <InlineCode key={'p'}>borders</InlineCode>, <InlineCode key={'a'}>data-borders</InlineCode> ],
              [ 'the table', <InlineCode key={'p'}>striped</InlineCode>, <InlineCode key={'a'}>data-striped</InlineCode> ],
              [ 'the table', <InlineCode key={'p'}>stickyHeader</InlineCode>, <InlineCode key={'a'}>data-sticky-header</InlineCode> ],
              [ 'a row', <InlineCode key={'p'}>tone</InlineCode>, <InlineCode key={'a'}>data-tone</InlineCode> ],
              [ 'a row', <InlineCode key={'p'}>selected</InlineCode>, <InlineCode key={'a'}>data-selected</InlineCode> ],
              [ 'a row', <InlineCode key={'p'}>highlighted</InlineCode>, <InlineCode key={'a'}>data-highlighted</InlineCode> ],
              [ 'a row', <InlineCode key={'p'}>disabled</InlineCode>, <InlineCode key={'a'}>data-disabled</InlineCode> ],
              [ 'a row', <InlineCode key={'p'}>interactive</InlineCode>, <InlineCode key={'a'}>data-interactive</InlineCode> ],
              [ 'a cell', <InlineCode key={'p'}>tone</InlineCode>, <InlineCode key={'a'}>data-tone</InlineCode> ],
              [ 'a cell', <InlineCode key={'p'}>align</InlineCode>, <InlineCode key={'a'}>data-align</InlineCode> ],
              [ 'a cell', <InlineCode key={'p'}>pinned</InlineCode>, <InlineCode key={'a'}>data-pinned</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              A row reads one fill, in this order: chosen, then highlighted, then its tone, then the stripes and the
              pointer. Every cell paints that fill, which is what keeps a pinned cell opaque over the ones scrolling under
              it.
            </p>
          </Prose>
        </Section>

        <Section
          title={'A grid of tracks'}
          lead={(
            <React.Fragment>
              Given <InlineCode>columns</InlineCode>, the table is drawn as a grid: every row lays its cells on the same
              template, which is what a virtualized body needs to place rows one by one.
            </React.Fragment>
          )}
        >
          <Example of={grid} align={'stretch'} />
          <Prose>
            <p>
              A track never depends on the content of a cell: <InlineCode>tableTrack.width</InlineCode> takes a step of
              the scale, <InlineCode>tableTrack.fill</InlineCode> the room left above a minimum,{' '}
              <InlineCode>tableTrack.actions</InlineCode> the controls of a row. A width from the content would differ
              from row to row, and the columns would stop lining up. <InlineCode>maxHeight</InlineCode> lets the rows
              scroll, and <InlineCode>stickyHeader</InlineCode> keeps the header above them; a pinned cell stays on its
              side while the table scrolls sideways.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Sorting'}
          lead={'The header shows the order and reports the press: the order itself is the caller\'s.'}
        >
          <Example of={sorting} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>sort</InlineCode> is <InlineCode>asc</InlineCode>, <InlineCode>desc</InlineCode> or{' '}
              <InlineCode>false</InlineCode> for a column that sorts but is not the one the rows follow. Given, the header
              is a button and the cell reports <InlineCode>aria-sort</InlineCode>; left out, the column does not sort.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Loading and empty'}
          lead={'The rows of a first load, and the one row of a list with nothing in it.'}
        >
          <Example of={states} align={'stretch'} />
          <Prose>
            <p>
              Both span every column: they read the count from <InlineCode>columnCount</InlineCode> on the table, or from{' '}
              <InlineCode>columns</InlineCode> in a grid. A refresh with rows on screen keeps them; the loading rows are
              for a table that has none yet.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Narrow screens'}
          lead={'A column a narrow screen can do without leaves first: every cell of it says so with hideBelow.'}
        >
          <Example of={responsive} resizable align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>hideBelow</InlineCode> works on the browser&apos;s layout. In a grid the track has to leave the
              template too: the tables of <InlineCode>@proedis/data-views</InlineCode> do both.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              It is a <InlineCode>&lt;table&gt;</InlineCode> in both layouts, so a screen reader reads the rows and the
              headers of their columns. <InlineCode>caption</InlineCode> is required and names it, visible only with{' '}
              <InlineCode>showCaption</InlineCode>. The header of the actions has a name and shows none. A chosen row
              reports <InlineCode>aria-selected</InlineCode>, a disabled one <InlineCode>aria-disabled</InlineCode>, a
              sortable header <InlineCode>aria-sort</InlineCode>; the rows of a first load are hidden from assistive
              technology, so mark the body <InlineCode>aria-busy</InlineCode> while it loads.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={modifiers}
            rows={[
              { slot: 'table', part: 'The root, the scroller', attributes: [ 'data-layout', 'data-density', 'data-borders', 'data-striped', 'data-sticky-header' ] },
              { slot: 'table-element', part: 'The <table>' },
              { slot: 'table-caption', part: 'The name of the table' },
              { slot: 'table-head', part: 'The <thead>' },
              { slot: 'table-body', part: 'The <tbody>' },
              { slot: 'table-footer', part: 'The <tfoot>' },
              { slot: 'table-row', part: 'A row', attributes: [ 'data-tone', 'data-selected', 'data-highlighted', 'data-disabled', 'data-interactive' ] },
              { slot: 'table-header-cell', part: 'The header of a column', attributes: [ 'data-align', 'data-pinned', 'data-sort' ] },
              { slot: 'table-cell', part: 'A value', attributes: [ 'data-align', 'data-pinned', 'data-tone' ] }
            ]}
          />
          <Prose>
            <p>
              Not in this example: <InlineCode>table-sort</InlineCode> and <InlineCode>table-sort-glyph</InlineCode> in a
              sortable header, <InlineCode>table-actions-header</InlineCode>, <InlineCode>table-actions-cell</InlineCode>{' '}
              and <InlineCode>table-actions</InlineCode> for the actions, <InlineCode>table-skeleton-row</InlineCode> and{' '}
              <InlineCode>table-empty</InlineCode> for the two states.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'Table'} id={'api-table'}>
            <PropsTable props={tableProps} rest={'The native props of a <div> reach the root, the scroller.'} />
          </SubSection>
          <SubSection title={'Table.Row'} id={'api-table-row'}>
            <PropsTable props={rowProps} rest={'The native props of a <tr> reach the row.'} />
          </SubSection>
          <SubSection title={'Table.HeaderCell'} id={'api-table-header-cell'}>
            <PropsTable props={headerCellProps} rest={'The native props of a <th> reach the cell.'} />
          </SubSection>
          <SubSection title={'Table.Cell'} id={'api-table-cell'}>
            <PropsTable props={cellProps} rest={'The native props of a <td> reach the cell.'} />
          </SubSection>
          <SubSection title={'Table.ActionsHeader'} id={'api-table-actions-header'}>
            <PropsTable props={actionsHeaderProps} rest={'The native props of a <th> reach the cell.'} />
          </SubSection>
          <SubSection title={'Table.ActionsCell'} id={'api-table-actions-cell'}>
            <PropsTable props={actionsCellProps} rest={'The native props of a <td> reach the cell.'} />
          </SubSection>
          <SubSection title={'Table.SkeletonRows'} id={'api-table-skeleton-rows'}>
            <PropsTable props={skeletonRowsProps} />
          </SubSection>
          <SubSection title={'Table.Empty'} id={'api-table-empty'}>
            <PropsTable props={emptyProps} rest={'The native props of a <tr> reach the row.'} />
          </SubSection>
          <SubSection title={'Table.Head, Table.Body, Table.Footer'} id={'api-table-sections'}>
            <Prose>
              <p>Their children and the native props of a <InlineCode>&lt;thead&gt;</InlineCode>, a{' '}
                <InlineCode>&lt;tbody&gt;</InlineCode> and a <InlineCode>&lt;tfoot&gt;</InlineCode>.</p>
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
