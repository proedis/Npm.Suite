import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import otpInputProps from 'virtual:ui-props/StrictOtpInputProps';
import themeDoc from 'virtual:ui-theme/forms/otp-input';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/forms/otp-input/basic.tsx?example';
import bound from '@/examples/forms/otp-input/bound.tsx?example';
import labels from '@/examples/forms/otp-input/labels.ts?source';
import recovery from '@/examples/forms/otp-input/recovery.tsx?example';
import states from '@/examples/forms/otp-input/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/ui/forms/otp-input');


/* --------
 * Page
 * -------- */

function OtpInputPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A one-time code in boxes, one character each: the code of a sign-in, of a second factor, of a recovery.
            The value is a string, <InlineCode>&quot;&quot;</InlineCode> while empty.
          </React.Fragment>
        )}
        imports={tsx`
          import { OtpInput } from '@proedis/ui/forms/otp-input';
          import type { OtpInputCharacters, OtpInputLabels } from '@proedis/ui/forms/otp-input';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'The length is the server’s'}
          lead={(
            <React.Fragment>
              <InlineCode>length</InlineCode> is required and has no default: a code of six digits in a field of
              eight boxes is never complete, and one of eight in six is cut. The boxes after the first are named by{' '}
              <InlineCode>labels</InlineCode>; the first takes the label of the <InlineCode>Field</InlineCode>.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'Letters, and groups'}
          lead={(
            <React.Fragment>
              <InlineCode>characters={'{'}&apos;alphanumeric&apos;{'}'}</InlineCode> takes letters too, for a recovery
              code, and reads them in uppercase: <InlineCode>ab12</InlineCode> and <InlineCode>AB12</InlineCode> are
              the same code. <InlineCode>groups</InlineCode> splits the boxes with a dash, which only the eye reads: a
              paste of <InlineCode>ABCD-1234</InlineCode> drops it.
            </React.Fragment>
          )}
        >
          <Example of={recovery} />
        </Section>

        <Section
          title={'In a form, sent when complete'}
          lead={(
            <React.Fragment>
              Bound by name like every control, as a text: empty as <InlineCode>&quot;&quot;</InlineCode>, required
              by a minimum or an exact length. <InlineCode>autoSubmit</InlineCode> sends the form the moment the last
              box is filled, and the schema still has the last word.
            </React.Fragment>
          )}
        >
          <Example of={bound} />
        </Section>

        <Section title={'States and sizes'} lead={'Each box is the frame of every control: the sizes, masked, the error, read only, disabled.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The boxes sit in a <InlineCode>group</InlineCode> named by the label of the <InlineCode>Field</InlineCode>,
              which also names the first box; the others are named by <InlineCode>labels.character</InlineCode>. The
              first box carries <InlineCode>autocomplete=&quot;one-time-code&quot;</InlineCode>, so a phone offers the
              code of an SMS. The ref is the first box, the element a form focuses on an error, and the field reports
              its blur only when the focus leaves the whole code.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>A character</InlineCode>, 'Fills the box, then moves to the next.' ],
              [ <InlineCode key={'k'}>Backspace</InlineCode>, 'Empties the box; on an empty one, goes back.' ],
              [ <InlineCode key={'k'}>← →</InlineCode>, 'The box before or after.' ],
              [ <InlineCode key={'k'}>Home End</InlineCode>, 'The first box, or the last one filled.' ],
              [ <InlineCode key={'k'}>Paste</InlineCode>, 'Fills the boxes from the one it lands in.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={recovery}
            rows={[
              { slot: 'otp-input', part: 'The row of the boxes', attributes: [ 'data-size', 'data-characters', 'data-complete', 'data-invalid' ] },
              { slot: 'otp-input-box', part: 'The frame of a box', attributes: [ 'data-invalid', 'data-readonly', 'data-disabled' ] },
              { slot: 'otp-input-character', part: 'The input of a box' },
              { slot: 'otp-input-separator', part: 'The dash between two groups' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={otpInputProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'The length of the code the server sends'}>
              Write it where the code is asked for, next to the call that verifies it.
            </Guidance>
            <Guidance kind={'dont'} title={'A password, or a PIN kept for good'}>
              A secret the user chooses and keeps is a PasswordInput: the boxes are for a code that arrives and expires.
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

export const Route = createFileRoute('/ui/forms/otp-input')({
  component: OtpInputPage
});
