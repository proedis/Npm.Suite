import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import inputProps from 'virtual:ui-props/StrictInputGroupInputProps';
import groupProps from 'virtual:ui-props/StrictInputGroupProps';
import separatorProps from 'virtual:ui-props/StrictInputGroupSeparatorProps';
import themeDoc from 'virtual:ui-theme/forms/input-group';
import { Callout } from '@/docs/Callout';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/input-group/basic.tsx?example';
import bound from '@/examples/forms/input-group/bound.tsx?example';
import parts from '@/examples/forms/input-group/parts.tsx?example';
import states from '@/examples/forms/input-group/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/input-group');


/* --------
 * Page
 * -------- */

function InputGroupPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            One value in parts inside one frame: a street number and its suffix, a plate, a reference in blocks.
            The value is an object, one text per part under its <InlineCode>name</InlineCode>,{' '}
            <InlineCode>{'{}'}</InlineCode> while empty.
          </React.Fragment>
        )}
        imports={tsx`
          import { InputGroup } from '@proedis/ui/forms/input-group';
          import type { InputGroupValue } from '@proedis/ui/forms/input-group';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Parts, and their widths'}
          lead={(
            <React.Fragment>
              Any number of <InlineCode>InputGroup.Input</InlineCode>, with an <InlineCode>InputGroup.Separator</InlineCode>{' '}
              between two of them. The parts share the row equally; a short one says so in its class
              (<InlineCode>w-12 flex-none</InlineCode>). A part never typed is missing from the value, and reads as{' '}
              <InlineCode>&quot;&quot;</InlineCode>. For digits a part takes{' '}
              <InlineCode>inputMode=&quot;numeric&quot;</InlineCode>, not <InlineCode>type=&quot;number&quot;</InlineCode>:
              a number input has no caret to read, so the arrows and the separator would not move from it. A part&apos;s own <InlineCode>disabled</InlineCode> and{' '}
              <InlineCode>readOnly</InlineCode> add to the group&apos;s.
            </React.Fragment>
          )}
        >
          <Example of={parts} />
        </Section>

        <Section
          title={'In a form'}
          lead={(
            <React.Fragment>
              Bound by name like every control, as one value: <InlineCode>{'{}'}</InlineCode> while empty, the object
              of the schema when submitted. The label and the requiredness come from the schema of the object.
            </React.Fragment>
          )}
        >
          <Example of={bound} />
          <Callout tone={'warning'} title={'The rule goes on the object'}>
            A field shows the message of its own name, and the parts are keys inside it: an error on{' '}
            <InlineCode>streetNumber.number</InlineCode> has no line to show on, and the form refuses to submit in
            silence. Write the parts optional and the rule with <InlineCode>refine</InlineCode> on the object, as
            above, so the message is the field&apos;s.
          </Callout>
        </Section>

        <Section title={'States and sizes'} lead={'The frame is FieldShell: the three sizes, the error, read only, disabled.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The first part takes the label of the <InlineCode>Field</InlineCode>, its description and its message,
              and carries <InlineCode>aria-required</InlineCode>; it is also the ref, the element a form focuses on an
              error. The other parts are named by their <InlineCode>label</InlineCode>, which every part requires,
              since the first uses its own outside a field. Every part is <InlineCode>aria-invalid</InlineCode> with
              the field. The separator is drawn and hidden from a screen reader: the names of the parts already say
              what each one is. The field reports its blur only when the focus leaves the whole group.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Tab</InlineCode>, 'The next part, as in any form.' ],
              [ <InlineCode key={'k'}>The separator</InlineCode>, 'Typed at the end of a part, moves to the next one and is not written.' ],
              [ <InlineCode key={'k'}>← →</InlineCode>, 'At the start or the end of a part, the part before or after.' ],
              [ <InlineCode key={'k'}>Backspace</InlineCode>, 'On an empty part, goes back to the one before.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={states}
            rows={[
              { slot: 'input-group', part: 'The frame', attributes: [ 'data-size', 'data-invalid', 'data-status', 'data-readonly', 'data-disabled' ] },
              { slot: 'input-group-input', part: 'The input of a part', attributes: [ 'data-name' ] },
              { slot: 'input-group-separator', part: 'What stands between two parts' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <SubSection title={'InputGroup'} id={'api-input-group'}>
            <PropsTable
              props={groupProps}
              rest={<React.Fragment>Every other prop goes to the frame, a <InlineCode>{'<div>'}</InlineCode>.</React.Fragment>}
            />
          </SubSection>
          <SubSection title={'InputGroup.Input'} id={'api-input-group-input'}>
            <PropsTable
              props={inputProps}
              rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<input>'}</InlineCode>, but the value, which is the group&apos;s.</React.Fragment>}
            />
          </SubSection>
          <SubSection title={'InputGroup.Separator'} id={'api-input-group-separator'}>
            <PropsTable
              props={separatorProps}
              rest={<React.Fragment>Every other prop goes to the <InlineCode>{'<span>'}</InlineCode>.</React.Fragment>}
            />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Parts that make one value together'}>
              A number and its suffix, the blocks of a code: what is checked, saved and shown as one thing.
            </Guidance>
            <Guidance kind={'dont'} title={'Two values side by side'}>
              A first name and a surname, a start and an end: each is a field of its own, with its own label and
              message, in the same row of the section.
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

export const Route = createFileRoute('/ui/forms/input-group')({
  component: InputGroupPage
});
