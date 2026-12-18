import * as React from 'react';

import { createFileRoute } from '@tanstack/react-router';

import periodProps from 'virtual:ui-props/ResourceCalendarPeriod';
import resourceCalendarProps from 'virtual:ui-props/StrictResourceCalendarProps';
import themeDoc from 'virtual:ui-theme/dates/resource-calendar';
import { CodeBlock } from '@/docs/CodeBlock';
import { Customization } from '@/docs/Customization';
import { Example } from '@/docs/Example';
import { Guidance, GuidanceGrid } from '@/docs/Guidance';
import { InlineCode } from '@/docs/InlineCode';
import { PageBody, PageHeader, Prose, Section, SubSection } from '@/docs/Page';
import { css, tsx } from '@/docs/snippet';
import { SlotsInspector } from '@/docs/SlotsInspector';
import { DocTable, PropsTable } from '@/docs/Tables';
import basic from '@/examples/dates/resource-calendar/basic.tsx?example';
import labels from '@/examples/dates/resource-calendar/labels.ts?source';
import states from '@/examples/dates/resource-calendar/states.tsx?example';
import week from '@/examples/dates/resource-calendar/week.tsx?example';
import { pageAt } from '@/nav';


/* --------
 * Constants Definition
 * -------- */

const PAGE = pageAt('/dates/resource-calendar');


/* --------
 * Page
 * -------- */

