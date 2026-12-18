import * as React from 'react';

import dayjs from 'dayjs';

import { ResourceCalendar } from '@proedis/dates/resource-calendar';
import { Heading } from '@proedis/ui/display/heading';
import { IconBox } from '@proedis/ui/display/icon-box';
import { Item } from '@proedis/ui/display/item';
import { Stack } from '@proedis/ui/layout';

import type { ResourceCalendarPeriod } from '@proedis/dates/resource-calendar';
import type { Tone } from '@proedis/ui/core';


interface Vehicle {
  readonly id: string;
  readonly code: string;
  readonly kind: string;
  readonly color: string;
}

const VEHICLES: readonly Vehicle[] = [
  { id: 'v1', code: 'FG 482 KT', kind: 'Compactor', color: '#2563EB' },
  { id: 'v2', code: 'FG 517 LM', kind: 'Compactor', color: '#2563EB' },
  { id: 'v3', code: 'EZ 903 AB', kind: 'Street sweeper', color: '#F59E0B' },
  { id: 'v4', code: 'GA 120 CD', kind: 'Van', color: '#16A34A' }
];

/** A day of this week, from its first day in British English, Monday */
function day(offset: number): string {
  return dayjs().subtract((dayjs().day() + 6) % 7, 'day').add(offset, 'day').format('YYYY-MM-DD');
}

function shift(id: string, resourceId: string, label: string, start: number, end: number, tone?: Tone): ResourceCalendarPeriod {
  return { id, resourceId, label, start: day(start), end: day(end), tone };
}

/** Two rounds on the same day of a vehicle go into two lanes, and its row grows */
const SHIFTS: readonly ResourceCalendarPeriod[] = [
  shift('s1', 'v1', 'Round 14', 0, 2),
  shift('s2', 'v1', 'Round 15', 1, 1, 'info'),
  shift('s3', 'v1', 'Workshop', 4, 5, 'warning'),
  shift('s4', 'v2', 'Round 3', 0, 4),
  shift('s5', 'v3', 'Old town', 2, 3, 'success'),
  shift('s6', 'v3', 'Market', 3, 3, 'info'),
  shift('s7', 'v3', 'Stadium', 3, 4)
];

function drawVehicle(vehicle: Vehicle): React.ReactNode {
  return (
    <Item gap={2} align={'center'}>
      <Item.Icon>
        <IconBox size={'sm'} color={vehicle.color} initials={vehicle.kind.slice(0, 2)} aria-hidden />
      </Item.Icon>
      <Item.Heading size={'sm'}>
        <Heading.Title>{vehicle.code}</Heading.Title>
        <Heading.Description>{vehicle.kind}</Heading.Description>
      </Item.Heading>
    </Item>
  );
}


/**
 * A week of the vehicles of Planning: `span` of one week, the arrows moving a week at a time. A vehicle
 * with two rounds on one day draws them in two lanes, and a press on a lane opens its round.
 */
export default function Example(): React.ReactNode {
  const [ pressed, setPressed ] = React.useState<string>('nothing yet');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <ResourceCalendar
        aria-label={'The week of the vehicles'}
        locale={'en-GB'}
        span={{ weeks: 1 }}
        resources={VEHICLES}
        periods={SHIFTS}
        renderResource={drawVehicle}
        resourceLabel={(vehicle) => `${vehicle.code}, ${vehicle.kind}`}
        onPeriodPress={(round) => setPressed(round.label)}
        labels={{ previous: 'Previous week', next: 'Next week', today: 'This week', resources: 'Vehicles' }}
      />
      <p className={'text-sm text-muted-foreground'}>
        Pressed: <code className={'font-mono text-foreground'}>{pressed}</code>
      </p>
    </Stack>
  );
}
