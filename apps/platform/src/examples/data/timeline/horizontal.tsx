import * as React from 'react';

import { Timeline } from '@proedis/ui/data/timeline';

import { periodOf, STEPS } from './history';
import { MARKS } from './marks';


/** The same steps across, the oldest first as a line read left to right: a few fill the row, many scroll */
export default function Example(): React.ReactNode {
  const steps = STEPS.slice().reverse();

  return (
    <Timeline aria-label={'States of FT-234-KL'} orientation={'horizontal'} className={'w-full'}>
      {steps.map((step) => (
        <Timeline.Event key={step.id} icon={MARKS[step.kind]} color={step.color} current={!step.to}>
          <Timeline.Title>{step.state}</Timeline.Title>
          <Timeline.Meta>
            <Timeline.Time dateTime={step.from}>{periodOf(step)}</Timeline.Time>
          </Timeline.Meta>
          {step.notes && <Timeline.Description>{step.notes}</Timeline.Description>}
        </Timeline.Event>
      ))}
    </Timeline>
  );
}
