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
            The choice of the columns of a table: a button that opens a menu of every column, each with its box,
            and an item that brings them back to their default. Controlled: which columns are on screen is the
            caller&apos;s, and so is the table that shows them.
          </React.Fragment>
        )}
        imports={tsx`
          import { ColumnsMenu } from '@proedis/ui/data/columns-menu';

          import type { ColumnsMenuColumn, ColumnsMenuLabels, ColumnsMenuResetLabels } from '@proedis/ui/data/columns-menu';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'A quiet button over the table, a menu of boxes under it.'}
        >
          <DocTable
            head={[ 'Part', 'What it is' ]}
            rows={[
              [ 'The button', 'labels.trigger with the glyph of the columns, and a count of the columns that differ from their default' ],
              [ 'The columns', 'every column of the table in its order, each a box: ticked while it is on screen' ],
              [ 'Reset', 'brings every column back to its default, with onReset; out of reach when none differs' ]
            ]}
          />
          <Prose>
            <p>
              The menu stays open while boxes are ticked, so several columns change in one visit; it closes on{' '}
              <InlineCode>Reset</InlineCode>, outside it or with Escape. Each column says what it is called, whether
              it is on screen, what its default is (<InlineCode>defaultVisible</InlineCode>, on screen when not
              said) and whether it may leave at all. The list is the whole table: a column that cannot leave, the
              code of a record or the boxes of the selection, stays in it, ticked and out of reach. The last column
              on screen cannot leave either, or the table would show nothing. A column the table is too narrow
              for (<InlineCode>available: false</InlineCode>) is out of reach as chosen, with{' '}
              <InlineCode>labels.unavailable</InlineCode> under it: the tables of data-views leave columns out by
              their priority.
            </p>
            <p>
              <InlineCode>key</InlineCode> is the <InlineCode>name</InlineCode> of the{' '}
              <InlineCode>Table.Column</InlineCode>. The table writes a column only while it is on screen, its header
              and its cells under the same condition, and the columns after it close up, as the parts of a table
              do for any column left out. The tables of <InlineCode>@proedis/data-views</InlineCode> will hold that
              state themselves and keep it between visits.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The button', 'its text, and the count in the words of labels.changed; it opens a menu' ],
              [ 'The menu', 'named by labels.menu, its columns as menu items with a box, checked while on screen' ],
              [ 'A column that cannot leave', 'checked and disabled, still read in the list' ]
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
              { slot: 'columns-menu-count', part: 'The count of the columns changed' }
            ]}
          />
          <Prose>
            <p>
              The menu is a <InlineCode>Menu</InlineCode>: its panel and its items keep their slots,{' '}
              <InlineCode>menu-checkbox-item</InlineCode> for a column and <InlineCode>menu-item</InlineCode> for the
              reset.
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
