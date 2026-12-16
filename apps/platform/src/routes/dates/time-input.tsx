import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import timeInputProps from 'virtual:ui-props/StrictTimeInputProps';
import themeDoc from 'virtual:ui-theme/dates/time-input';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/time-input/basic.tsx?example';
import labels from '@/examples/dates/time-input/labels.ts?source';
import limits from '@/examples/dates/time-input/limits.tsx?example';
import states from '@/examples/dates/time-input/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/time-input');


/* --------
 * Page
 * -------- */

function TimeInputPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A time of day, typed in two segments or picked from a list: an opening time, the hour of a reminder. The
            value is <InlineCode>&quot;08:30&quot;</InlineCode>, 24 hours, never a <InlineCode>Date</InlineCode>.
          </React.Fragment>
        )}
        imports={tsx`
          import { TimeInput, timeFromTimeSpan, timeToTimeSpan } from '@proedis/dates/time-input';
          import type { TimeInputLabels, TimeValidity } from '@proedis/dates/time-input';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Typing a time'}
          lead={(
            <React.Fragment>
              Each segment is a spinbutton. Two digits fill it and move on, and so does one that cannot start two: a 3
              in the hours, a 6 in the minutes. ↑↓ change the hours by one and the minutes to the next multiple of{' '}
              <InlineCode>step</InlineCode>, without carrying into the hours: it is a time of day, not a duration.
              Pasting <InlineCode>8:30</InlineCode>, <InlineCode>0830</InlineCode> or a TimeSpan fills both.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'The list, and the limits'}
          lead={(
            <React.Fragment>
              The clock opens the times every <InlineCode>step</InlineCode> minutes, 15 by default, inside{' '}
              <InlineCode>min</InlineCode> and <InlineCode>max</InlineCode>; Alt ↓ opens it from the keyboard. A time out
              of the limits is kept as typed and reported on leaving the field, through{' '}
              <InlineCode>onValidityChange</InlineCode>: the message is the caller’s.
            </React.Fragment>
          )}
        >
          <Example of={limits} />
        </Section>

        <Section
          title={'The TimeSpan of an API'}
          lead={(
            <React.Fragment>
              An API built on .NET sends a time of day as a <InlineCode>TimeSpan</InlineCode>,{' '}
              <InlineCode>&quot;08:30:00&quot;</InlineCode>. Two functions convert at the edge; a TimeSpan of a day or
              more is not a time of day, and reads as <InlineCode>null</InlineCode>.
            </React.Fragment>
          )}
        >
          <CodeBlock
            title={'opening.ts'}
            snippet={tsx`
              const opensAt = timeFromTimeSpan(dto.opensAt);         // '08:30:00' → '08:30'
              const payload = { opensAt: timeToTimeSpan(opensAt) };   // '08:30' → '08:30:00'
            `}
          />
        </Section>

        <Section title={'States and sizes'} lead={'The frame of every text control: the sizes, required, read only, disabled.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The segments sit in a <InlineCode>group</InlineCode> named by the label of the <InlineCode>Field</InlineCode>;
              each is a <InlineCode>spinbutton</InlineCode> named by <InlineCode>labels</InlineCode>, with its value and
              its bounds. The list is a <InlineCode>listbox</InlineCode>, the chosen time selected. The ref is the hours,
              the element a form focuses on an error.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Digits</InlineCode>, 'Fill the segment, then move to the next.' ],
              [ <InlineCode key={'k'}>↑ ↓</InlineCode>, 'The hours by one, the minutes by step.' ],
              [ <InlineCode key={'k'}>Home</InlineCode>, 'The segment to zero; End to its largest value.' ],
              [ <InlineCode key={'k'}>← →</InlineCode>, 'The segment before or after.' ],
              [ <InlineCode key={'k'}>Backspace</InlineCode>, 'Empties the segment; on an empty one, goes back.' ],
              [ <InlineCode key={'k'}>Alt ↓</InlineCode>, 'Opens the list; ↑↓ move in it, Enter picks.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'time-input', part: 'The frame', attributes: [ 'data-size', 'data-block', 'data-invalid', 'data-readonly', 'data-disabled' ] },
              { slot: 'time-input-segments', part: 'The group of the segments' },
              { slot: 'time-input-segment', part: 'A segment', attributes: [ 'data-unit', 'data-empty' ] },
              { slot: 'time-input-separator', part: 'The colon' },
              { slot: 'time-input-actions', part: 'The x and the clock' },
              { slot: 'time-input-clear', part: 'The x' },
              { slot: 'time-input-list-button', part: 'The clock' },
              { slot: 'time-input-panel', part: 'The panel of the list' },
              { slot: 'time-input-list', part: 'The list' },
              { slot: 'time-input-option', part: 'A time of it', attributes: [ 'data-time' ] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={timeInputProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A string in the form, a TimeSpan at the edge'}>
              <InlineCode>&quot;08:30&quot;</InlineCode> compares as text and travels as text. Convert where the data enters and
              leaves.
            </Guidance>
            <Guidance kind={'dont'} title={'A duration'}>
              Two hours and a half is a DurationInput: it carries, and it goes past 23:59.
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

export const Route = createFileRoute('/dates/time-input')({
  component: TimeInputPage
});
