import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';
import actionProps from 'virtual:ui-props/ui:SelectionBarAction';
import labelsProps from 'virtual:ui-props/ui:SelectionBarLabels';
import selectionBarProps from 'virtual:ui-props/ui:StrictSelectionBarProps';
import themeDoc from 'virtual:ui-theme/data/selection-bar';

import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { css, tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/selection-bar/basic.tsx?example';
import brand from '@/examples/data/selection-bar/brand.tsx?example';
import moreActions from '@/examples/data/selection-bar/more-actions.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/selection-bar');

/** The preview of an example lets the bar stick to the bottom of the page, as it does in an application */
const FLOATING = 'overflow-x-visible';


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
            The bar of the rows chosen, floating at the bottom of the view: how many, the button that chooses every
            row, the actions on them and the x that empties the choice. Controlled: the choice, and what each action
            does with it, are the caller&apos;s.
          </React.Fragment>
        )}
        imports={tsx`
          import { SelectionBar } from '@proedis/ui/data/selection-bar';

          import type { SelectionBarAction, SelectionBarLabels } from '@proedis/ui/data/selection-bar';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} previewClassName={FLOATING} />

        <Section
          title={'Anatomy'}
          lead={'A layer that floats over the page: the table never moves when the choice starts or ends.'}
        >
          <DocTable
            head={[ 'Part', 'What it is', 'Shown' ]}
            rows={[
              [ 'The count', 'how many rows are chosen, in the words of labels.count, announced when it changes', 'always' ],
              [ 'Every row', 'a button that chooses every row of the list, in the words of labels.selectAll', 'with total and onSelectAll, while some are not chosen' ],
              [ 'The actions', 'the first two as buttons, the others in a menu named by labels.more', 'with actions' ],
              [ 'The x', 'empties the choice: an icon button named by labels.clear', 'always' ]
            ]}
          />
          <Prose>
            <p>
              Put it after the table, outside the card: it holds no room of its own, a line of no height that sticks
              to the bottom of the view, and the bar floats over the rows above it. While the table runs past the
              bottom of the view the bar stays there; once the end of the table is in view, it sits over its last
              rows. Choosing a row or clearing the choice moves nothing. It has the corner of the panel of a menu, the
              other layer that floats over the page, sits on the inverted surface of the theme, and rises into view
              when it appears.
            </p>
            <p>
              ⚠️ An ancestor that clips its overflow, a <InlineCode>Surface</InlineCode> with{' '}
              <InlineCode>overflow-hidden</InlineCode> for one, clips the bar and stops it sticking: the bar goes after
              the card, not inside it.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Actions'}
          lead={'Two stand as buttons; past two, a menu takes the others.'}
        >
          <Example of={moreActions} align={'stretch'} previewClassName={FLOATING} />
          <Prose>
            <p>
              Each action has a <InlineCode>key</InlineCode>, reported as <InlineCode>data-action</InlineCode>, a{' '}
              <InlineCode>label</InlineCode>, an optional <InlineCode>icon</InlineCode>, and{' '}
              <InlineCode>onSelect</InlineCode>: the rows it acts on are the caller&apos;s, who holds the choice. A{' '}
              <InlineCode>destructive</InlineCode> action is red in the menu and takes the ink of the bar on it; a{' '}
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

        <Section
          title={'Colours'}
          lead={'The inverted surface of the theme by default, the one of a tooltip; any other with two variables.'}
        >
          <Example of={brand} align={'stretch'} previewClassName={FLOATING} />
          <Prose>
            <p>
              The bar stands apart from the rows it floats over: dark on a light page, light on a dark one, as a
              tooltip. Its controls write in its own ink, so a theme that gives it the primary of the brand gets a
              bar in that colour with nothing else to change. A destructive action too: red does not read on a
              bar of a colour, so its red is the menu&apos;s, on a light panel. The example gives itself a blue primary,
              since the neutral theme has one close to black, and the rows chosen take it as well.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --selection-bar-background: var(--primary);
                --selection-bar-foreground: var(--primary-foreground);
              }
            `}
          />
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
              { slot: 'selection-bar-anchor', part: 'The line of no height that sticks to the bottom of the view' },
              { slot: 'selection-bar', part: 'The bar, a group', attributes: [ 'data-size', 'data-all' ] },
              { slot: 'selection-bar-count', part: 'The count' },
              { slot: 'selection-bar-clear', part: 'The x' },
              { slot: 'selection-bar-select-all', part: 'The button of every row' },
              { slot: 'selection-bar-actions', part: 'The actions' },
              { slot: 'selection-bar-action', part: 'An action as a button', attributes: [ 'data-action', 'data-tone', 'data-disabled' ] },
              { slot: 'selection-bar-more', part: 'The button of the menu of the other actions' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'SelectionBar'} id={'api-selection-bar'}>
            <PropsTable props={selectionBarProps} rest={'The native props of a <div> and className reach the bar; the shared props reach its line.'} />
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
