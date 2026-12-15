import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import columnProps from 'virtual:ui-props/ui:ColumnsMenuColumn';
import labelsProps from 'virtual:ui-props/ui:ColumnsMenuLabels';
import columnsMenuProps from 'virtual:ui-props/ui:StrictColumnsMenuProps';
import themeDoc from 'virtual:ui-theme/data/columns-menu';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/columns-menu/basic.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/columns-menu');


/* --------
 * Page
 * -------- */

function ColumnsMenuPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The choice of the columns of a table: a button that opens a panel of every column, each with its
            box, a handle that moves it and a button that pins it, and a button that brings them back to their
            default. Controlled: which columns are on screen, their order and their pins are the caller&apos;s,
            and so is the table that shows them.
          </React.Fragment>
        )}
        imports={tsx`
          import { ColumnsMenu } from '@proedis/ui/data/columns-menu';

          import type { ColumnsMenuColumn, ColumnsMenuLabels } from '@proedis/ui/data/columns-menu';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'A quiet button over the table, a panel of the columns under it.'}
        >
          <DocTable
            head={[ 'Part', 'What it is' ]}
            rows={[
              [ 'The button', 'labels.trigger with the glyph of the columns, and a count of the columns that differ from their default' ],
              [ 'The columns', 'every column of the table in its order, each a box: ticked while it is on screen' ],
              [ 'The handle', 'with onMove: dragged with the pointer, or Alt and an arrow for one place; every move is read out' ],
              [ 'The pin', 'with onPin: a button that opens the three sides, filled while the column is pinned' ],
              [ 'Reset', 'with onReset: every column back to its default, in reach when something differs or modified is set' ]
            ]}
          />
          <Prose>
            <p>
              The panel stays open while boxes are ticked and columns move, so a table is arranged in one visit; it
              closes with its x, outside it or with Escape. Each column says what it is called, whether it is on
              screen, what its default is (<InlineCode>defaultVisible</InlineCode>, on screen when not said), whether
              it may leave, move and be pinned. The list is the whole table: a column that cannot leave, the code of a
              record or the boxes of the selection, stays in it, ticked and out of reach. The last column on screen
              cannot leave either, or the table would show nothing. A column the table is too narrow for
              (<InlineCode>available: false</InlineCode>) is out of reach as chosen, with{' '}
              <InlineCode>labels.unavailable</InlineCode> under it: the tables of data-views leave columns out by
              their priority.
            </p>
            <p>
              <InlineCode>onMove</InlineCode> receives the place in the list the column goes to, and{' '}
              <InlineCode>onPin</InlineCode> the side or <InlineCode>undefined</InlineCode>; each comes with its words,
              which the types ask for (<InlineCode>ColumnsMenuMoveLabels</InlineCode>,{' '}
              <InlineCode>ColumnsMenuPinLabels</InlineCode>). The count on the button follows the boxes alone, so{' '}
              <InlineCode>modified</InlineCode> tells the panel that an order or a pin is there to undo. A panel
              rather than a menu: a menu holds items, not a handle and a button inside each.
            </p>
            <p>
              <InlineCode>key</InlineCode> is the <InlineCode>name</InlineCode> of the{' '}
              <InlineCode>Table.Column</InlineCode>. The example draws its columns from the same list, in its order;
              the tables of <InlineCode>@proedis/data-views</InlineCode> hold that state themselves and keep it
              between visits.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The button', 'its text, and the count in the words of labels.changed; it opens a dialog' ],
              [ 'The panel', 'a dialog titled by labels.menu, its columns a list of checkboxes, checked while on screen' ],
              [ 'A column that cannot leave', 'checked and disabled, still read in the list' ],
              [ 'The handle', 'a button named by labels.move; Alt and an arrow move the column, labels.moved is read out' ],
              [ 'The pin', 'a button named by labels.pin, opening a menu of three radio items' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={basic}
            rows={[
              { slot: 'columns-menu', part: 'The button', attributes: [ 'data-size', 'data-changed', 'data-fill', 'data-tone' ] },
              { slot: 'columns-menu-count', part: 'The count of the columns changed' },
              { slot: 'columns-menu-list', part: 'The list of the columns' },
              { slot: 'columns-menu-item', part: 'A column', attributes: [ 'data-dragging', 'data-pinned' ] },
              { slot: 'columns-menu-handle', part: 'The handle that moves a column' },
              { slot: 'columns-menu-pin', part: 'The button that pins a column' },
              { slot: 'columns-menu-reset', part: 'The button that resets the columns' }
            ]}
          />
          <Prose>
            <p>
              The panel is a <InlineCode>Popover</InlineCode>, its boxes <InlineCode>Checkbox</InlineCode> and the
              sides of a pin a <InlineCode>Menu</InlineCode>: each keeps its slots.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'ColumnsMenu'} id={'api-columns-menu'}>
            <PropsTable props={columnsMenuProps} rest={'The native props of a <button> reach the button.'} />
          </SubSection>
          <SubSection title={'ColumnsMenuColumn'} id={'api-columns-menu-column'}>
            <PropsTable props={columnProps} />
          </SubSection>
          <SubSection title={'ColumnsMenuLabels'} id={'api-columns-menu-labels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/ui/data/columns-menu')({
  component: ColumnsMenuPage
});
