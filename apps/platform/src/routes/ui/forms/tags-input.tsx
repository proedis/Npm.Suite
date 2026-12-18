import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import tagsInputProps from 'virtual:ui-props/StrictTagsInputProps';
import themeDoc from 'virtual:ui-theme/forms/tags-input';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/tags-input/basic.tsx?example';
import bound from '@/examples/forms/tags-input/bound.tsx?example';
import labels from '@/examples/forms/tags-input/labels.ts?source';
import states from '@/examples/forms/tags-input/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/tags-input');


/* --------
 * Page
 * -------- */

function TagsInputPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A list of short texts written one by one, each a tag with its x: the options of a field, the keywords of a
            record. The value is a <InlineCode>string[]</InlineCode>, <InlineCode>[]</InlineCode> while empty.
          </React.Fragment>
        )}
        imports={tsx`
          import { TagsInput } from '@proedis/ui/forms/tags-input';
          import type { TagsInputLabels } from '@proedis/ui/forms/tags-input';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Adding, refusing, announcing'}
          lead={(
            <React.Fragment>
              Enter and the comma add the text; a paste with commas, lines or tabs adds a tag for each, at the caret;
              leaving the field adds what was left in it. A tag is trimmed, an empty one never added, a duplicate refused
              whatever its case: the text stays in the input and the tag it repeats is marked.{' '}
              <InlineCode>max</InlineCode> refuses past it the same way. Every text refused stays in the input, joined by
              commas, so nothing typed is lost. Every change is announced through <InlineCode>labels</InlineCode>.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'In a form'}
          lead={(
            <React.Fragment>
              Bound by name as a list, empty as <InlineCode>[]</InlineCode>: <InlineCode>.min(1)</InlineCode> or more
              makes it required, and the rules of one tag are the schema of the item. The schema checks on submit;{' '}
              <InlineCode>max</InlineCode> on the control is the limit while typing. In a native form,{' '}
              <InlineCode>name</InlineCode> goes to one hidden input per tag; the text being typed is never sent.
            </React.Fragment>
          )}
        >
          <Example of={bound} />
        </Section>

        <Section title={'States and sizes'} lead={'The tags wrap and the frame grows with them: all of them are in view while being edited.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The input is named by the label of the <InlineCode>Field</InlineCode> and is the element a form focuses on
              an error. The tags are a list; each takes the focus from the keyboard, and its x, for the pointer, is named
              by <InlineCode>labels.remove</InlineCode>. An addition, a removal, a refused duplicate and the limit are
              announced. The field reports its blur only when the focus leaves it whole, after adding what was left.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Enter ,</InlineCode>, 'Adds the text; an empty Enter submits the form.' ],
              [ <InlineCode key={'k'}>Backspace ←</InlineCode>, 'At the start of the input, moves to the last tag.' ],
              [ <InlineCode key={'k'}>← → Home End</InlineCode>, 'On a tag, moves between the tags and back to the input.' ],
              [ <InlineCode key={'k'}>Backspace Delete</InlineCode>, 'On a tag, removes it.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={states}
            rows={[
              { slot: 'tags-input', part: 'The frame', attributes: [ 'data-size', 'data-full', 'data-invalid', 'data-status', 'data-readonly', 'data-disabled' ] },
              { slot: 'tags-input-row', part: 'The tags and the input, wrapping' },
              { slot: 'tags-input-tags', part: 'The list of the tags' },
              { slot: 'tags-input-tag', part: 'A tag', attributes: [ 'data-duplicate' ] },
              { slot: 'tags-input-tag-remove', part: 'The x of a tag' },
              { slot: 'tags-input-input', part: 'The text being written' },
              { slot: 'tags-input-status', part: 'The announcements, for a screen reader' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable
            props={tagsInputProps}
            rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<input>'}</InlineCode>.</React.Fragment>}
          />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Short texts the user makes up'}>
              The options of a field, keywords, codes to watch: each one a few words, written rather than chosen.
            </Guidance>
            <Guidance kind={'dont'} title={'A choice among known values'}>
              When the tags can only be some of a list, the field is a MultiSelect: it cannot be misspelt.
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

export const Route = createFileRoute('/ui/forms/tags-input')({
  component: TagsInputPage
});
