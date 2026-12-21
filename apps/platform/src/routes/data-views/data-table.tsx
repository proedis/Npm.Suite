import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import actionLabelsProps from 'virtual:ui-props/DataTableActionLabels';
import chosenProps from 'virtual:ui-props/DataTableChosen';
import columnProps from 'virtual:ui-props/DataTableColumnBase';
import labelsProps from 'virtual:ui-props/DataTableLabels';
import persistenceProps from 'virtual:ui-props/DataTablePersistence';
import rowActionProps from 'virtual:ui-props/DataTableRowAction';
import rowStateProps from 'virtual:ui-props/DataTableRowState';
import selectionActionProps from 'virtual:ui-props/DataTableSelectionAction';
import searchLabelsProps from 'virtual:ui-props/DataTableSearchLabels';
import selectionLabelsProps from 'virtual:ui-props/DataTableSelectionLabels';
import stateProps from 'virtual:ui-props/DataTableState';
import dataTableProps from 'virtual:ui-props/StrictDataTableProps';
import optionsProps from 'virtual:ui-props/UseDataTableOptions';
import themeDoc from 'virtual:ui-theme/data-views/data-table';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import actionsFill from '@/examples/data-views/data-table/actions-fill.tsx?example';
import basic from '@/examples/data-views/data-table/basic.tsx?example';
import cards from '@/examples/data-views/data-table/cards.tsx?example';
import engine from '@/examples/data-views/data-table/engine.tsx?example';
import filtersExample from '@/examples/data-views/data-table/filters.tsx?example';
import links from '@/examples/data-views/data-table/links.tsx?example';
import priorities from '@/examples/data-views/data-table/priorities.tsx?example';
import rows from '@/examples/data-views/data-table/rows.tsx?example';
import selection from '@/examples/data-views/data-table/selection.tsx?example';
import server from '@/examples/data-views/data-table/server.tsx?example';
import virtualized from '@/examples/data-views/data-table/virtualized.tsx?example';
import states from '@/examples/data-views/data-table/states.tsx?example';
import totals from '@/examples/data-views/data-table/totals.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/data-views/data-table');

