import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import rangeProps from 'virtual:ui-props/StrictDateTimeRangePickerProps';
import themeDoc from 'virtual:ui-theme/dates/date-time-range-picker';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/date-time-range-picker/basic.tsx?example';
import labels from '@/examples/dates/date-time-range-picker/labels.ts?source';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/date-time-range-picker');


/* --------
 * Page
 * -------- */

function DateTimeRangePickerPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A period between two instants, each a date and a time: an outage, a booking, a closure over several days.
            The value is <InlineCode>{'{ from, to }'}</InlineCode>, two instants in UTC, each{' '}
            <InlineCode>null</InlineCode> while empty.
          </React.Fragment>
        )}
        imports={tsx`
          import { DateTimeRangePicker } from '@proedis/dates/date-time-range-picker';
          import type { DateTimeRange, DateTimeRangePickerLabels } from '@proedis/dates/date-time-range-picker';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Two ends, in order'}
          lead={(
            <React.Fragment>
              Each end is a <InlineCode>DateTimePicker</InlineCode>, named by <InlineCode>labels.start</InlineCode> and{' '}
              <InlineCode>labels.end</InlineCode>; the calendar of the end starts at the start. An end before the
              start is reported <InlineCode>order</InlineCode> on leaving the field, through{' '}
              <InlineCode>onValidityChange</InlineCode>, with the end and the part it is about.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The period is a <InlineCode>group</InlineCode> named by the label of the <InlineCode>Field</InlineCode>,
              each end a group named by its label, and the dash between them is drawn, never read. The ref is the
              date of the start.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'date-time-range-picker', part: 'The row of the two ends', attributes: [ 'data-size', 'data-block', 'data-invalid' ] },
              { slot: 'date-time-picker', part: 'An end', attributes: [ 'data-range-end' ] },
              { slot: 'date-time-range-picker-end', part: 'The dash and the end, which wrap together' },
              { slot: 'date-time-range-picker-separator', part: 'The dash between them' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={rangeProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'A period that crosses days'}>
              A closure from the 24th at 14:00 to the 26th at 8:00 needs both instants whole.
            </Guidance>
            <Guidance kind={'dont'} title={'A slot inside one day'}>
              The hours of a service on a day are a TimeRangePicker: two times, one day.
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

export const Route = createFileRoute('/dates/date-time-range-picker')({
  component: DateTimeRangePickerPage
});
