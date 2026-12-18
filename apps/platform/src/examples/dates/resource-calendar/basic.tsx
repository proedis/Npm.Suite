import * as React from 'react';

import { ResourceCalendar } from '@proedis/dates/resource-calendar';
import { BadgeDot } from '@proedis/ui/display/badge-dot';
import { Avatar } from '@proedis/ui/display/person';
import { Cluster, Stack } from '@proedis/ui/layout';

import type { DayMeta } from '@proedis/dates/calendar';
import { ABSENCES, CAUSES, OPERATORS } from './absences';
import labels from './labels';

import type { Absence, Cause, Operator } from './absences';


/** The public holidays of Italy, as month-day */
const HOLIDAYS: Readonly<Record<string, string>> = {
  '01-01': 'New Year’s Day',
  '01-06': 'Epiphany',
  '04-25': 'Liberation Day',
  '05-01': 'Labour Day',
  '06-02': 'Republic Day',
  '08-15': 'Assumption',
  '11-01': 'All Saints',
  '12-08': 'Immaculate Conception',
  '12-25': 'Christmas Day',
  '12-26': 'Saint Stephen'
};

function holiday(day: string): DayMeta | undefined {
  const name = HOLIDAYS[day.slice(5)];

  return name ? { muted: true, hint: name } : undefined;
}

function drawOperator(operator: Operator): React.ReactNode {
  return (
    <Stack direction={'horizontal'} gap={'sm'} align={'center'} className={'min-w-0 text-sm'}>
      <Avatar kind={'person'} name={operator.name} initials={operator.initials} size={24} decorative />
      <span className={'truncate'}>{operator.name}</span>
    </Stack>
  );
}


/**
 * The absences of a month, a row per operator, coloured by their cause. A press on an absence opens it, a
 * press on an empty day would create one there: here both are written under the calendar.
 */
export default function Example(): React.ReactNode {
  const [ pressed, setPressed ] = React.useState<string>('nothing yet');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <ResourceCalendar<Operator, Absence>
        aria-label={'Absences'}
        locale={'en-GB'}
        resources={OPERATORS}
        periods={ABSENCES}
        renderResource={drawOperator}
        resourceLabel={(operator) => operator.name}
        dayMeta={holiday}
        onPeriodPress={(absence) => setPressed(`${absence.label} ${absence.id}`)}
        onDayPress={({ resource, day }) => setPressed(`new absence for ${resource.name} on ${day}`)}
        labels={labels}
      />
      <Cluster as={'ul'} gap={'md'} aria-label={'Legend'} className={'text-sm'}>
        {(Object.keys(CAUSES) as Cause[]).map((cause) => (
          <Cluster as={'li'} key={cause} gap={'xs'} align={'center'}>
            <BadgeDot color={CAUSES[cause].color} />
            {CAUSES[cause].name}
          </Cluster>
        ))}
      </Cluster>
      <p className={'text-sm text-muted-foreground'}>
        Pressed: <code className={'font-mono text-foreground'}>{pressed}</code>
      </p>
    </Stack>
  );
}
