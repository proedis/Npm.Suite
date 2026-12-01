import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import colorPickerProps from 'virtual:ui-props/StrictColorPickerProps';
import themeDoc from 'virtual:ui-theme/forms/color-picker';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/color-picker/basic.tsx?example';
import custom from '@/examples/forms/color-picker/custom.tsx?example';
import labels from '@/examples/forms/color-picker/labels.ts?source';
import options from '@/examples/forms/color-picker/options.ts?source';
import states from '@/examples/forms/color-picker/states.tsx?example';
import theme from '@/examples/forms/color-picker/theme.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/color-picker');


/* --------
 * Page
 * -------- */

function ColorPickerPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            One colour among the product’s, from a grid of swatches: the colour of a type, of a category, of a vehicle.
            The value is the <InlineCode>value</InlineCode> of the option, saved as it is.
          </React.Fragment>
        )}
        imports={tsx`
          import { ColorPicker } from '@proedis/ui/forms/color-picker';
          import type { ColorOption, ColorPickerLabels } from '@proedis/ui/forms/color-picker';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'The colours are the product’s'}
          lead={(
            <React.Fragment>
              The package ships no palette. Each option is a <InlineCode>value</InlineCode>, what is saved, a{' '}
              <InlineCode>label</InlineCode>, its name, and an optional <InlineCode>color</InlineCode>, the CSS colour
              its swatch is painted with. Without it the value itself is painted: right for the hex Orbit saves,{' '}
              <InlineCode>#3B82F6</InlineCode>.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={options} title={options.file} />
        </Section>

        <Section
          title={'A name painted by the theme'}
          lead={(
            <React.Fragment>
              A product that saves the name of a colour gives <InlineCode>color</InlineCode> a variable of its theme:
              the value stays the name, the swatch follows the theme, the dark one included.
            </React.Fragment>
          )}
        >
          <Example of={theme} />
        </Section>

        <Section
          title={'Choosing'}
          lead={(
            <React.Fragment>
              The panel is a grid of <InlineCode>columns</InlineCode> swatches a row, 8 by default, under a search by
              name; the name of the swatch under the pointer or the arrows is at its foot, and the chosen one is ringed.
              An optional field with a value has a button that empties it. Without{' '}
              <InlineCode>allowCustom</InlineCode>, what can be saved is what the options offer.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'A colour of your own'}
          lead={(
            <React.Fragment>
              <InlineCode>allowCustom</InlineCode> reads the search as a hex too: <InlineCode>#0f766e</InlineCode>,{' '}
              <InlineCode>0F766E</InlineCode> or <InlineCode>#abc</InlineCode> offer that colour first in the grid, and it
              is saved as <InlineCode>#RRGGBB</InlineCode>, uppercase, the way Orbit saves a colour. A hex of an option
              offers that option. A saved hex that is not in the palette still shows its swatch in the field.{' '}
              <InlineCode>labels.custom</InlineCode> names it, and the type asks for it with{' '}
              <InlineCode>allowCustom</InlineCode>. Off by default: often the palette is the point.
            </React.Fragment>
          )}
        >
          <Example of={custom} />
        </Section>

        <Section title={'States and sizes'} lead={'The frame of every list field: the sizes, required, read only, disabled, an error.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The field is a button named by the label of its <InlineCode>Field</InlineCode>, and says the name of the
              colour, never only its swatch. The panel is a grid of options: each cell carries the name of its colour
              for a screen reader, since a swatch has none. The search keeps the focus while the arrows move the
              highlight.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'Opens the panel; in the panel, chooses the highlighted colour.' ],
              [ <InlineCode key={'k'}>Arrows</InlineCode>, 'Move the highlight in the grid, across rows and columns.' ],
              [ <InlineCode key={'k'}>Letters</InlineCode>, 'Search the colours by name.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'Closes the panel and keeps the value.' ],
              [ <InlineCode key={'k'}>Backspace</InlineCode>, 'On the closed field, empties an optional one.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'color-picker', part: 'The frame', attributes: [ 'data-size', 'data-invalid', 'data-readonly', 'data-disabled' ] },
              { slot: 'color-picker-trigger', part: 'The button that opens the panel' },
              { slot: 'color-picker-value-swatch', part: 'The swatch of the chosen colour' },
              { slot: 'color-picker-value', part: 'Its name, or the placeholder', attributes: [ 'data-placeholder' ] },
              { slot: 'color-picker-clear', part: 'The button that empties the field' },
              { slot: 'color-picker-panel', part: 'The panel' },
              { slot: 'color-picker-search', part: 'The search at its top' },
              { slot: 'color-picker-grid', part: 'The grid' },
              { slot: 'color-picker-row', part: 'A row of it' },
              { slot: 'color-picker-cell', part: 'A cell', attributes: [ 'data-highlighted', 'data-selected', 'data-disabled' ] },
              { slot: 'color-picker-swatch', part: 'A swatch' },
              { slot: 'color-picker-empty', part: 'The line of a search with no colour' },
              { slot: 'color-picker-footer', part: 'The foot of the panel' },
              { slot: 'color-picker-footer-name', part: 'The name of the swatch under the pointer, or of the chosen one' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={colorPickerProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A short palette, named'}>
              A dozen or two colours a person tells apart, each with a name: the name is what a screen reader says and
              what the search finds.
            </Guidance>
            <Guidance kind={'dont'} title={'Meaning in the colour alone'}>
              A colour marks a type; it does not replace its name. Show the two together wherever the type appears.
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

export const Route = createFileRoute('/ui/forms/color-picker')({
  component: ColorPickerPage
});
