import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import iconPickerProps from 'virtual:ui-props/StrictIconPickerProps';
import themeDoc from 'virtual:ui-theme/forms/icon-picker';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/icon-picker/basic.tsx?example';
import icons from '@/examples/forms/icon-picker/icons.ts?source';
import labels from '@/examples/forms/icon-picker/labels.ts?source';
import states from '@/examples/forms/icon-picker/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/icon-picker');


/* --------
 * Page
 * -------- */

function IconPickerPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            One icon from a grid: the icon of a type, of a category, of a page. The value is the name of the icon;
            how a name becomes an icon is the application’s, so the package carries no icon library.
          </React.Fragment>
        )}
        imports={tsx`
          import { IconPicker } from '@proedis/ui/forms/icon-picker';
          import type { IconOption, IconPickerLabels } from '@proedis/ui/forms/icon-picker';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Names in, icons drawn on demand'}
          lead={(
            <React.Fragment>
              The options are names, <InlineCode>{'{ value, label }'}</InlineCode>, and{' '}
              <InlineCode>renderIcon</InlineCode> draws the icon of a name. It is called only for the icons in view, at
              most <InlineCode>maxResults</InlineCode> (64 by default): the example lists every icon of lucide, more than
              a thousand names, and draws a page of them. The search reaches the rest.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={icons} title={icons.file} />
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section title={'States and sizes'} lead={'The frame of every list field: the sizes, read only, disabled.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The field is a button named by the label of its <InlineCode>Field</InlineCode>, and says the name of the
              icon beside it. Each cell of the grid carries the name of its icon for a screen reader; the foot of the
              panel shows it for the eye, with how many icons the search can still reach.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'Opens the panel; in the panel, chooses the highlighted icon.' ],
              [ <InlineCode key={'k'}>Arrows</InlineCode>, 'Move the highlight in the grid, across rows and columns.' ],
              [ <InlineCode key={'k'}>Letters</InlineCode>, 'Search the icons by name.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'Closes the panel and keeps the value.' ],
              [ <InlineCode key={'k'}>Backspace</InlineCode>, 'On the closed field, empties an optional one.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'icon-picker', part: 'The frame', attributes: [ 'data-size', 'data-invalid', 'data-readonly', 'data-disabled' ] },
              { slot: 'icon-picker-trigger', part: 'The button that opens the panel' },
              { slot: 'icon-picker-value-swatch', part: 'The chosen icon' },
              { slot: 'icon-picker-value', part: 'Its name, or the placeholder', attributes: [ 'data-placeholder' ] },
              { slot: 'icon-picker-clear', part: 'The button that empties the field' },
              { slot: 'icon-picker-panel', part: 'The panel' },
              { slot: 'icon-picker-search', part: 'The search at its top' },
              { slot: 'icon-picker-grid', part: 'The grid' },
              { slot: 'icon-picker-row', part: 'A row of it' },
              { slot: 'icon-picker-cell', part: 'A cell', attributes: [ 'data-highlighted', 'data-selected', 'data-disabled' ] },
              { slot: 'icon-picker-icon', part: 'An icon, as renderIcon draws it' },
              { slot: 'icon-picker-empty', part: 'The line of a search with no icon' },
              { slot: 'icon-picker-footer', part: 'The foot of the panel' },
              { slot: 'icon-picker-footer-name', part: 'The name of the icon under the pointer, or of the chosen one' },
              { slot: 'icon-picker-footer-more', part: 'How many more icons the search reaches' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={iconPickerProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Save the name'}>
              The value is a string the API keeps: the name of the icon in the library the product draws with, never
              its markup.
            </Guidance>
            <Guidance kind={'dont'} title={'Build the elements up front'}>
              A list of a thousand icons as elements is a thousand components at the opening. Pass names, draw them in{' '}
              <InlineCode>renderIcon</InlineCode>.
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

export const Route = createFileRoute('/ui/forms/icon-picker')({
  component: IconPickerPage
});
