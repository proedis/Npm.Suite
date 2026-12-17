import * as React from 'react';

import { Pencil, Trash2 } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Timeline } from '@proedis/ui/data/timeline';
import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Person } from '@proedis/ui/display/person';
import { Surface } from '@proedis/ui/display/surface';

import { periodOf, STEPS } from './history';
import { MARKS } from './marks';


/**
 * The history of the states of a vehicle: the colour of each state from the data, the step that holds now
 * filled, and the commands the application allows. The only step is never removed, so the first one has none
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full max-w-lg'}>
      <Surface.Header>
        <Item.Heading>
          <Heading.Title as={'h3'} id={'vehicle-states'}>States of FT-234-KL</Heading.Title>
          <Heading.Description>The latest first</Heading.Description>
        </Item.Heading>
      </Surface.Header>
      <Surface.Section>
        <Timeline aria-labelledby={'vehicle-states'}>
          {STEPS.map((step, index) => (
            <Timeline.Event
              key={step.id}
              icon={MARKS[step.kind]}
              color={step.color}
              current={!step.to}
              actions={(
                <React.Fragment>
                  <IconButton size={'sm'} fill={'ghost'} label={`Edit ${step.state}`} icon={<Pencil />} />
                  {index < STEPS.length - 1 && (
                    <IconButton size={'sm'} fill={'ghost'} tone={'destructive'} label={`Remove ${step.state}`} icon={<Trash2 />} />
                  )}
                </React.Fragment>
              )}
            >
              <Timeline.Title>{step.state}</Timeline.Title>
              <Timeline.Meta>
                <Timeline.Time dateTime={step.from}>{periodOf(step)}</Timeline.Time>
                <Person avatar={{ kind: 'person', ...step.by }} name={step.by.name} />
              </Timeline.Meta>
              {step.notes && <Timeline.Description>{step.notes}</Timeline.Description>}
            </Timeline.Event>
          ))}
        </Timeline>
      </Surface.Section>
    </Surface>
  );
}
