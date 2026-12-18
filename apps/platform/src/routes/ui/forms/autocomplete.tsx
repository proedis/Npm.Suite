import * as React from 'react';

import { createFileRoute, Link } from '@tanstack/react-router';

import autocompleteProps from 'virtual:ui-props/StrictAutocompleteProps';
import themeDoc from 'virtual:ui-theme/forms/autocomplete';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/autocomplete/basic.tsx?example';
import bound from '@/examples/forms/autocomplete/bound.tsx?example';
import labels from '@/examples/forms/autocomplete/labels.ts?source';
import remote from '@/examples/forms/autocomplete/remote.tsx?example';
import states from '@/examples/forms/autocomplete/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/autocomplete');

const LINK = 'font-medium text-primary hover:underline';


/* --------
 * Page
 * -------- */

function AutocompletePage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A text with suggestions: the value is what is typed, and a suggestion only helps to write it. Where the
            value must be a record, the field is a{' '}
            <Link to={'/ui/forms/combobox'} className={LINK}>Combobox</Link>.
          </React.Fragment>
        )}
        imports={tsx`
          import { Autocomplete } from '@proedis/ui/forms/autocomplete';
          import type { AutocompleteFilter, AutocompleteLabels } from '@proedis/ui/forms/autocomplete';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Suggestions from the server'}
          lead={(
            <React.Fragment>
              Feed the text to a search, <InlineCode>useSearchQuery</InlineCode> of{' '}
              <InlineCode>@proedis/react-query</InlineCode> in an application, and hand its results to{' '}
              <InlineCode>suggestions</InlineCode> with <InlineCode>filter={'{'}&apos;none&apos;{'}'}</InlineCode>: the
              server already narrowed them. &quot;Searching…&quot; shows only past 300ms; a failed search is a quiet line,
              and the text stays usable.
            </React.Fragment>
          )}
        >
          <Example of={remote} />
        </Section>

        <Section
          title={'No suggestion is not an error'}
          lead={(
            <React.Fragment>
              A text no suggestion holds is a value all the same, so when nothing matches the list closes and says
              nothing. A suggestion equal to the text is not shown either: it is already written. Every visible text
              comes from <InlineCode>labels</InlineCode>.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'In a form'}
          lead={(
            <React.Fragment>
              Bound by name like a TextInput: the value is the text, empty as <InlineCode>&quot;&quot;</InlineCode>,
              and the schema of a string gives the label, the requiredness and the length.
            </React.Fragment>
          )}
        >
          <Example of={bound} />
        </Section>

        <Section title={'States and sizes'} lead={'The frame is FieldShell: the three sizes, an icon, the error, read only, disabled.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The input is a <InlineCode>combobox</InlineCode> with a list, named by the label of the{' '}
              <InlineCode>Field</InlineCode>. Nothing is highlighted on its own, so Enter without the arrows keeps the
              text typed and never swaps it for a suggestion. The count of suggestions is announced when they arrive,
              and a failed search too.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>↓ ↑</InlineCode>, 'Highlight a suggestion, leaving the text as it is.' ],
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'Writes the highlighted suggestion; with none, keeps the text.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'Closes the list.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={states}
            rows={[
              { slot: 'autocomplete', part: 'The frame', attributes: [ 'data-size', 'data-invalid', 'data-status', 'data-readonly', 'data-disabled' ] },
              { slot: 'autocomplete-input', part: 'The text' },
              { slot: 'autocomplete-leading', part: 'The icon before the text' },
              { slot: 'autocomplete-trailing', part: 'The place after the text, around the spinner' },
              { slot: 'autocomplete-spinner', part: 'The spinner of a slow search' },
              { slot: 'autocomplete-status', part: 'The announcement of the suggestions, for a screen reader' },
              { slot: 'autocomplete-panel', part: 'The list, while open' },
              { slot: 'autocomplete-message', part: 'Searching, or a failed search' },
              { slot: 'autocomplete-item', part: 'A suggestion' },
              { slot: 'autocomplete-item-label', part: 'The text of a suggestion' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable
            props={autocompleteProps}
            rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<input>'}</InlineCode>.</React.Fragment>}
          />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A text that is often the same'}>
              A street, a city, a tag in use: the suggestions spare the typing and keep the spelling the same.
            </Guidance>
            <Guidance kind={'dont'} title={'A choice among records'}>
              When the value has to be one of them, a customer or a contract, the field is a Select or a Combobox.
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

export const Route = createFileRoute('/ui/forms/autocomplete')({
  component: AutocompletePage
});