/** The bar of the choice floats over the bottom of the view: a preview that clips its overflow would cut it */
const FLOATING = 'overflow-x-visible';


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
          title={'Over the table'}
          lead={'The search, the count of the rows, the controls of the page and the menu of the columns, each from its words.'}
        >
          <Prose>
            <p>
              <InlineCode>labels.search</InlineCode> puts a search over the table. In memory it looks in every column
              with a <InlineCode>value</InlineCode>, on screen or not, case and accents ignored, so a code is found with
              its column off. The field shows every key at once and hands the text to the state once typing stops
              (300ms), so a server is asked once per search; a new search goes back to the first page and drops a
              choice of &ldquo;every row but&rdquo;, which meant the rows of the search before. A choice by key stays.
            </p>
            <p>
              <InlineCode>labels.count</InlineCode> says how many rows the search holds, on every page, and is read
              out when it changes. <InlineCode>toolbar</InlineCode> takes the controls of the page, a button to add a
              record in the example, and puts them before the menu of the columns.
            </p>
          </Prose>
        </Section>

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
          title={'Filters'}
          lead={'Lists and periods of days, in a row under the search, kept in the state.'}
        >
          <Example of={filtersExample} align={'stretch'} />
          <Prose>
            <p>
              <InlineCode>filters</InlineCode> takes definitions: a <InlineCode>list</InlineCode> of options, one value or
              several with <InlineCode>multiple</InlineCode> (a boolean is a list of two, <InlineCode>true</InlineCode>{' '}
              and <InlineCode>false</InlineCode>), and a <InlineCode>date</InlineCode> period of days. The{' '}
              <InlineCode>FiltersBar</InlineCode> draws them under the search with <InlineCode>labels.filters</InlineCode>.
              Their values are in the state (<InlineCode>filters</InlineCode>, by <InlineCode>id</InlineCode>), applied at
              once: a change goes back to the first page and drops a choice of &ldquo;every row but&rdquo;, as the search
              does. In memory a filter reads a row through <InlineCode>read</InlineCode>, or the{' '}
              <InlineCode>value</InlineCode> of the column of the same name: a list by the text of the value, a period by its
              day, the ends included. On a server the state is the request (see{' '}
              <InlineCode>orbitParams</InlineCode>, on the page of <InlineCode>QueryTable</InlineCode>).
            </p>
            <p>
              They come from the filters of the QueryTable of Orbit, kept as a result and changed where it fell short:
              they applied only on Apply, in a drawer, and were lost with the page; here they apply at once, in a row
              that counts them, and live in a state the page can keep. The text filters of Orbit are the search; the
              lists searched on a server are not in this first version.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Totals, groups and details'}
          lead={'A footer of totals, rows grouped by a column with their own totals, and the detail of a row.'}
        >
          <Example of={totals} align={'stretch'} />
          <Prose>
            <p>
              A column with <InlineCode>aggregate</InlineCode> (<InlineCode>sum</InlineCode>,{' '}
              <InlineCode>average</InlineCode>, <InlineCode>min</InlineCode>, <InlineCode>max</InlineCode>,{' '}
              <InlineCode>count</InlineCode>) totals its values over every row the search holds, in a footer
              written as the header, when <InlineCode>labels.total</InlineCode> is given; <InlineCode>total</InlineCode>{' '}
              gives the number its format. Only numbers are totalled, never an empty value; a server sends its totals
              in <InlineCode>aggregates</InlineCode>, since it holds the rows of every page.
            </p>
            <p>
              A column with <InlineCode>groupable</InlineCode> is offered by &ldquo;Group by&rdquo; over the table.
              Grouped, the rows follow their group and then the order chosen, every row on one page: a group is a row
              of the muted tone with its button to fold it, its value, its count and its totals under their columns.
              The group is a preference, kept by the persistence; the folded groups are not.
            </p>
            <p>
              <InlineCode>rowDetail</InlineCode> puts a button at the start of every row that opens its detail under
              it, across every column, with <InlineCode>aria-expanded</InlineCode> and{' '}
              <InlineCode>aria-controls</InlineCode>. A virtualized table takes no detail: a row of unknown height
              under a row measured would move every row after it.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Arranged by the reader'}
          lead={'The order, the side and the width of the columns, chosen by a person and kept with the rest.'}
        >
          <Prose>
            <p>
              The panel of the columns over the first example moves a column by its handle, dragged or with Alt and
              an arrow, and pins it to a side with its button, when <InlineCode>labels.columns</InlineCode> holds
              the words of a move and of a pin. Columns pinned at the start come first and those at the end last,
              each group in the order chosen. With <InlineCode>resizable</InlineCode> and{' '}
              <InlineCode>labels.resize</InlineCode>, the edge of every header of data is a handle: dragged, or moved
              by 10 pixels with the arrows and 50 with Shift, Enter or a double press giving the column back its own
              measures. A column resized takes that width in pixels, a growing one included, so a virtualized table
              stays one of fixed columns.
            </p>
            <p>
              The state holds them as <InlineCode>order</InlineCode>, <InlineCode>pins</InlineCode> and{' '}
              <InlineCode>widths</InlineCode>, each naming only what a person changed, so a column added in a later
              release finds its place and its side. They are preferences: the persistence keeps them, and the reset
              of the panel brings every one back. Reorder the first example, resize a column, reload the page.
            </p>
          </Prose>
        </Section>

        <Section
          title={'A narrow table'}
          lead={'Columns with a priority leave, the lowest first, when the table is too narrow for every column.'}
        >
          <Example of={priorities} resizable />
          <Prose>
            <p>
              A column with a <InlineCode>priority</InlineCode> may leave: when the columns run past the width the
              table has, the one of lowest priority leaves, the rightmost of equals, one at a time until they fit;
              when the table widens past the width the last one left at, and the column fits again, it comes back.
              The width that counts is the table&apos;s, measured, so a table in a drawer or in a column of a page
              narrows as well as one at the size of the window. A column with no priority, or that cannot leave,
              never does: the code, the boxes, the actions.
            </p>
            <p>
              What left is not a choice: it is not in the state and is never saved. The menu of the columns shows it
              out of reach, as chosen, with <InlineCode>labels.columns.unavailable</InlineCode> under it.{' '}
              <InlineCode>hideBelow</InlineCode> and <InlineCode>hideFrom</InlineCode> still apply, for a column
              that leaves at a breakpoint whatever the width of the table.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Cards on a narrow screen'}
          lead={'Under a breakpoint every row is a card, or a line of a list.'}
        >
          <Example of={cards} resizable previewClassName={FLOATING} />
          <Prose>
            <p>
              <InlineCode>cards</InlineCode> names the breakpoint under which the rows are drawn as cards, read
              with a media query of the window: each card holds the box of the row, its name (the column with{' '}
              <InlineCode>card: &apos;title&apos;</InlineCode>, the first column of data otherwise) and its actions at
              the top, and the other columns under them as fields, a header over a value; a column with{' '}
              <InlineCode>card: &apos;hidden&apos;</InlineCode> is not in the card. <InlineCode>layout: &apos;list&apos;</InlineCode>{' '}
              draws a line of a list instead, the name and the values after it on one line. No header is there to
              press, so <InlineCode>labels.sort</InlineCode> puts a menu of the orders over the cards. The pages, the
              search, the choice and the groups are the table&apos;s; the totals of the footer stay with the
              columns. Until the first paint, the server draws the columns.
            </p>
            <p>
              Which of the two a product uses is a choice made on the drawings (decision D4 of the plan of the views
              of data): both are here, behind the switch over the example.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Thousands of rows'}
          lead={'virtualized: only the rows near the view are drawn, the others keep their room.'}
        >
          <Example of={virtualized} align={'stretch'} previewClassName={FLOATING} />
          <Prose>
            <p>
              A virtualized table draws the rows near the view and keeps the room of the others with two spacer
              rows (<InlineCode>Table.Spacer</InlineCode>), so the scrollbar is the one of every row. A row starts at
              the height of its density and is measured once drawn, so a row of two lines takes its own. Search,
              order and choice work over every row, all in memory.
            </p>
            <p>
              The types ask for what it needs: a bounded height (<InlineCode>height=&quot;fill&quot;</InlineCode> or{' '}
              <InlineCode>maxHeight</InlineCode>), no pages, the rows in memory, and columns whose width no row
              changes (<InlineCode>DataTableFixedColumn</InlineCode>: a <InlineCode>width</InlineCode>, or{' '}
              <InlineCode>grow</InlineCode> with its floor). A column sized by its content would change width as the
              rows drawn change under it. The boxes and the actions keep the width of their controls. A table fed by
              a server scrolls by blocks instead, the infinite table of phase 6.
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
              [ 'Refresh', 'busy, with labels.refreshing', 'the rows on screen under a veil with a spinner and the words, not pressable; the header, the tools and the pages still in use' ],
              [ 'No rows', 'an empty array', 'empty, across every column, and no pages' ],
              [ 'Error', 'error, with onRetry', 'the error in place of the rows, a button that asks again under it' ]
            ]}
          />
          <Prose>
            <p>
              A refresh keeps the rows that were there until the new ones arrive, so the page does not jump; without a
              sign they read as the answer to the filter just changed. With <InlineCode>labels.refreshing</InlineCode>{' '}
              a <InlineCode>busy</InlineCode> table lays a veil over its rows: a press on a row is refused at once, so
              nobody opens a record the new filters leave out, and the veil, its spinner and its words follow after
              200ms, then stay 400ms at least, so a fast answer flashes nothing and a slow one never blinks. The words
              are announced. The veil is the one of a dialog that loads, <InlineCode>--busy-veil</InlineCode>, and{' '}
              <InlineCode>--table-busy-veil-background</InlineCode> retunes it for tables alone. Without the label
              the table stays as it was, the body only <InlineCode>aria-busy</InlineCode>. Cards and lists wait the
              same way.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Choosing rows'}
          lead={'A box per row, one in the header for the page, and the bar of the choice under the table.'}
        >
          <Example of={selection} align={'stretch'} previewClassName={FLOATING} />
          <Prose>
            <p>
              <InlineCode>selectable</InlineCode> is <InlineCode>true</InlineCode>, or a function that says which rows
              can be chosen; a disabled row never can. The box of the header chooses the rows of the page, and shows a
              dash when only some are. A press with Shift reaches every row on screen from the last one pressed. The
              choice holds across the order and the pages, and the bar counts it: its button chooses every row, on
              every page, as &ldquo;every row but the ones left out&rdquo;.
            </p>
            <p>
              The choice is in the state, <InlineCode>{'{ all, ids }'}</InlineCode>: with <InlineCode>all</InlineCode>{' '}
              false, <InlineCode>ids</InlineCode> are the rows chosen; with <InlineCode>all</InlineCode> true, the
              rows left out. That holds on a server too, which knows the rows the page never loaded. An action of the
              bar receives the choice, its count and, in memory, the rows it reaches. Every row taken back down to
              none is no choice at all.
            </p>
            <p>
              The bar is drawn with its words, <InlineCode>labels.selection.bar</InlineCode>: without them the boxes
              still choose and nothing floats under the table, for a page that counts the choice elsewhere, as the
              footer of <InlineCode>ModalSelector</InlineCode> does.
            </p>
          </Prose>
        </Section>

        <Section
          title={'The rows'}
          lead={'How a row looks, its actions, and the press that opens it, each from a function of the row.'}
        >
          <Example of={rows} align={'stretch'} />
          <DocTable
            head={[ 'Prop', 'What it does' ]}
            rows={[
              [ 'rowState', 'a tone of the row, a mark, or disabled: muted and out of the choice, its actions still there' ],
              [ 'rowActions', 'up to three buttons at the end of the row, named by their tooltips; past three, two and a menu' ],
              [ 'rowActionsFill', 'the fill of every action and of the button of the menu: ghost undeclared, soft for squares in the tone of each action' ],
              [ 'onRowOpen', 'the first value of the row becomes its trigger, and a press anywhere on the row reaches it, a control excepted' ],
              [ 'rowTo', 'the first value of the row becomes a link to it: a press on the row opens it here, Ctrl, Cmd or the middle button in a new tab' ],
              [ 'rowName', 'what a row is called, in the names of its box and of its menu' ]
            ]}
          />
          <Prose>
            <p>
              The actions stay on the row, never shown under the pointer only: a touch screen has no pointer over a
              row, and the keyboard reaches them as it reaches any button. Their column is pinned at the end and as
              wide as the row with the most of them. Every row shares one menu, opened from its own button. An action
              of the menu that is disabled leaves the menu, as any item of a <InlineCode>Menu</InlineCode> with no
              reason does. The two columns the table adds are named <InlineCode>row-selection</InlineCode> and{' '}
              <InlineCode>row-actions</InlineCode>, so a column of the caller must not take those names.
            </p>
          </Prose>
          <Example of={actionsFill} align={'stretch'} />
          <Prose>
            <p>
              An action takes a <InlineCode>tone</InlineCode>, one of the seven, and a <InlineCode>fill</InlineCode>;{' '}
              <InlineCode>rowActionsFill</InlineCode> gives every action of the table the same fill without repeating
              it. A ghost is as wide as its icon, since it draws no box; with a fill the button is a square. The quiet
              ink of the row is the default tone, red for a destructive action. The menu of the others keeps its
              items as they are: only a destructive one is red there.
            </p>
          </Prose>
          <Example of={links} align={'stretch'} />
          <Prose>
            <p>
              A row that leads to a page takes <InlineCode>rowTo</InlineCode> instead of{' '}
              <InlineCode>onRowOpen</InlineCode>: a <InlineCode>LinkTarget</InlineCode>, so its first value is a real
              link, through the <InlineCode>LinkProvider</InlineCode>, and a card or an item of a narrow screen is one
              too. A plain press anywhere on the row opens it in the page; Ctrl, Cmd and the middle button open it in a
              new tab, Shift in a new window, as on the link itself. Given both, <InlineCode>rowTo</InlineCode> wins.
            </p>
          </Prose>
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
              <InlineCode>pageSize</InlineCode>, <InlineCode>columns</InlineCode>,{' '}
              <InlineCode>selection</InlineCode>). The pages count from 1, as a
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
          title={'Keeping the preferences'}
          lead={'The order, the size of a page and the columns, where the application keeps them.'}
        >
          <Prose>
            <p>
              <InlineCode>persistence</InlineCode> takes a <InlineCode>load</InlineCode>, read once when the table
              mounts, and a <InlineCode>save</InlineCode>, called after each change of a preference with the three of
              them. The page, the search and the choice are not preferences and are never saved. The first example
              keeps them in the browser: reorder it, reload the page, and the order is there. A store that answers
              later than the first render (a server) gives them through <InlineCode>defaultState</InlineCode> once
              it has them, mounting the table then.
            </p>
          </Prose>
          <PropsTable props={persistenceProps} />
        </Section>

        <Section
          title={'A server'}
          lead={'mode="server": the server searches, sorts and pages, the table shows its page.'}
        >
          <Example of={server} align={'stretch'} />
          <Prose>
            <p>
              The state is the request: the page keeps it with <InlineCode>state</InlineCode> and{' '}
              <InlineCode>onStateChange</InlineCode>, asks the server on every change, and gives the table the rows
              of the page with their <InlineCode>total</InlineCode>. The table neither sorts nor cuts them, and keeps
              the page inside the pages the total makes. <InlineCode>busy</InlineCode> keeps the rows on screen while
              the next page comes. A choice of every row but some is counted from the total, and the rows the action
              receives are those of the page in memory: what reaches every row is the selection itself, sent as it
              is. Phase 5 brings the same table on react-query, where the state of the query is the status of the
              table.
            </p>
          </Prose>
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
              [ 'A first load and a refresh', 'aria-busy on the body; with labels.refreshing, the words of a refresh read out once its veil shows' ],
              [ 'The search', 'a field named by labels.search.field, its clear action named too' ],
              [ 'The count', 'read out when the search changes it (aria-live polite)' ],
              [ 'The boxes', 'a name for each, from labels.selection and rowName; the box of the header checked, mixed or not' ],
              [ 'The actions of a row', 'buttons named by their tooltips; the menu of the others named by labels.actions.menu' ],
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
              { slot: 'data-table-tools', part: 'The row over the table' },
              { slot: 'data-table-search', part: 'The search' },
              { slot: 'data-table-count', part: 'The count of the rows the search holds' },
              { slot: 'data-table-actions', part: 'The controls of the page and the menu of the columns, at the end' },
              { slot: 'data-table-frame', part: 'The table and the line the bar of the choice floats over' },
              { slot: 'data-table-error', part: 'The error and the button that asks again' }
            ]}
          />
          <Prose>
            <p>
              Inside, the parts keep their slots: <InlineCode>table</InlineCode> and its rows and cells,{' '}
              <InlineCode>pagination</InlineCode>, <InlineCode>columns-menu</InlineCode>,{' '}
              <InlineCode>selection-bar</InlineCode>. The look the table is given
              (<InlineCode>density</InlineCode>, <InlineCode>dividers</InlineCode>, <InlineCode>frame</InlineCode>…) is
              reported where it applies, on <InlineCode>table</InlineCode>, as <InlineCode>data-density</InlineCode>,{' '}
              <InlineCode>data-dividers</InlineCode> and the others of the parts.
            </p>
          </Prose>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Bars on the first load, a veil on a refresh'}>
              Rows left undefined draw bars, since there is nothing yet to show; a refresh keeps the rows under the veil
              of <InlineCode>labels.refreshing</InlineCode>, so the table holds still and says it is not the answer yet.
            </Guidance>
            <Guidance kind={'dont'} title={'A refresh with no sign'}>
              A table from a server whose filter changes and nothing moves reads as a filter that did nothing: it is
              pressed again, or the old rows are read as the new ones.
            </Guidance>
            <Guidance kind={'do'} title={'Ghost actions on a dense table'}>
              On many rows and columns, quiet buttons keep the values in front; the actions come forward under the
              pointer.
            </Guidance>
            <Guidance kind={'do'} title={'Soft actions where they are the point'}>
              A list of records to edit or remove, a few columns: <InlineCode>rowActionsFill=&quot;soft&quot;</InlineCode>{' '}
              and a tone per action, so edit and delete are told apart at a glance. One fill for the whole table.
            </Guidance>
          </GuidanceGrid>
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
          <SubSection title={'DataTableSearchLabels'} id={'api-data-table-search-labels'}>
            <PropsTable props={searchLabelsProps} />
          </SubSection>
          <SubSection title={'DataTableSelectionLabels'} id={'api-data-table-selection-labels'}>
            <PropsTable props={selectionLabelsProps} />
          </SubSection>
          <SubSection title={'DataTableSelectionAction'} id={'api-data-table-selection-action'}>
            <PropsTable props={selectionActionProps} />
          </SubSection>
          <SubSection title={'DataTableChosen'} id={'api-data-table-chosen'}>
            <PropsTable props={chosenProps} />
          </SubSection>
          <SubSection title={'DataTableActionLabels'} id={'api-data-table-action-labels'}>
            <PropsTable props={actionLabelsProps} />
          </SubSection>
          <SubSection title={'DataTableRowAction'} id={'api-data-table-row-action'}>
            <PropsTable props={rowActionProps} />
          </SubSection>
          <SubSection title={'DataTableRowState'} id={'api-data-table-row-state'}>
            <PropsTable props={rowStateProps} />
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
