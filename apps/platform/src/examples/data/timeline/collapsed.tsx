import * as React from 'react';

import { Pencil } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Timeline } from '@proedis/ui/data/timeline';

import { periodOf } from './history';
import { MARKS } from './marks';

import type { Step } from './history';


const COLORS: Readonly<Record<Step['kind'], string>> = {
  service: '#10B981',
  repair : '#F59E0B',
  stop   : '#EF4444',
  new    : '#3B82F6'
};

const STATES: Readonly<Record<Step['kind'], string>> = {
  service: 'In service',
  repair : 'Under repair',
  stop   : 'Stopped',
  new    : 'Registered'
};

function step(id: string, kind: Step['kind'], from: string, to: string | undefined, name: string, notes?: string): Step {
  return { id, kind, from, to, state: STATES[kind], color: COLORS[kind], by: { name, initials: '' }, notes };
}

/** Eight steps of a crane that has seen the workshop often: too many to read them all at once */
const LONG: readonly Step[] = [
  step('l8', 'service', '2026-12-09', undefined, 'Rossi Mario'),
  step('l7', 'repair', '2026-11-28', '2026-12-08', 'Bianchi Laura', 'Hydraulic arm replaced at the Chieri workshop.'),
  step('l6', 'service', '2026-09-14', '2026-11-27', 'Rossi Mario'),
  step('l5', 'stop', '2026-08-03', '2026-09-13', 'Verdi Paolo'),
  step('l4', 'service', '2026-06-22', '2026-08-02', 'Rossi Mario'),
  step('l3', 'repair', '2026-06-01', '2026-06-21', 'Bianchi Laura'),
  step('l2', 'service', '2026-03-02', '2026-05-31', 'Rossi Mario'),
  step('l1', 'new', '2026-02-15', '2026-03-01', 'Verdi Paolo', 'Delivered by the dealer, waiting for the plates.')
];


/**
 * Collapsed to the state it is in and the one it started from; the button shows the six between, and hides them
 * again. Every state can be edited
 */
export default function Example(): React.ReactNode {
  return (
    <Timeline
      aria-label={'States of GH-781-PL'}
      collapsible
      expandLabel={(hidden) => `Show ${hidden} more states`}
      collapseLabel={(hidden) => `Hide ${hidden} states`}
      className={'w-full max-w-md'}
    >
      {LONG.map((item) => (
        <Timeline.Event
          key={item.id}
          icon={MARKS[item.kind]}
          color={item.color}
          current={!item.to}
          actions={<IconButton size={'sm'} fill={'ghost'} label={`Edit ${item.state}`} icon={<Pencil />} />}
        >
          <Timeline.Title>{item.state}</Timeline.Title>
          <Timeline.Meta>
            <Timeline.Time dateTime={item.from}>{periodOf(item)}</Timeline.Time>
            <span>{item.by.name}</span>
          </Timeline.Meta>
          {item.notes && <Timeline.Description>{item.notes}</Timeline.Description>}
        </Timeline.Event>
      ))}
    </Timeline>
  );
}
