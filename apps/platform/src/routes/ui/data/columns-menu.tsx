import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import columnsMenuProps from 'virtual:ui-props/StrictColumnsMenuProps';
import themeDoc from 'virtual:ui-theme/data/columns-menu';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/data/columns-menu/basic.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/data/columns-menu');

const LINK = 'font-medium text-primary hover:underline';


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
            “Columns”: a button that opens a panel with a box per column, every choice valid at once and “Reset”
            in the footer. When the columns are not the default ones the button carries a counter, read through
            its description: its name never changes.
            In Proedis Data views it is the button on the right of the toolbar of a{' '}
            <Link to={'/data-views/data-table'} className={LINK}>DataTable</Link>, fed by the columns of the table and their
            visibility.
          </React.Fragment>
        )}
        imports={tsx`
          import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
          import type { ColumnsMenuColumn, ColumnsMenuLabels, ColumnsMenuProps } from '@proedis/ui/data/columns-menu';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Locked columns'}
          lead={(
            <React.Fragment>
              A column with <InlineCode>locked</InlineCode> keeps its box checked and read only, with its{' '}
              <InlineCode>description</InlineCode> under the name to say why: the code of a record, which is how a
              row is opened.
            </React.Fragment>
          )}
        />

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'columns-menu', part: 'The root, around the button and its counter', attributes: [ 'data-changed' ] },
              { slot: 'columns-menu-list', part: 'The boxes in the panel' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={columnsMenuProps} rest={'The native props of a <span> reach the root.'} />
        </Section>
      </PageBody>
    </React.Fragment>
  );
}


/* --------
 * Route
 * -------- */

export const Route = createFileRoute('/ui/data/columns-menu')({
  component: ColumnsMenuPage
});
