import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import yearCalendarProps from 'virtual:ui-props/StrictYearCalendarProps';
import themeDoc from 'virtual:ui-theme/dates/year-calendar';
import { Callout } from '@/docs/Callout';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { css, tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/year-calendar/basic.tsx?example';
import labels from '@/examples/dates/year-calendar/labels.ts?source';
import press from '@/examples/dates/year-calendar/press.tsx?example';
import states from '@/examples/dates/year-calendar/states.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/year-calendar');


/* --------
 * Page
 * -------- */

function YearCalendarPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            A whole year at a glance, month by month. Its days are chosen, a list of ISO days that a form saves, or
            pressed, each press doing what you decide. A day takes a colour, a tone of the package or one from the
            data, and its content can be drawn by you.
          </React.Fragment>
        )}
        imports={tsx`
          import { YearCalendar } from '@proedis/dates/year-calendar';
          import type { YearCalendarSelectionLabels, YearCalendarDayState, YearDayMeta } from '@proedis/dates/year-calendar';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Days chosen'}
          lead={(
            <React.Fragment>
              With <InlineCode>value</InlineCode> and <InlineCode>onValueChange</InlineCode>, or neither, a press adds a
              day or takes it out. A drag across days does the same to the whole stretch, the way the first day goes,
              and so does Shift from the last day pressed, the way the pressed day goes. The value is a{' '}
              <InlineCode>string[]</InlineCode> of ISO days, in order, across years too: the
              year shown is only a view of it.
            </React.Fragment>
          )}
        >
          <CodeBlock snippet={labels} title={labels.file} />
          <Prose>
            <p>
              <InlineCode>labels.count</InlineCode> writes the count of the days chosen in the year shown, in the header,
              and a screen reader hears it after every change; <InlineCode>labels.monthCount</InlineCode>, left out by
              default, writes a count beside the name of each month. Bound to a form it is a list, as{' '}
              <InlineCode>TagsInput</InlineCode>: <InlineCode>[]</InlineCode> while empty, and{' '}
              <InlineCode>.min(1)</InlineCode> in the schema makes it required. <InlineCode>name</InlineCode> submits
              every day under that name, one hidden input each.
            </p>
          </Prose>
          <Callout tone={'note'} title={'The rule stays yours'}>
            “Every Monday and Thursday” is not a prop: compute the days, hand them over as the value, and the person
            touches them up from there. The calendar knows days, not rules.
          </Callout>
        </Section>

        <Section
          title={'Days pressed'}
          lead={(
            <React.Fragment>
              <InlineCode>onDayPress</InlineCode> takes the place of the value: a press chooses nothing and calls you with
              the day and its event, to open what happens on it, go to a page, filter a list.{' '}
              <InlineCode>onDaysPress</InlineCode> receives a stretch, the days dragged across or reached with Shift, in
              order and without the unavailable ones, to plan them at once. The type takes the value or these, never
              both.
            </React.Fragment>
          )}
        >
          <Example of={press} align={'stretch'} />
          <Prose>
            <p>
              A drag starts at once with a mouse or a pen. Under a finger it starts after a hold of 250ms, so a swipe
              still scrolls the page; once it starts, the page stays still until the finger lifts. The days crossed
              are ringed, reported as <InlineCode>data-in-stretch</InlineCode>, and Esc drops the stretch. A press that
              never leaves its day is a plain press.
            </p>
            <p>
              The event is the click, or the key for Enter and Space, so its <InlineCode>shiftKey</InlineCode>,{' '}
              <InlineCode>metaKey</InlineCode> and <InlineCode>ctrlKey</InlineCode> are there to read. With no label
              of a field around it, the calendar takes an <InlineCode>aria-label</InlineCode>.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Colours and content'}
          lead={(
            <React.Fragment>
              <InlineCode>dayMeta</InlineCode> says what a day is besides its number, and <InlineCode>renderDay</InlineCode>{' '}
              draws it.
            </React.Fragment>
          )}
        >
          <DocTable
            head={[ 'In dayMeta', 'What it does', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'k'}>tone</InlineCode>, 'the soft fill of a tone of the package: success, warning, info…', <InlineCode key={'a'}>data-tone</InlineCode> ],
              [ <InlineCode key={'k'}>color</InlineCode>, 'the soft fill of a colour from the data, a hex, its ink mixed to stay readable; it wins over the tone', <React.Fragment key={'a'}><InlineCode>data-tone=&quot;color&quot;</InlineCode> and <InlineCode>data-color</InlineCode></React.Fragment> ],
              [ <InlineCode key={'k'}>muted</InlineCode>, 'the quiet ink, as a holiday', <InlineCode key={'a'}>data-muted</InlineCode> ],
              [ <InlineCode key={'k'}>hint</InlineCode>, 'a name, shown under the pointer and added to the name of the day', '' ]
            ]}
          />
          <Prose>
            <p>
              A day chosen stays in the primary whatever its colour, so the choice reads over any fill. A day with a
              colour keeps it under the pointer and takes a ring of its ink. <InlineCode>renderDay</InlineCode> replaces
              the number with your content and is told the state of the day (its number, chosen, today, weekend,
              unavailable, its meta); the cell stays the calendar’s, with its button, its focus, its keys and its name,
              and it is about 32px square, so a dot or a short count fits, a sentence does not.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Limits and states'}
          lead={(
            <React.Fragment>
              <InlineCode>min</InlineCode> and <InlineCode>max</InlineCode> are included and stop the arrows at their
              years; <InlineCode>isDateUnavailable</InlineCode> crosses days out, still reached by the keyboard.
              Read only, the days are reached and none changes; disabled, none is reached.
            </React.Fragment>
          )}
        >
          <Example of={states} align={'stretch'} />
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The calendar is a group named by its field, and each month a grid named by its month, multiselectable
              when days are chosen, each day a button named by its date in full and its hint. The year has one Tab
              stop, and the arrows run across the months and the years.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Arrows</InlineCode>, 'Move by a day or a week, from one month to the next, and into the next year.' ],
              [ <InlineCode key={'k'}>Home</InlineCode>, 'The first day of the week. End, the last.' ],
              [ <InlineCode key={'k'}>Page Up</InlineCode>, 'The month before; with Shift, the year before. Page Down goes forward.' ],
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'Presses the day: chooses it or takes it out, or calls onDayPress. Space does the same.' ],
              [ <InlineCode key={'k'}>Shift Enter</InlineCode>, 'Chooses or takes out every day from the last one pressed, or hands them to onDaysPress.' ],
              [ <InlineCode key={'k'}>Esc</InlineCode>, 'During a drag, drops the stretch.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title}>
          <Prose>
            <p>
              The months wrap by the width of the calendar: a month is at least{' '}
              <InlineCode>--year-calendar-month-width</InlineCode> wide, 14rem by default, seven days of 32px. Widen it
              with the days, when a theme makes them larger through <InlineCode>[data-slot=year-calendar-day]</InlineCode>.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --year-calendar-month-width: 16rem;
              }
            `}
          />
        </Customization>

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'year-calendar', part: 'The root, a group', attributes: [ 'data-mode', 'data-year', 'data-readonly', 'data-disabled', 'data-invalid', 'data-stretching' ] },
              { slot: 'year-calendar-header', part: 'The arrows, the year and the count' },
              { slot: 'year-calendar-title', part: 'The year shown' },
              { slot: 'year-calendar-count', part: 'The count of the days chosen' },
              { slot: 'year-calendar-months', part: 'The grid of the twelve months' },
              { slot: 'year-calendar-month', part: 'A month', attributes: [ 'data-month' ] },
              { slot: 'year-calendar-month-name', part: 'The name of a month' },
              { slot: 'year-calendar-month-count', part: 'The count of a month' },
              { slot: 'year-calendar-grid', part: 'The days of a month, a grid' },
              { slot: 'year-calendar-day', part: 'A day', attributes: [ 'data-day', 'data-selected', 'data-today', 'data-weekend', 'data-muted', 'data-unavailable', 'data-tone', 'data-color', 'data-custom', 'data-in-stretch' ] }
            ]}
          />
          <Prose>
            <p>
              The rest: <InlineCode>year-calendar-nav</InlineCode>, <InlineCode>year-calendar-previous</InlineCode>,{' '}
              <InlineCode>year-calendar-next</InlineCode>, <InlineCode>year-calendar-month-header</InlineCode>,{' '}
              <InlineCode>year-calendar-weekdays</InlineCode>, <InlineCode>year-calendar-weekday</InlineCode>,{' '}
              <InlineCode>year-calendar-week</InlineCode> and <InlineCode>year-calendar-cell</InlineCode>.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'YearCalendar'} id={'api-year-calendar'}>
            <PropsTable
              props={yearCalendarProps}
              rest={(
                <React.Fragment>
                  Every other prop of a <InlineCode>{'<div>'}</InlineCode> reaches the root, an{' '}
                  <InlineCode>aria-label</InlineCode> among them; the <InlineCode>ref</InlineCode> reaches the day that
                  holds the focus.
                </React.Fragment>
              )}
            />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Generate, then touch up'}>
              Compute the days of a rule and hand them over; a person fixes the exceptions with a press.
            </Guidance>
            <Guidance kind={'dont'} title={'A year for one date'}>
              One day is a <InlineCode>DatePicker</InlineCode>, a period a <InlineCode>RangeDatePicker</InlineCode>.
              The year is for many days, scattered.
            </Guidance>
            <Guidance kind={'do'} title={'Name what a colour means'}>
              A <InlineCode>hint</InlineCode> on a coloured day, and a legend near the calendar: a colour alone says
              nothing to who cannot see it.
            </Guidance>
            <Guidance kind={'dont'} title={'Write sentences in a day'}>
              <InlineCode>renderDay</InlineCode> has 32px: a dot, a number, an icon. What happens on a day goes in what
              a press opens.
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

export const Route = createFileRoute('/dates/year-calendar')({
  component: YearCalendarPage
});
