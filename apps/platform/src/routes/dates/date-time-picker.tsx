import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import dateTimePickerProps from 'virtual:ui-props/StrictDateTimePickerProps';
import themeDoc from 'virtual:ui-theme/dates/date-time-picker';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section } from '@/docs/Page';
import { tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/date-time-picker/basic.tsx?example';
import labels from '@/examples/dates/date-time-picker/labels.ts?source';
import states from '@/examples/dates/date-time-picker/states.tsx?example';
import validity from '@/examples/dates/date-time-picker/validity.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/date-time-picker');


/* --------
 * Page
 * -------- */

function DateTimePickerPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            An instant, a date and a time side by side: the start of a shift, the moment of a pickup. The value is
            the instant in UTC an API sends and reads, <InlineCode>&quot;2026-12-01T07:30:00.000Z&quot;</InlineCode>;
            on screen, the date and the time of the browser&apos;s time zone.
          </React.Fragment>
        )}
        imports={tsx`
          import { DateTimePicker } from '@proedis/dates/date-time-picker';
          import type { DateTimePickerLabels, DateTimeValidity } from '@proedis/dates/date-time-picker';
        `}
      />

      <PageBody>
        <Example of={basic} />

        <Section
          title={'Two pickers, one value'}
          lead={(
            <React.Fragment>
              The date is a <InlineCode>DatePicker</InlineCode> and the time a <InlineCode>TimeInput</InlineCode>, each
              with its own calendar and list, and the row wraps when it is too narrow. Their texts are the ones they
              already take, passed once for both.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'Half an instant'}
          lead={(
            <React.Fragment>
              The value is <InlineCode>null</InlineCode> while either part is empty. A date picked alone takes{' '}
              <InlineCode>defaultTime</InlineCode>, <InlineCode>00:00</InlineCode> unless given, so the instant is
              whole at once; a time without its date, or a time emptied, is reported{' '}
              <InlineCode>incomplete</InlineCode> on leaving the field. <InlineCode>min</InlineCode> and{' '}
              <InlineCode>max</InlineCode> are instants: they limit the days of the calendar and the times of the first
              and the last day.
            </React.Fragment>
          )}
        >
          <Example of={validity} />
        </Section>

        <Section title={'States and sizes'} lead={'Every state reaches both parts.'}>
          <Example of={states} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The two parts sit in a <InlineCode>group</InlineCode> named by the label of the{' '}
              <InlineCode>Field</InlineCode>, and each keeps the keyboard of its own page: the date of the DatePicker,
              the segments of the TimeInput. The ref is the text of the date, the element a form focuses on an error,
              and the field reports its blur only when the focus leaves both parts and their panels.
            </p>
          </Prose>
        </Section>

        <Customization theme={themeDoc} name={PAGE.title} />

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'date-time-picker', part: 'The row of the two parts', attributes: [ 'data-size', 'data-block', 'data-invalid' ] },
              { slot: 'date-picker', part: 'The date, with the slots of a DatePicker' },
              { slot: 'time-input', part: 'The time, with the slots of a TimeInput' }
            ]}
          />
        </Section>

        <Section title={'API'}>
          <PropsTable props={dateTimePickerProps} />
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'The instant as the API sends it'}>
              Pass the DTO&apos;s string and send back the one you get: no conversion at the edge, so none to forget.
            </Guidance>
            <Guidance kind={'dont'} title={'A day, or a time of every day'}>
              A birthday is a DatePicker; an opening time, the same every day, is a TimeInput.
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

export const Route = createFileRoute('/dates/date-time-picker')({
  component: DateTimePickerPage
});