function ResourceCalendarPage(): React.ReactNode {
  return (
    <React.Fragment>
      <PageHeader
        page={PAGE}
        lead={(
          <React.Fragment>
            Who is away, which vehicle is busy: the periods of many resources across weeks or months, a row per
            resource and a column per day. A period is a coloured bar, open ones included; a press on it opens it,
            a press on an empty day creates one there.
          </React.Fragment>
        )}
        imports={tsx`
          import { ResourceCalendar } from '@proedis/dates/resource-calendar';
          import type { ResourceCalendarLabels, ResourceCalendarPeriod } from '@proedis/dates/resource-calendar';
        `}
      />

      <PageBody>
        <Example of={basic} align={'stretch'} />

        <Section
          title={'Rows and periods'}
          lead={(
            <React.Fragment>
              <InlineCode>resources</InlineCode> are your records, in the order you want them, each with an{' '}
              <InlineCode>id</InlineCode>; <InlineCode>periods</InlineCode> point at them by{' '}
              <InlineCode>resourceId</InlineCode>. Both are generic, so the renders read your fields typed.
            </React.Fragment>
          )}
        >
          <Prose>
            <p>
              <InlineCode>resourceLabel</InlineCode> gives the name of a row as text, which every day of the row is named
              by, and which is its head unless <InlineCode>renderResource</InlineCode> draws one: a person, a vehicle
              with its icon.
              Filters, the order and the reading of the periods stay yours: the calendar draws what it is handed.
            </p>
            <p>
              A period takes a <InlineCode>start</InlineCode> and an <InlineCode>end</InlineCode>, a day or an instant
              of an API, read in local time. It covers every day it touches, even in part, so an absence from 14:00
              fills its day; an end at midnight sharp closes the day before. No <InlineCode>end</InlineCode>, or{' '}
              <InlineCode>null</InlineCode>, is a period still open: it runs to the last day shown and fades. One that
              begins or ends beyond the days shown loses its corner on that side.
            </p>
          </Prose>
          <DocTable
            head={[ 'In a period', 'What it does', 'Reported as' ]}
            rows={[
              [ <InlineCode key={'k'}>label</InlineCode>, 'drawn in the bar, and added to the name of each day it covers', '' ],
              [ <InlineCode key={'k'}>tone</InlineCode>, 'the soft fill of a tone of the package; primary by default', <InlineCode key={'a'}>data-tone</InlineCode> ],
              [ <InlineCode key={'k'}>color</InlineCode>, 'the soft fill of a colour from the data, a hex, winning over the tone', <InlineCode key={'a'}>data-color</InlineCode> ],
              [ <InlineCode key={'k'}>end</InlineCode>, 'left out or null: open, faded at the end', <InlineCode key={'a'}>data-open</InlineCode> ]
            ]}
          />
          <Prose>
            <p>
              <InlineCode>renderPeriod</InlineCode> draws the content of a bar in place of its label, told how many days
              it shows and whether it is cut or open; the bar stays the calendar’s.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Weeks, months and lanes'}
          lead={(
            <React.Fragment>
              <InlineCode>span</InlineCode> says how much is shown and how far the arrows move:{' '}
              <InlineCode>{'{ months: 1 }'}</InlineCode> by default, <InlineCode>{'{ weeks: 1 }'}</InlineCode> for a week
              of Planning. Today shows the span holding today, from the start of its week or month.
            </React.Fragment>
          )}
        >
          <Example of={week} align={'stretch'} />
          <Prose>
            <p>
              Two periods of a row that share a day go into two lanes, and the row grows; the earlier and longer take
              the top. <InlineCode>from</InlineCode> controls the first day shown, any day; one that is not a date shows
              the span of today. <InlineCode>onRangeChange</InlineCode> tells you the days shown, once when the calendar
              opens and after every move, a new <InlineCode>span</InlineCode> included, to read their periods from the
              server; <InlineCode>resourceCalendarRange({'{ span, locale }'})</InlineCode> computes the first ones
              before the calendar exists, to start reading sooner. A new kind of span shows the one holding the
              first day shown, from its start. <InlineCode>dayMeta</InlineCode> marks a day for every row, a holiday{' '}
              <InlineCode>muted</InlineCode> with its name as <InlineCode>hint</InlineCode>, as on the month calendar.
            </p>
          </Prose>
        </Section>

        <Section
          title={'Presses'}
          lead={(
            <React.Fragment>
              <InlineCode>onPeriodPress</InlineCode> receives the period pressed, <InlineCode>onDayPress</InlineCode>{' '}
              the resource and the day of an empty day: open an absence, create one there.
            </React.Fragment>
          )}
        >
          <Prose>
            <p>
              The bars let the pointer through to the days under them, so a press always lands on a day of a row:
              the lane under the pointer says which of its periods it meant, and a day no period covers is a press
              on the day. Enter and Space press the period in the top lane of the day, or the day. The event is the
              click or the key, with its modifiers to read. Without either handler the calendar only shows.
            </p>
          </Prose>
          <CodeBlock snippet={labels} title={labels.file} />
        </Section>

        <Section
          title={'Loading, empty, height'}
          lead={(
            <React.Fragment>
              <InlineCode>loading</InlineCode> shows rows of skeleton and announces <InlineCode>loadingLabel</InlineCode>,
              required with it; <InlineCode>empty</InlineCode> stands in place of the grid when there is no resource.
            </React.Fragment>
          )}
        >
          <Example of={states} align={'stretch'} />
          <Prose>
            <p>
              The grid scrolls inside its frame, the heads of the rows and of the days staying in place. Give the
              root a height, a <InlineCode>max-h-96</InlineCode> or the rest of a page, and many rows stay in view.
            </p>
          </Prose>
        </Section>

        <Section title={'Accessibility'}>
          <Prose>
            <p>
              The calendar is a grid named by its <InlineCode>aria-label</InlineCode>, required by the type: a row
              per resource with its head, a cell per day named by the resource, the date, its hint and its periods
              (“Giulia Ferraris, Monday 4 January 2027, Holiday”). The bars are drawn for the eye only: what they say
              is in the name of their days. One Tab stop.
            </p>
          </Prose>
          <DocTable
            head={[ 'Key', 'What it does' ]}
            rows={[
              [ <InlineCode key={'k'}>Arrows</InlineCode>, 'Move by a day or a row; at the edges, into the span before or after.' ],
              [ <InlineCode key={'k'}>Home</InlineCode>, 'The first day shown of the row; with Ctrl, of the first row. End, the last.' ],
              [ <InlineCode key={'k'}>Page Up</InlineCode>, 'The span before, on the same row. Page Down, the span after.' ],
              [ <InlineCode key={'k'}>Enter</InlineCode>, 'Presses the period in the top lane of the day, or the empty day. Space does the same.' ]
            ]}
          />
        </Section>

        <Customization theme={themeDoc} name={PAGE.title}>
          <Prose>
            <p>
              Two widths are variables of their own, read inline since the count of days is the data’s:{' '}
              <InlineCode>--resource-calendar-header-width</InlineCode>, the column of the heads,{' '}
              <InlineCode>min(12rem, 40vw)</InlineCode> by default, and <InlineCode>--resource-calendar-day-width</InlineCode>,
              a day, 2.5rem.
            </p>
            <p>
              The heads that stay in place paint the <InlineCode>--background</InlineCode> of the page, so the days
              scroll under them: inside a card, declare the card’s colour as <InlineCode>--background</InlineCode> on{' '}
              <InlineCode>[data-slot=resource-calendar]</InlineCode>. The height of a row comes from its bars and days,
              reached through <InlineCode>[data-slot=resource-calendar-period]</InlineCode> and{' '}
              <InlineCode>[data-slot=resource-calendar-cell]</InlineCode> for a denser grid.
            </p>
          </Prose>
          <CodeBlock
            title={'app.css'}
            snippet={css`
              :root {
                --resource-calendar-header-width: 16rem;
                --resource-calendar-day-width: 2rem;
              }
            `}
          />
        </Customization>

        <Section title={'Slots and data attributes'}>
          <SlotsInspector of={basic}
            rows={[
              { slot: 'resource-calendar', part: 'The root', attributes: [ 'data-span', 'data-from', 'data-loading' ] },
              { slot: 'resource-calendar-toolbar', part: 'The arrows, Today and the days shown' },
              { slot: 'resource-calendar-title', part: 'The days shown, in words' },
              { slot: 'resource-calendar-scroller', part: 'The frame that scrolls' },
              { slot: 'resource-calendar-grid', part: 'The grid' },
              { slot: 'resource-calendar-head', part: 'The row of the months and the days' },
              { slot: 'resource-calendar-month', part: 'A month, over its days', attributes: [ 'data-month' ] },
              { slot: 'resource-calendar-day', part: 'The head of a day', attributes: [ 'data-day', 'data-today', 'data-weekend', 'data-muted' ] },
              { slot: 'resource-calendar-row', part: 'A resource', attributes: [ 'data-resource', 'data-lanes' ] },
              { slot: 'resource-calendar-resource', part: 'The head of a row' },
              { slot: 'resource-calendar-cell', part: 'A day of a resource', attributes: [ 'data-day', 'data-today', 'data-weekend', 'data-muted', 'data-covered', 'data-pressable' ] },
              { slot: 'resource-calendar-period', part: 'A bar', attributes: [ 'data-period', 'data-tone', 'data-color', 'data-open', 'data-clipped-start', 'data-clipped-end', 'data-custom' ] },
              { slot: 'resource-calendar-loading', part: 'The skeleton (the third example)' },
              { slot: 'resource-calendar-empty', part: 'In place of the grid with no resource (the third example)' }
            ]}
          />
          <Prose>
            <p>
              The rest: <InlineCode>resource-calendar-nav</InlineCode>, <InlineCode>resource-calendar-previous</InlineCode>,{' '}
              <InlineCode>resource-calendar-today</InlineCode>, <InlineCode>resource-calendar-next</InlineCode>,{' '}
              <InlineCode>resource-calendar-corner</InlineCode>, <InlineCode>resource-calendar-month-name</InlineCode>,{' '}
              <InlineCode>resource-calendar-weekday</InlineCode>, <InlineCode>resource-calendar-date</InlineCode>,{' '}
              <InlineCode>resource-calendar-period-label</InlineCode>, <InlineCode>resource-calendar-skeleton</InlineCode> and{' '}
              <InlineCode>resource-calendar-skeleton-head</InlineCode>, and <InlineCode>resource-calendar-resource-label</InlineCode>{' '}
              in the head of a row when <InlineCode>renderResource</InlineCode> draws nothing.
            </p>
          </Prose>
        </Section>

        <Section title={'API'}>
          <SubSection title={'ResourceCalendar'} id={'api-resource-calendar'}>
            <PropsTable
              props={resourceCalendarProps}
              rest={(
                <React.Fragment>
                  <InlineCode>aria-label</InlineCode> or <InlineCode>aria-labelledby</InlineCode>, required, name the grid;{' '}
                  <InlineCode>loading</InlineCode> with its <InlineCode>loadingLabel</InlineCode>. Every other prop of a{' '}
                  <InlineCode>{'<div>'}</InlineCode> reaches the root.
                </React.Fragment>
              )}
            />
          </SubSection>
          <SubSection title={'ResourceCalendarPeriod'} id={'api-resource-calendar-period'}>
            <PropsTable props={periodProps} />
          </SubSection>
        </Section>

        <Section title={'Guidelines'}>
          <GuidanceGrid>
            <Guidance kind={'do'} title={'Read the days shown'}>
              Ask the server for the periods of <InlineCode>onRangeChange</InlineCode>, and keep the open ones that began
              before: they still cover the days shown.
            </Guidance>
            <Guidance kind={'dont'} title={'One resource'}>
              The days of one person are a <InlineCode>YearCalendar</InlineCode> or a list: the rows are for comparing.
            </Guidance>
            <Guidance kind={'do'} title={'Name what a colour means'}>
              A legend near the calendar, and a <InlineCode>label</InlineCode> on every period: a colour alone says
              nothing to who cannot see it.
            </Guidance>
            <Guidance kind={'dont'} title={'Write sentences in a bar'}>
              A bar of one day is 2.5rem wide. Its details go in what a press opens.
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

export const Route = createFileRoute('/dates/resource-calendar')({
  component: ResourceCalendarPage
});
