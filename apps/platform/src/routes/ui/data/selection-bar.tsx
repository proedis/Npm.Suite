import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import actionProps from 'virtual:ui-props/ui:SelectionBarAction';
import labelsProps from 'virtual:ui-props/ui:SelectionBarLabels';
import selectionBarProps from 'virtual:ui-props/ui:StrictSelectionBarProps';
import themeDoc from 'virtual:ui-theme/data/selection-bar';

import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/selection-bar/basic.tsx?example';
import moreActions from '@/examples/data/selection-bar/more-actions.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/selection-bar');


/* --------
 * Page
 * -------- */

function SelectionBarPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            The bar of the rows chosen: how many, the x that empties the choice, the button that chooses every row,
            and the actions on them. Controlled: the choice, and what each action does with it, are the
            caller&apos;s.
          </React.Fragment>
        )}
        imports={tsx`
          import { SelectionBar } from '@proedis/ui/data/selection-bar';

          import type { SelectionBarAction, SelectionBarLabels } from '@proedis/ui/data/selection-bar';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Anatomy'}
          lead={'The choice at the start, the actions at the end, on the soft primary of the rows chosen.'}
        >
          <DocTable
            head={[ 'Part', 'What it is', 'Shown' ]}
            rows={[
              [ 'The x', 'empties the choice: an icon button named by labels.clear', 'always' ],
              [ 'The count', 'how many rows are chosen, in the words of labels.count, announced when it changes', 'always' ],
              [ 'Every row', 'a button that chooses every row of the list, in the words of labels.selectAll', 'with total and onSelectAll, while some are not chosen' ],
              [ 'The actions', 'the first two as buttons, the others in a menu named by labels.more', 'with actions' ]
            ]}
          />
          <Prose>
            <p>
              With no row chosen the bar renders nothing: where it appears is the caller&apos;s, over the table or in
              place of its toolbar. It is drawn in the soft primary, the colour a chosen row of a table takes, so
              the rows and the bar that acts on them read as one state.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Actions'}
          lead={'Two stand as buttons; past two, a menu takes the others.'}
        >
          <Example of={moreActions} align={'stretch'} />
          <Prose>
            <p>
              Each action has a <InlineCode>key</InlineCode>, reported as <InlineCode>data-action</InlineCode>, a{' '}
              <InlineCode>label</InlineCode>, an optional <InlineCode>icon</InlineCode>, and{' '}
              <InlineCode>onSelect</InlineCode>: the rows it acts on are the caller&apos;s, who holds the choice. A{' '}
              <InlineCode>destructive</InlineCode> action is red on its button and in the menu; a{' '}
              <InlineCode>disabled</InlineCode> one stays in its place, out of reach for this choice.
            </p>
            <p>
              <InlineCode>total</InlineCode> and <InlineCode>onSelectAll</InlineCode> come together, with{' '}
              <InlineCode>labels.selectAll</InlineCode>: the button that chooses every row has to know how many there
              are and say it, and the type refuses it otherwise. Once every row is chosen it is gone, and the bar
              reports <InlineCode>data-all</InlineCode>.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <DocTable
            head={[ 'What', 'What assistive technology gets' ]}
            rows={[
              [ 'The bar', 'a group named by labels.selection' ],
              [ 'The count', 'announced when it changes (aria-live polite)' ],
              [ 'The x and the menu', 'icon buttons named by their labels, the same names in their tooltips' ],
              [ 'The actions', 'buttons with their labels; in the menu, menu items' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section
          title={'Slots and data attributes'}
          lead={'Every part a stylesheet can reach, and what each one reports.'}
        >
          <SlotsInspector of={moreActions}
            rows={[
              { slot: 'selection-bar', part: 'The root, a group', attributes: [ 'data-size', 'data-all' ] },
              { slot: 'selection-bar-summary', part: 'The x, the count and the button of every row' },
              { slot: 'selection-bar-clear', part: 'The x' },
              { slot: 'selection-bar-count', part: 'The count' },
              { slot: 'selection-bar-select-all', part: 'The button of every row' },
              { slot: 'selection-bar-actions', part: 'The actions' },
              { slot: 'selection-bar-action', part: 'An action as a button', attributes: [ 'data-action', 'data-tone', 'data-disabled' ] },
              { slot: 'selection-bar-more', part: 'The button of the menu of the other actions' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'SelectionBar'} id={'api-selection-bar'}>
            <PropsTable props={selectionBarProps} rest={'The native props of a <div> reach the root.'} />
          </SubSection>
          <SubSection title={'SelectionBarAction'} id={'api-selection-bar-action'}>
            <PropsTable props={actionProps} />
          </SubSection>
          <SubSection title={'SelectionBarLabels'} id={'api-selection-bar-labels'}>
            <PropsTable props={labelsProps} />
          </SubSection>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}

export const Route = createFileRoute('/ui/data/selection-bar')({
  component: SelectionBarPage
});
