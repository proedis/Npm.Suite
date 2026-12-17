import * as React from 'react';

import { YearCalendar } from '@proedis/dates/year-calendar';
import { BadgeDot } from '@proedis/ui/display/badge-dot';
import { Cluster, Stack } from '@proedis/ui/layout';

import type { YearCalendarDayState, YearDayMeta } from '@proedis/dates/year-calendar';
import { holiday } from './holidays';


/** The kinds of a day of a crew, each with the colour saved on it */
const KINDS = {
  shift   : { name: 'Shift', color: '#2563EB' },
  training: { name: 'Training', color: '#F59E0B' },
  leave   : { name: 'Leave', color: '#16A34A' }
} as const;

type Kind = keyof typeof KINDS;

/** What each day of the first quarter holds, from the data */
const PLAN: Readonly<Record<string, Kind>> = Object.fromEntries([
  ...[ '01-04', '01-05', '01-11', '01-12', '01-18', '01-19', '02-01', '02-02', '02-15', '02-16', '03-01', '03-02' ]
    .map((day) => [ `2027-${day}`, 'shift' as Kind ]),
  ...[ '01-21', '02-18', '03-18' ].map((day) => [ `2027-${day}`, 'training' as Kind ]),
  ...[ '02-22', '02-23', '02-24', '02-25', '02-26' ].map((day) => [ `2027-${day}`, 'leave' as Kind ])
]);

/** A planned day takes the colour of its kind and its name; a holiday stays muted */
function meta(day: string): YearDayMeta | undefined {
  const kind = PLAN[day];

  return kind === undefined ? holiday(day) : { color: KINDS[kind].color, hint: KINDS[kind].name };
}

/** The number, and a dot under a day with a training: the content of the cell, the cell the calendar's */
function drawDay(day: string, state: YearCalendarDayState): React.ReactNode {
  return (
    <Stack as={'span'} gap={0} align={'center'}>
      <span>{state.date}</span>
      {PLAN[day] === 'training' && <span aria-hidden={'true'} className={'size-1 rounded-full bg-current'} />}
    </Stack>
  );
}


/**
 * A press on a day chooses nothing: it does what the caller decides, here showing what the day holds, and
 * a drag across days (or Shift) hands over the whole stretch, to plan them at once. The colours come from
 * the data, as a hex, and `renderDay` draws a dot under the days of training.
 */
export default function Example(): React.ReactNode {
  const [ pressed, setPressed ] = React.useState<string>();
  const [ stretch, setStretch ] = React.useState<string[]>([]);

  const kind = pressed === undefined ? undefined : PLAN[pressed];

  return (
    <Stack gap={3} className={'w-full'}>
      <YearCalendar
        aria-label={'The plan of the crew'}
        locale={'en-GB'}
        defaultYear={2027}
        dayMeta={meta}
        renderDay={drawDay}
        onDayPress={(day) => {
          setPressed(day);
          setStretch([]);
        }}
        onDaysPress={(days) => {
          setPressed(undefined);
          setStretch(days);
        }}
        labels={{ previousYear: 'Previous year', nextYear: 'Next year' }}
      />
      <Cluster as={'ul'} gap={'md'} aria-label={'Legend'} className={'text-sm'}>
        {(Object.keys(KINDS) as Kind[]).map((key) => (
          <Cluster as={'li'} key={key} gap={'xs'} align={'center'}>
            <BadgeDot color={KINDS[key].color} />
            {KINDS[key].name}
          </Cluster>
        ))}
      </Cluster>
      <p className={'text-sm text-muted-foreground'}>
        {stretch.length > 0
          ? <React.Fragment>Stretch: <code className={'font-mono text-foreground'}>{stretch.length} days, {stretch[0]} to {stretch.at(-1)}</code></React.Fragment>
          : <React.Fragment>Pressed: <code className={'font-mono text-foreground'}>{pressed ?? 'nothing yet'}</code></React.Fragment>}
        {pressed !== undefined && `, ${kind === undefined ? 'nothing planned' : KINDS[kind].name}`}
      </p>
    </Stack>
  );
}
