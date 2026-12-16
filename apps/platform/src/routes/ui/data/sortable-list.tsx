import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import handleProps from 'virtual:ui-props/StrictSortableListHandleProps';
import itemProps from 'virtual:ui-props/StrictSortableListItemProps';
import listProps from 'virtual:ui-props/StrictSortableListProps';
import themeDoc from 'virtual:ui-theme/data/sortable-list';
import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/sortable-list/basic.tsx?example';
import handle from '@/examples/data/sortable-list/handle.tsx?example';
import labels from '@/examples/data/sortable-list/labels.ts?source';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/sortable-list');


/* --------
 * Page
 * -------- */

function SortableListPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A list the user puts in order: the states of an entity, the custom fields of a form, any record with a sort
            order of its own. Dragged with a mouse or a finger, moved from the keyboard, every step announced.
          </React.Fragment>
        )}
        imports={tsx`
          import { moveItem, SortableList } from '@proedis/ui/data/sortable-list';
          import type { SortableListLabels, SortableListMove } from '@proedis/ui/data/sortable-list';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'The order is yours'}
          lead={(
            <React.Fragment>
              The list keeps no order of its own. While a row is dragged the others make room for it; on the drop{' '}
              <InlineCode>onReorder</InlineCode> is told once with <InlineCode>{'{ key, from, to }'}</InlineCode>, the
              shape of an API that moves a record at a time. Apply it to the items with <InlineCode>moveItem</InlineCode>{' '}
              and the list follows; Esc gives the move up.
            </React.Fragment>
          )}
        >
          <CodeBlock
            snippet={tsx`
              const handleReorder = (move: SortableListMove) => {
                setStates((current) => moveItem(current, move.from, move.to));  // on screen at once
                sortStates(move.from, move.to);                                  // POST states/sort?from&to
              };
            `}
          />
          <Prose>
            <p>
              A row is dragged from anywhere but its controls: the menu of the example above keeps its press, and a press
              that does not move stays a click. Under a finger a row is picked up after a short hold, so a swipe still
              scrolls the page.
            </p>
          </Prose>
          <Callout title={'A dialog opened from a row'}>
            A press or a key in a dialog opened from a row never reaches the row behind it. React carries the events of a
            portal through the tree of the components, so the row would see them; the list takes an event only when its
            target is inside the row on the page. Open the menu of a row above, rename, and type a space.
          </Callout>
        </Section>

        <Section
          title={'Dragged by a handle'}
          lead={(
            <React.Fragment>
              With a <InlineCode>SortableList.Handle</InlineCode> inside it, a row is dragged from the handle alone: for rows
              that hold a field, or whose whole surface is pressed for something else. The handle wraps any component and
              hands it the press, the keys and the description; under a finger the drag starts at once.{' '}
              <InlineCode>disabled</InlineCode> holds the list while an order is saved.
            </React.Fragment>
          )}
        >
          <Example of={handle} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The row, or its handle, is a stop of Tab and is described by <InlineCode>labels.instructions</InlineCode>.
              Picking up, every move, the drop and a move given up are announced in a status region, through the other{' '}
              <InlineCode>labels</InlineCode>. The row keeps the focus while it moves.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Space Enter</InlineCode>, 'Picks the row up; again, drops it.' ],
              [ <InlineCode key={'k'}>↑ ↓ ← →</InlineCode>, 'Moves the row held by one place.' ],
              [ <InlineCode key={'k'}>Home End</InlineCode>, 'Moves it to the first or the last place.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'Puts it back where it was, during a drag too.' ]
            ]}
          />
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'sortable-list', part: 'The list, a <ul>', attributes: [ 'data-divided', 'data-dragging', 'data-disabled' ] },
              { slot: 'sortable-list-item', part: 'A row, a <li>', attributes: [ 'data-dragging', 'data-handle' ] },
              { slot: 'sortable-list-instructions', part: 'How to move a row from the keyboard, the description of every grip' },
              { slot: 'sortable-list-status', part: 'The announcements, for a screen reader' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'SortableList'} id={'api-sortable-list'}>
            <PropsTable props={listProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<ul>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'SortableList.Item'} id={'api-sortable-list-item'}>
            <PropsTable props={itemProps} rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<li>'}</InlineCode>.</React.Fragment>} />
          </SubSection>
          <SubSection title={'SortableList.Handle'} id={'api-sortable-list-handle'}>
            <PropsTable props={handleProps} />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'An order the user chooses'}>
              States, steps, fields: a short list whose order means something and is saved as it is.
            </Guidance>
            <Guidance kind={'dont'} title={'An order the data has'}>
              A date, a name, a number: that is a sort of a table, chosen from its headers, never dragged.
            </Guidance>
          </GuidanceGrid>
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/ui/data/sortable-list')({
  component: SortableListPage
});
