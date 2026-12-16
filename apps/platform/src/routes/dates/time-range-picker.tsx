import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import timeRangePickerProps from 'virtual:ui-props/StrictTimeRangePickerProps';
import themeDoc from 'virtual:ui-theme/dates/time-range-picker';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/time-range-picker/basic.tsx?example';
import labels from '@/examples/dates/time-range-picker/labels.ts?source';
import timespan from '@/examples/dates/time-range-picker/timespan.ts?source';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/time-range-picker');


/* --------
 * Page
 * -------- */

function TimeRangePickerPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A period of a day in one field, “08:00 - 18:00”: the time slot of a service, an opening window. Typed one
            time after the other, or picked from two columns of times. The value is{' '}
            <InlineCode>{'{ from, to }'}</InlineCode>, each <InlineCode>&quot;08:00&quot;</InlineCode> or{' '}
            <InlineCode>null</InlineCode>.
          </React.Fragment>
        )}
        imports={tsx`
          import { TimeRangePicker, timeFromTimeSpan, timeToTimeSpan } from '@proedis/dates/time-range-picker';
          import type { TimeRange, TimeRangePickerLabels, TimeValidity } from '@proedis/dates/time-range-picker';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Typing a period'}
          lead={(
            <React.Fragment>
              The four segments are typed without stopping: the minutes of the start move on to the hours of the end,
              and a dash jumps there. Pasting <InlineCode>08:00 - 18:00</InlineCode> fills them all. The segments behave
              as in <InlineCode>TimeInput</InlineCode>, whose page has the keys.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'In the same day'}
          lead={(
            <React.Fragment>
              Both ends are in the same day: an end that is not after the start is reported as{' '}
              <InlineCode>order</InlineCode> on leaving the field, never swapped, and a period with one end only as{' '}
              <InlineCode>open</InlineCode>. <InlineCode>onValidityChange</InlineCode> is told about each end, so the
              caller keeps one message per end. In the list, picking the start moves to the end, where the times up to
              the start are unavailable.
            </React.Fragment>
          )}
        />

        <Section
          title={'The TimeSpans of an API'}
          lead={(
            <React.Fragment>
              The shifts of a service arrive as two <InlineCode>TimeSpan</InlineCode>s,{' '}
              <InlineCode>&quot;08:00:00&quot;</InlineCode>. The functions of <InlineCode>TimeInput</InlineCode> convert
              each end.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={timespan} title={timespan.file} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The four segments sit in one <InlineCode>group</InlineCode> named by the label of the field, each a{' '}
              <InlineCode>spinbutton</InlineCode> with its own name, so a screen reader says which end and which unit it
              is in. The list is two <InlineCode>listbox</InlineCode>es named by their titles; ← → move between them.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>-</InlineCode>, 'In the start, jumps to the hours of the end.' ],
              [ <InlineCode key={'k'}>Alt ↓</InlineCode>, 'Opens the list.' ],
              [ <InlineCode key={'k'}>← →</InlineCode>, 'In the list, the other column.' ],
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'In the list, picks the time: the start moves to the end, the end closes.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'time-range-picker', part: 'The frame', attributes: [ 'data-size', 'data-block', 'data-invalid', 'data-readonly', 'data-disabled' ] },
              { slot: 'time-range-picker-segments', part: 'The group of the four segments' },
              { slot: 'time-range-picker-segment', part: 'A segment', attributes: [ 'data-end', 'data-unit', 'data-empty' ] },
              { slot: 'time-range-picker-separator', part: 'A colon' },
              { slot: 'time-range-picker-range-separator', part: 'The dash between the two ends' },
              { slot: 'time-range-picker-clear', part: 'The x' },
              { slot: 'time-range-picker-list-button', part: 'The clock' },
              { slot: 'time-range-picker-panel', part: 'The panel of the list' },
              { slot: 'time-range-picker-column', part: 'A column', attributes: [ 'data-end' ] },
              { slot: 'time-range-picker-column-title', part: 'Its title' },
              { slot: 'time-range-picker-list', part: 'Its list' },
              { slot: 'time-range-picker-option', part: 'A time of it', attributes: [ 'data-time' ] }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={timeRangePickerProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'One message per end'}>
              Keep what <InlineCode>onValidityChange</InlineCode> says about each end, and show the first: a fixed start
              does not hide a wrong end.
            </Guidance>
            <Guidance kind={'dont'} title={'A night shift'}>
              Both ends are in one day. A shift across midnight is two dates with their times, not a period of a day.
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

export const Route = createFileRoute('/dates/time-range-picker')({
  component: TimeRangePickerPage
});
