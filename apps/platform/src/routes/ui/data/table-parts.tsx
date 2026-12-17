import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import bodyProps from 'virtual:ui-props/ui:StrictTableBodyProps';
import actionIconButtonProps from 'virtual:ui-props/ui:StrictIconButtonProps';
import cellProps from 'virtual:ui-props/ui:StrictTableCellProps';
import columnProps from 'virtual:ui-props/ui:StrictTableColumnProps';
import emptyProps from 'virtual:ui-props/ui:StrictTableEmptyProps';
import headProps from 'virtual:ui-props/ui:StrictTableHeadProps';
import rowDetailProps from 'virtual:ui-props/ui:StrictTableRowDetailProps';
import rowProps from 'virtual:ui-props/ui:StrictTableRowProps';
import rowTriggerProps from 'virtual:ui-props/ui:StrictTableRowTriggerProps';
import skeletonRowsProps from 'virtual:ui-props/ui:StrictTableSkeletonRowsProps';
import spacerProps from 'virtual:ui-props/ui:StrictTableSpacerProps';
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
import actions from '@/examples/data/table-parts/actions.tsx?example';
import basic from '@/examples/data/table-parts/basic.tsx?example';
import cells from '@/examples/data/table-parts/cells.tsx?example';
import detail from '@/examples/data/table-parts/detail.tsx?example';
import hierarchy from '@/examples/data/table-parts/hierarchy.tsx?example';
import links from '@/examples/data/table-parts/links.tsx?example';
import loading from '@/examples/data/table-parts/loading.tsx?example';
import look from '@/examples/data/table-parts/look.tsx?example';
import narrow from '@/examples/data/table-parts/narrow.tsx?example';
import nested from '@/examples/data/table-parts/nested.tsx?example';
import overflow from '@/examples/data/table-parts/overflow.tsx?example';
import positions from '@/examples/data/table-parts/positions.tsx?example';
import scrolling from '@/examples/data/table-parts/scrolling.tsx?example';
import resizing from '@/examples/data/table-parts/resizing.tsx?example';
import sorting from '@/examples/data/table-parts/sorting.tsx?example';
import states from '@/examples/data/table-parts/states.tsx?example';
import widths from '@/examples/data/table-parts/widths.tsx?example';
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
              [ <InlineCode key={'p'}>Table.Footer</InlineCode>, '<tfoot>', 'the totals, written as the headers and on their tint' ],
              [ <InlineCode key={'p'}>Table.Row</InlineCode>, '<tr>', 'a row, with its tone and its states: it works out the position of each of its cells' ],
              [ <InlineCode key={'p'}>Table.Column</InlineCode>, '<th>', 'the header of a column, and the column itself' ],
              [ <InlineCode key={'p'}>Table.Cell</InlineCode>, '<td>', 'a value, in the column at its position' ],
              [ <InlineCode key={'p'}>Table.RowTrigger</InlineCode>, '<button> or <a>', 'the control that opens a row, pressed by a press anywhere on it' ],
              [ <InlineCode key={'p'}>Table.RowDetail</InlineCode>, 'a <tr>', 'the detail a row opens, one cell across every column' ],
              [ <InlineCode key={'p'}>Table.ActionIconButton</InlineCode>, '<button>', 'an action of a row: an IconButton, ghost unless it says another' ],
              [ <InlineCode key={'p'}>Table.SkeletonRows</InlineCode>, 'rows of <tr>', 'the rows of a first load, a bar in every column' ],
              [ <InlineCode key={'p'}>Table.Spacer</InlineCode>, '<tr>', 'the room of the rows a virtualized body does not draw, hidden from assistive technology' ],
              [ <InlineCode key={'p'}>Table.Empty</InlineCode>, 'a <tr>', 'the one row of an empty list, across every column' ]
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

              /* The width of the column of the notes, whatever the markup declares */
              [data-slot='table'] { --table-column-notes-width: 24rem; }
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
            The row counts its children, and opens a Fragment: the cells inside it take a position each. It cannot
            look inside a component of yours: one that renders two cells counts as one, and its second cell and every
            cell after it land one column early. Render the cells in the row, or name the column of its cells and of
            the cells after it with <InlineCode>column</InlineCode>. In development a row that covers more or fewer
            columns than the table, or two cells on one column, is reported in the console.
          </Callout>
          <CodeBlock
            title={'Stops.tsx'}
            snippet={tsx`
              /** Two cells from one component: the row sees one child, so the cells say their columns */
              function AddressCells(props: { address: Address }) {
                return (
                  <React.Fragment>
                    <Table.Cell column={'street'}>{props.address.street}</Table.Cell>
                    <Table.Cell column={'city'}>{props.address.city}</Table.Cell>
                  </React.Fragment>
                );
              }

              <Table.Row>
                <Table.Cell>{stop.code}</Table.Cell>
                <AddressCells address={stop.address} />
                <Table.Cell column={'bins'}>{stop.bins}</Table.Cell>
              </Table.Row>
            `}
          />
        </Section>

        <Section
          title={'Widths'}
          lead={'A column is fixed, as wide as its content, capped, or given a share of the room left: one way at a time.'}
        >
          <Example of={widths} resizable align={'stretch'} />
          <DocTable
            head={[ 'Declared', 'The column', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'d'}>width={'{96}'}</InlineCode>, 'is 96 pixels wide; a longer value ends in an ellipsis', <InlineCode key={'a'}>data-sizing=&quot;fixed&quot;</InlineCode> ],
              [ 'nothing', 'is as wide as its widest value, and never cuts one', <InlineCode key={'a'}>data-sizing=&quot;content&quot;</InlineCode> ],
              [ <InlineCode key={'d'}>minWidth={'{80}'}</InlineCode>, 'is as wide as its widest value, 80 pixels at least', <InlineCode key={'a'}>data-sizing=&quot;content&quot;</InlineCode> ],
              [ <InlineCode key={'d'}>maxWidth={'{120}'}</InlineCode>, 'follows its content up to 120 pixels, then ends in an ellipsis', <InlineCode key={'a'}>data-sizing=&quot;capped&quot;</InlineCode> ],
              [ <InlineCode key={'d'}>grow</InlineCode>, 'takes what the others leave, never less than its header', <InlineCode key={'a'}>data-sizing=&quot;grow&quot;</InlineCode> ],
              [ <InlineCode key={'d'}>grow={'{2}'} minWidth={'{160}'}</InlineCode>, 'takes two shares of it, never less than 160 pixels', <InlineCode key={'a'}>data-sizing=&quot;grow&quot;</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              A number is a number of pixels, as in a <InlineCode>style</InlineCode> of React; a string is a length,{' '}
              <InlineCode>&apos;8rem&apos;</InlineCode>, <InlineCode>&apos;12ch&apos;</InlineCode>, a{' '}
              <InlineCode>calc()</InlineCode> or a <InlineCode>var()</InlineCode>, which is how a width follows the
              scale of the theme. There is no percentage: the table is as wide as its columns ask, so a share of it
              has nothing to be a share of, and the weights of <InlineCode>grow</InlineCode> do that job. A fixed
              column takes no limit, and a column that grows takes no <InlineCode>maxWidth</InlineCode>, since a grid
              cannot cap a share of the room: the type refuses both.
            </p>
            <p>
              When the scroller is narrow the columns that grow give way first, down to their floor; the others keep
              their width, and then the table scrolls. A long value in a column that grows never widens the table: it
              takes the room it is given and ends in an ellipsis.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Alignment and overflow'}
          lead={'Both are said once, on the column: its cells and its header follow.'}
        >
          <Example of={overflow} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>align</InlineCode> puts the values at the <InlineCode>start</InlineCode>, the{' '}
              <InlineCode>center</InlineCode> or the <InlineCode>end</InlineCode> of their cells; a number reads at
              the end, so its digits line up. <InlineCode>overflow</InlineCode> says what a value wider than its column
              does: <InlineCode>truncate</InlineCode>, the default, ends it in an ellipsis,{' '}
              <InlineCode>wrap</InlineCode> takes it to a new line and makes its row taller, the other cells of the row
              with it. It applies to a column whose width is not its content&apos;s: a column sized by its content has
              nothing to cut.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Inside a cell'}
          lead={'A cell is its value, or a title with what stands around it: an eyebrow, a description, a leading and a trailing element.'}
        >
          <Example of={cells} align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'What it draws' ]}
            rows={[
              [ <InlineCode key={'p'}>leading</InlineCode>, 'before the text: an Avatar, an icon, a badge' ],
              [ <InlineCode key={'p'}>eyebrow</InlineCode>, 'the small line above the title: an accent, smaller and lighter than the description' ],
              [ <InlineCode key={'p'}>title</InlineCode>, 'the value, in the ink of the table and medium; required for the others' ],
              [ <InlineCode key={'p'}>description</InlineCode>, 'the line under the title, smaller and quieter' ],
              [ <InlineCode key={'p'}>trailing</InlineCode>, 'after the text: a unit, a count, a mark' ]
            ]}
          />
          <Prose>
            <p>
              Given a <InlineCode>title</InlineCode>, the cell draws an <InlineCode>Item</InlineCode>, so a row of a
              table and a row of a list read the same: the eyebrow, the title and the description of a{' '}
              <InlineCode>Heading</InlineCode> of size <InlineCode>sm</InlineCode>, with a title of the weight of
              the table and an eyebrow without capitals, an accent rather than a heading, between the leading and
              the trailing element. A cell is its children or its props, never
              both, and the type refuses a cell given both. Each line ends in an ellipsis when the column is narrower
              than it, or wraps in a column that wraps; the alignment of the column moves the text, and the leading
              element stays at its start. A cell on two lines makes its row taller, and the other cells of the row
              centre on it.
            </p>
            <p>
              <InlineCode>title</InlineCode> is the title of the cell, not the native tooltip of a{' '}
              <InlineCode>&lt;td&gt;</InlineCode>: a cell that wants one sets it on an element inside its value.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-cell-title-weight: 600;   /* medium undeclared */
              }
            `}
          />
        </Section>

        <Section
          title={'Density and lines'}
          lead={'How tall the rows are, the lines inside the table, the lines around it.'}
        >
          <Example of={look} align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'Values', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'p'}>density</InlineCode>, 'compact, regular (default), comfortable: rows of 32, 40 and 48px, with 12, 16 and 20px at the sides', <InlineCode key={'a'}>data-density</InlineCode> ],
              [ <InlineCode key={'p'}>dividers</InlineCode>, 'all (default), rows, columns, none: the lines inside', <InlineCode key={'a'}>data-dividers</InlineCode> ],
              [ <InlineCode key={'p'}>frame</InlineCode>, 'none (default), horizontal, all: the lines around, the corner with all', <InlineCode key={'a'}>data-frame</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              The line under the headers is drawn whatever the dividers: it is where the names end and the values
              begin. The last row draws no line under it, since the frame or the card around the table closes it.
            </p>
          </Prose>
        </Section>

        <Section
          title={'States of a row'}
          lead={'A row has a tone, can be chosen, highlighted or disabled; the table can stripe its rows. One fill per row.'}
        >
          <Example of={states} align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'On', 'The row', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'p'}>tone</InlineCode>, 'a row', 'takes the soft colour of the tone, the one every soft fill of the package reads: success, warning, destructive, info, muted, secondary, or default, none', <InlineCode key={'a'}>data-tone</InlineCode> ],
              [ <InlineCode key={'p'}>selected</InlineCode>, 'a row', 'is chosen: the primary tone, the soft primary every component reads', <InlineCode key={'a'}>data-selected</InlineCode> ],
              [ <InlineCode key={'p'}>highlighted</InlineCode>, 'a row', 'asks for the eye: half the selection, and a mark at its start that takes no width', <InlineCode key={'a'}>data-highlighted</InlineCode> ],
              [ <InlineCode key={'p'}>disabled</InlineCode>, 'a row', 'is there and cannot be acted on: the muted tone, with the quiet ink', <InlineCode key={'a'}>data-disabled</InlineCode> ],
              [ <InlineCode key={'p'}>striped</InlineCode>, 'the table', 'fills every other row of the body that has no fill of its own', <InlineCode key={'a'}>data-striped</InlineCode> ],
              [ <InlineCode key={'p'}>tone</InlineCode>, 'a cell', 'writes its value in the colour of the tone', <InlineCode key={'a'}>data-tone</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              A row takes one fill, in this order: disabled, the selection, the highlight, its tone, the stripes. The
              states are tones too: the selection is the primary one, the highlight half of it, a disabled row the
              muted one, and a row that cannot be used cannot be chosen either. A row chosen and highlighted shows
              the selection and keeps the mark. There is no <InlineCode>primary</InlineCode> tone
              for a row: it is the colour of the selection, and a row of that tone would read as chosen. Every cell
              paints the fill of its row over the surface of the table, so a cell stays opaque under a translucent
              tone.
            </p>
            <p>
              Every row draws the line over itself, so the line between two rows belongs to the lower one. A row
              with a state draws the line under itself too and the row after it draws none, both in the ink of its
              fill, a quarter of it over the surface of the table: a toned, chosen or highlighted row is framed in
              its own colour, the lines between its columns included, pinned columns too. It reports{' '}
              <InlineCode>data-framed</InlineCode>. The stripes and the footer keep the grey of the table, and so
              does a table nested in one of its cells. The frame of the table and the line under the headers stay
              grey: a framed first or last row leaves those edges to them.
            </p>
            <p>
              <InlineCode>selected</InlineCode> is a look: a screen reader learns that a row is chosen from its
              checkbox, in a column of the selection (see Actions and selection). <InlineCode>aria-selected</InlineCode>{' '}
              means something only in a table with the role and the keyboard of a grid, which a data table gives through{' '}
              <InlineCode>tableProps</InlineCode> and the props of its rows.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-row-selected-background: color-mix(in oklab, var(--primary) 20%, transparent);
                --table-row-highlighted-background: var(--warning-soft);
                --table-row-mark-color: var(--warning);
                --table-row-mark-width: 3px;
                --table-row-stripe-background: var(--muted);
                --table-row-rule-strength: 35%;       /* the ink of the lines of a row with a state, 25% undeclared */
              }
            `}
          />
        </Section>

        <Section
          title={'Sorting'}
          lead={'A header shows the order the rows follow and reports the press: the order itself is the caller\'s.'}
        >
          <Example of={sorting} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>sort</InlineCode> and <InlineCode>onSort</InlineCode> come together, or not at all: a header
              that shows an order and does nothing when pressed, or one that sorts and shows nothing, does not compile.{' '}
              <InlineCode>sort</InlineCode> is <InlineCode>asc</InlineCode>, <InlineCode>desc</InlineCode>, or{' '}
              <InlineCode>none</InlineCode> for a column that can sort the rows and is not the one they follow. Given,
              the header is a button as large as its cell, and it reports <InlineCode>aria-sort</InlineCode> and{' '}
              <InlineCode>data-sort</InlineCode>.
            </p>
            <p>
              <InlineCode>onSort</InlineCode> receives the event of the press, so Shift can add a column to the order,
              as the example does; the next order is decided by whoever holds the rows. The name of a column the rows
              follow writes with the ink of the values, and the arrows of a column they do not follow are quieter; in a
              column that reads at its end the arrows stand before the name, so the names line up with the values.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-head-active-foreground: var(--primary);   /* the name of the column the rows follow */
                --table-sort-color: var(--border);                 /* the arrows of the other ones */
              }
            `}
          />
        </Section>

        <Section
          title={'Resizing'}
          lead={'A handle on the edge of a header widens or narrows its column: the width is the caller\'s.'}
        >
          <Example of={resizing} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>resizable</InlineCode>, <InlineCode>onResize</InlineCode> and{' '}
              <InlineCode>resizeLabel</InlineCode> come together. The handle is a separator on the inline end of the
              header, reached with Tab: dragged with the pointer it reports a width a frame at a time, the arrows move
              it by 10 pixels and by 50 with Shift, and Enter or a double press report <InlineCode>undefined</InlineCode>,
              the column back to its own measures. It never narrows a column under 48 pixels, or under its{' '}
              <InlineCode>minWidth</InlineCode> in pixels. Right to left, the handle is on the left and a drag to the
              left widens. The caller gives the width back as <InlineCode>width</InlineCode>, which makes a growing
              column a fixed one: the tables of data-views keep it in their state.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Loading and empty'}
          lead={'The rows of a first load, and the one row of a list with nothing in it. Neither is told how many columns there are.'}
        >
          <Example of={loading} align={'stretch'} />
          <Prose>
            <p>
              Both read the columns the headers declared. <InlineCode>Table.SkeletonRows</InlineCode> draws a bar in
              every column, at the side its values read and of a width that changes from row to row, at the height of
              a real row and hidden from assistive technology; <InlineCode>Table.Empty</InlineCode> is one cell across
              every column, for an <InlineCode>EmptyState</InlineCode>. Neither widens a column: while they are on
              screen the columns take the width of their names, and those sized by their content widen when the rows
              arrive. A column with a <InlineCode>width</InlineCode> of its own does not move.
            </p>
            <p>
              <InlineCode>busy</InlineCode> on <InlineCode>Table.Body</InlineCode> reports the wait as{' '}
              <InlineCode>aria-busy</InlineCode>, so a screen reader announces the rows once they are there. The rows of
              a first load are for a table that has none yet: a refresh with rows on screen keeps them, and marks the
              body busy.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Actions and selection'}
          lead={'The boxes that choose a row, the controls that act on it, and the one that opens it.'}
        >
          <Example of={actions} align={'stretch'} />
          <DocTable
            head={[ 'Part or prop', 'What it does' ]}
            rows={[
              [ <InlineCode key={'p'}>kind=&quot;selection&quot;</InlineCode>, 'a column of boxes, centred, as wide as a box: the boxes are yours, with their names' ],
              [ <InlineCode key={'p'}>kind=&quot;actions&quot;</InlineCode>, 'a column of controls at the end of their cells, as wide as the widest row of them; its header shows nothing, label names it' ],
              [ <InlineCode key={'p'}>Table.ActionIconButton</InlineCode>, 'an action of the row: an IconButton whose fill is ghost unless it says another, faded until the pointer or the focus reaches it, as wide as its icon' ],
              [ <InlineCode key={'p'}>Table.RowTrigger</InlineCode>, 'the control that opens what a row stands for, a button or a link: a press anywhere on the row presses it' ]
            ]}
          />
          <Prose>
            <p>
              Neither column is told how wide it is: each one is as wide as what it holds, measured by the browser on
              every row, so a row with one action less or a control of another size changes nothing. Both are usually
              pinned, the boxes to the start and the actions to the end, and the columns pinned after them stick at
              the width they take on screen, which the table measures. A <InlineCode>width</InlineCode> still fixes
              either, as on any column.
            </p>
            <p>
              <InlineCode>Table.RowTrigger</InlineCode> is the one control the keyboard reaches to open a row; a press
              anywhere else on the row presses it, but not on a control of the row, which answers on its own, nor at
              the end of a selection of text. A row with a trigger shows the hand and a fill under the pointer; a
              disabled row neither, and its trigger is disabled. The boxes say which rows are chosen to a screen
              reader, with their own names.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Rows that are links'}
          lead={'A row that leads to a page opens like a link: here with a press, in a new tab with Ctrl, Cmd or the middle button.'}
        >
          <Example of={links} align={'stretch'} />
          <DocTable
            head={[ 'Press on the row', 'What it does' ]}
            rows={[
              [ 'a plain press', 'what a plain click on the link does: the go of the destination, or the navigate of the LinkProvider' ],
              [ 'Ctrl or Cmd', 'the address in a new tab' ],
              [ 'Shift', 'the address in a new window' ],
              [ 'the middle button', 'the address in a new tab' ]
            ]}
          />
          <Prose>
            <p>
              <InlineCode>to</InlineCode> makes <InlineCode>Table.RowTrigger</InlineCode> a real{' '}
              <InlineCode>{'<a href>'}</InlineCode>, written as every link of the package (see{' '}
              <InlineCode>LinkProvider</InlineCode>): a string goes through the router, a destination gives its own{' '}
              <InlineCode>href</InlineCode> and <InlineCode>go</InlineCode>. A plain press on the row is a plain click on
              the link, which the router takes; with Ctrl, Cmd, Shift or the middle button the row opens the address
              of the link itself, in a new tab or window, since a click sent by a script is not one whose keys every
              browser reads. A row whose trigger is a button opens with any key held, and the middle button does nothing
              on it, as on a button. A disabled row points nowhere. The link of a router can go in{' '}
              <InlineCode>as</InlineCode> instead, with its own props: the row presses it the same way.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Expandable rows'}
          lead={'A row opens a detail under it, or rows of its own under it: both are yours to show, the table draws them.'}
        >
          <Example of={detail} align={'stretch'} />
          <DocTable
            head={[ 'Part or prop', 'On', 'What it does', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'p'}>Table.RowDetail</InlineCode>, 'the body, after its row', 'the detail the row above opens, one cell across every column', <InlineCode key={'a'}>table-row-detail</InlineCode> ],
              [ <InlineCode key={'p'}>expanded</InlineCode>, 'a row', 'the row is open: its detail or its rows are shown under it', <InlineCode key={'a'}>data-expanded</InlineCode> ],
              [ <InlineCode key={'p'}>depth</InlineCode>, 'a row', 'how deep the row sits under others with the same columns: its first value moves in', <InlineCode key={'a'}>data-depth</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              <InlineCode>Table.RowDetail</InlineCode> is the row of detail of the row above it: one cell across every
              column, its content as wide as the table shows and in view while the columns scroll sideways. It takes no
              position, so the rows around it keep their columns, and a table nested in it keeps its own density, lines
              and columns. Give it an <InlineCode>id</InlineCode>; the control that opens it says{' '}
              <InlineCode>aria-expanded</InlineCode> and points at it with <InlineCode>aria-controls</InlineCode>.
            </p>
            <p>
              That control is a <InlineCode>Table.ActionIconButton</InlineCode>, which names what it opens in its
              tooltip. Its column is one of <InlineCode>actions</InlineCode>, aligned at the start: a control of the row, never
              cut, and not the first value of a row nested under it.{' '}
              <InlineCode>expanded</InlineCode> on the row reports <InlineCode>data-expanded</InlineCode>, which turns
              its chevron with a class.
            </p>
          </Prose>
          <Example of={hierarchy} align={'stretch'} />
          <Prose>
            <p>
              Rows under a row with the same columns take a <InlineCode>depth</InlineCode>: their first value moves in
              by <InlineCode>--table-row-indent</InlineCode> per level, the boxes and the controls before it staying
              put. The order, the opening and the depth are the caller&apos;s; a keyboard of a tree, with its arrows and
              its levels announced, is the role of a treegrid, which a data table brings.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-row-indent: 1.5rem;                 /* the step of a level, 1.25rem undeclared */
                --table-detail-background: var(--muted);    /* the row of detail, the surface of the table undeclared */
              }
            `}
          />
        </Section>

        <Section
          title={'Scrolling and pinned columns'}
          lead={'A table scrolls inside itself: its headers can stay above the rows, its columns at either side.'}
        >
          <Example of={scrolling} resizable align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'On', 'What it does' ]}
            rows={[
              [ <InlineCode key={'p'}>maxHeight</InlineCode>, 'the table', 'the tallest it grows before its rows scroll inside it, pixels or a length' ],
              [ <InlineCode key={'p'}>height=&quot;fill&quot;</InlineCode>, 'the table', 'takes the height of its container, which must have one, the rows scrolling inside' ],
              [ <InlineCode key={'p'}>stickyHeader</InlineCode>, 'the table', 'keeps the headers above the rows while they scroll' ],
              [ <InlineCode key={'p'}>pinned</InlineCode>, 'a column', 'start or end: keeps the column on its side while the table scrolls sideways, any width' ]
            ]}
          />
          <Prose>
            <p>
              Any column can be pinned, several to each side, whatever its width: the table measures the headers on
              screen and writes where each pinned column sticks as a variable of the root, so a column sized by its
              content, widened by a stylesheet or hidden at a breakpoint moves the ones pinned after it. The inner one
              of a side draws a line on its inner edge and throws a shade over the columns scrolling under it, only
              while something is under it; the table writes that state on its root, as{' '}
              <InlineCode>data-overflow-start</InlineCode> and <InlineCode>data-overflow-end</InlineCode>, without
              rendering anything on a scroll or a resize. A cell covering more than one column does not stick.
            </p>
            <p>
              Pinned columns that would take more than two thirds of the width on screen are released, and scroll
              with the others: past that share they would cover everything that scrolls, and the table would look
              still while it moves. Narrow the example above to a phone to see it. The root reports it as{' '}
              <InlineCode>data-pins-released</InlineCode>, and <InlineCode>--table-pin-limit</InlineCode>, a share
              between 0 and 1, moves the threshold.
            </p>
            <p>
              The headers stick to the table, not to the page: a table that scrolls sideways is a scroller of its
              own, and nothing inside it can stick to what is outside. A table that is the content of its page takes{' '}
              <InlineCode>height=&quot;fill&quot;</InlineCode> in a container as tall as the room left, so its rows
              scroll under headers that never move, with the page around it still.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-pin-shade-size: 10px;
                --table-pin-shade-color: color-mix(in oklab, var(--foreground) 25%, transparent);
                --table-pin-limit: 0.5;
              }
            `}
          />
        </Section>

        <Section
          title={'Narrow screens'}
          lead={'A column a narrow screen can do without leaves first, said once on its header.'}
        >
          <Example of={narrow} resizable align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'On', 'What it does' ]}
            rows={[
              [ <InlineCode key={'p'}>hideBelow</InlineCode>, 'a column', 'takes the column away below a breakpoint: its header, its cells, its track' ],
              [ <InlineCode key={'p'}>hideFrom</InlineCode>, 'a column', 'takes the column away from a breakpoint up, for one that stands in for others on a narrow screen' ]
            ]}
          />
          <Prose>
            <p>
              <InlineCode>hideBelow</InlineCode> and <InlineCode>hideFrom</InlineCode> on a{' '}
              <InlineCode>Table.Column</InlineCode> take the column away below or from a breakpoint: its header, every
              cell of it, the rows of a first load included, and its track, since the table writes one template of its
              columns per breakpoint. A column shown only below a breakpoint can stand in for the ones that leave, as
              the crew does above. A cell covering more columns covers the ones on screen: the total spans five columns
              on a wide screen and three on a phone, and a cell whose columns have all left leaves with them.
            </p>
            <p>
              A pinned column can leave too: while it is hidden it takes no room, and the columns pinned after it close
              up. The breakpoints are the ones of the theme, so a product that moves them moves the columns with them.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Nested tables'}
          lead={'A table in a cell of another keeps its own density, its own lines and its own columns.'}
        >
          <Example of={nested} align={'stretch'} />
          <Prose>
            <p>
              No part reads the table it is in through an ancestor selector, which would match the outer table too.
              The density and the lines are variables each table declares on its root, so the nearest one wins; the
              layout is read from the nearest root alone. The columns of each table are its own registry.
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

        <Section
          title={'In a Server Component'}
          lead={'The parts are exported by their own names too, for a page rendered on the server.'}
        >
          <Prose>
            <p>
              The subpath is a module of the client, and a Server Component cannot read a property of one:{' '}
              <InlineCode>&lt;Table.Row&gt;</InlineCode> cannot be written there. Every part is exported by its own
              name as well, the same component, so a page rendered on the server writes the table with them.
            </p>
          </Prose>
          <CodeBlock
            title={'page.tsx'}
            snippet={tsx`
              import { Table, TableBody, TableCell, TableColumn, TableHead, TableRow } from '@proedis/ui/data/table';

              export default async function RoundsPage() {
                const rounds = await getRounds();

                return (
                  <Table caption={'Rounds of today'}>
                    <TableHead>
                      <TableRow>
                        <TableColumn name={'code'}>Round</TableColumn>
                        <TableColumn name={'stops'} align={'end'}>Stops</TableColumn>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rounds.map((round) => (
                        <TableRow key={round.id}>
                          <TableCell>{round.code}</TableCell>
                          <TableCell>{round.stops}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                );
              }
            `}
          />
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
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The headers', 'every value announced with the name of its column, the headers hidden from the eye included (visuallyHidden)' ],
              [ 'A sortable column', 'a button in the header, and aria-sort on the header with the order the rows follow' ],
              [ 'A resizable column', 'a separator named by resizeLabel, with its width as aria-valuenow when it is a number; the arrows move it' ],
              [ 'A column of actions', 'a name from label, since its header shows nothing; the type requires it' ],
              [ 'The selection', 'the boxes, with their own names: selected on a row is a look, and says nothing' ],
              [ 'Table.RowTrigger', 'the one stop of the keyboard that opens a row, a real button or link; a press on the rest of the row is for the pointer' ],
              [ 'A row that opens', 'the control that opens it says aria-expanded, and aria-controls the id of its Table.RowDetail' ],
              [ 'A wait', 'aria-busy on the body (busy); the rows of a first load are hidden, so nothing reads the bars' ],
              [ 'A disabled row', 'aria-disabled on the row, and its trigger disabled with it; the other controls of the row are yours to disable' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Theme'}
          lead={'Every measure and colour of a table is a variable: on :root for every table, on one table for that one.'}
        >
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --table-cell-x: 1rem;                 /* the room at the sides of a cell, every density */
                --table-row-height: 2.5rem;           /* the least a row is tall */
                --table-head-background: var(--card);
                --table-head-weight: 600;
                --table-head-case: none;              /* the names as written, not in capitals */
                --table-border-color: var(--muted);
                --table-radius: var(--radius-xl);     /* the corner of frame="all" */
              }

              /* One density only: the defaults of each density are declared by the table itself */
              [data-slot='table'][data-density='compact'] { --table-row-height: 1.5rem; }
            `}
          />
          <Prose>
            <p>
              A variable set by a product always wins over the default of the density: the root of a table declares
              those defaults under names of its own (<InlineCode>--table-density-*</InlineCode>), which is also what
              keeps a nested table from taking the density of the outer one.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={actions}
            rows={[
              { slot: 'table', part: 'The root, the scroller', attributes: [ 'data-layout', 'data-height', 'data-sticky-header', 'data-density', 'data-dividers', 'data-frame', 'data-striped', 'data-show-caption', 'data-overflow-start', 'data-overflow-end', 'data-pins-released' ] },
              { slot: 'table-element', part: 'The <table>' },
              { slot: 'table-caption', part: 'The name of the table' },
              { slot: 'table-head', part: 'The <thead>', attributes: [ 'data-visually-hidden' ] },
              { slot: 'table-body', part: 'The <tbody>' },
              { slot: 'table-row', part: 'A row', attributes: [ 'data-tone', 'data-selected', 'data-highlighted', 'data-framed', 'data-disabled', 'data-interactive' ] },
              { slot: 'table-column', part: 'The header of a column', attributes: [ 'data-column', 'data-sizing', 'data-align', 'data-overflow', 'data-kind', 'data-visually-hidden', 'data-pinned', 'data-pin-edge', 'data-sort', 'data-resizable' ] },
              { slot: 'table-resize', part: 'The handle that resizes a column', attributes: [ 'data-resizing' ] },
              { slot: 'table-cell', part: 'A value', attributes: [ 'data-column', 'data-kind', 'data-sizing', 'data-align', 'data-overflow', 'data-pinned', 'data-pin-edge', 'data-tone' ] },
              { slot: 'table-row-trigger', part: 'The control that opens a row', attributes: [ 'data-disabled' ] },
              { slot: 'table-actions', part: 'The controls in a cell of actions' },
              { slot: 'table-cell-item', part: 'The Item of a cell drawn from its props, with its item-icon, item-heading and item-trailing' },
              { slot: 'table-action', part: 'An action of a row, a ghost IconButton', attributes: [ 'data-fill', 'data-tone', 'data-size', 'data-icon-only', 'data-popup-open' ] }
            ]}
          />
          <Prose>
            <p>
              Not in this example: <InlineCode>table-footer</InlineCode>, the <InlineCode>&lt;tfoot&gt;</InlineCode>;{' '}
              <InlineCode>table-skeleton-row</InlineCode>, a row of a first load, and <InlineCode>table-empty</InlineCode>{' '}
              with its <InlineCode>table-empty-cell</InlineCode>; <InlineCode>data-busy</InlineCode> on{' '}
              <InlineCode>table-body</InlineCode> while it loads; the states of a row and its tones are in the example
              of the states; <InlineCode>table-row-detail</InlineCode>, <InlineCode>table-row-detail-cell</InlineCode> and{' '}
              <InlineCode>table-row-detail-content</InlineCode> for a row of detail, <InlineCode>data-depth</InlineCode>{' '}
              and <InlineCode>data-expanded</InlineCode> on a row;
              in a sortable header, <InlineCode>table-sort</InlineCode> (the button, with the room of the cell),{' '}
              <InlineCode>table-sort-label</InlineCode> and <InlineCode>table-sort-glyph</InlineCode> (the arrows,
              with <InlineCode>data-sort</InlineCode>).
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'Table'} id={'api-table'}>
            <PropsTable props={tableProps} rest={'The native props of a <div> reach the root, the scroller.'} />
          </SubSection>
          <SubSection title={'Table.Head'} id={'api-table-head'}>
            <PropsTable props={headProps} rest={'The native props of a <thead> reach the section.'} />
          </SubSection>
          <SubSection title={'Table.Body'} id={'api-table-body'}>
            <PropsTable props={bodyProps} rest={'The native props of a <tbody> reach the section.'} />
          </SubSection>
          <SubSection title={'Table.Row'} id={'api-table-row'}>
            <PropsTable props={rowProps} rest={'The native props of a <tr> reach the row.'} />
          </SubSection>
          <SubSection title={'Table.RowTrigger'} id={'api-table-row-trigger'}>
            <PropsTable
              props={rowTriggerProps}
              rest={'Polymorphic, a button by default: to for a link of the package, as={\'a\'} with an href, or the link of a router, and every other prop goes to the element.'}
            />
          </SubSection>
          <SubSection title={'Table.ActionIconButton'} id={'api-table-action-icon-button'}>
            <PropsTable
              props={actionIconButtonProps}
              rest={'An IconButton: its fill defaults to ghost, and every prop of a Button but its text, its icons and block reaches it, its ref included.'}
            />
          </SubSection>
          <SubSection title={'Table.RowDetail'} id={'api-table-row-detail'}>
            <PropsTable
              props={rowDetailProps}
              rest={'The native props of a <tr> reach the row: its id is what the control that opens it points at.'}
            />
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
          <SubSection title={'Table.Empty'} id={'api-table-empty'}>
            <PropsTable props={emptyProps} rest={'The native props of a <tr> reach the row.'} />
          </SubSection>
          <SubSection title={'Table.Spacer'} id={'api-table-spacer'}>
            <PropsTable props={spacerProps} />
            <Prose>
              <p>
                One cell across every column, as tall as <InlineCode>height</InlineCode>, nothing drawn and no line;
                at <InlineCode>0</InlineCode> it renders nothing. The virtualized tables of{' '}
                <InlineCode>@proedis/data-views</InlineCode> put one before and one after the rows they draw.
              </p>
            </Prose>
          </SubSection>
          <SubSection title={'Table.SkeletonRows'} id={'api-table-skeleton-rows'}>
            <PropsTable props={skeletonRowsProps} />
          </SubSection>
          <SubSection title={'Table.Footer'} id={'api-table-footer'}>
            <Prose>
              <p>Its children and the native props of a <InlineCode>&lt;tfoot&gt;</InlineCode>.</p>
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
