import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import selectionBarProps from 'virtual:ui-props/StrictSelectionBarProps';
import themeDoc from 'virtual:ui-theme/data/selection-bar';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/selection-bar/basic.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/selection-bar');

const LINK = 'font-medium text-primary hover:underline';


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
            The bar of the chosen rows of a list or a table, in place of the row above it and as tall, so nothing
            moves at the first checkbox: the count, up to two actions with their label, the others behind the ⋯,
            and “Deselect”.
            In Proedis Data views it takes the place of the toolbar of a{' '}
            <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link> while rows are chosen, its actions bound to
            the selection of the table.
          </React.Fragment>
        )}
        imports={tsx`
          import { SelectionBar } from '@proedis/ui/data/selection-bar';
          import type { SelectionBarAction, SelectionBarLabels, SelectionBarProps } from '@proedis/ui/data/selection-bar';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Actions as data'}
          lead={(
            <React.Fragment>
              <InlineCode>actions</InlineCode> lists what can be done with the rows, <InlineCode>inline</InlineCode>{' '}
              names up to two of them for the bar; the others go in the menu, a destructive one last after a
              separator. What an action does with the rows is the caller&apos;s: the bar holds no selection.
            </React.Fragment>
          )}
        />

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The count is announced politely at every change. <InlineCode>extra</InlineCode>, after it, takes the
              offer to choose every row of the filter, or to clear a selection of every row.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'selection-bar', part: 'The root' },
              { slot: 'selection-bar-text', part: 'The count, announced' },
              { slot: 'selection-bar-actions', part: 'The actions on the bar and the ⋯' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={selectionBarProps} rest={'The native props of a <div> reach the root.'} />
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/ui/data/selection-bar')({
  component: SelectionBarPage
});
