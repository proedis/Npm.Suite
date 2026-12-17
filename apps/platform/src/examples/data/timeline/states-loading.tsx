import * as React from 'react';

import { History } from 'lucide-react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Timeline } from '@proedis/ui/data/timeline';
import { EmptyState } from '@proedis/ui/feedback/empty-state';
import { Stack } from '@proedis/ui/layout';

import { periodOf, STEPS } from './history';


type Shown = 'loading' | 'empty' | 'steps';


/** While the steps are read, three of skeleton; with none, the empty state the caller gives */
export default function Example(): React.ReactNode {
  const [ shown, setShown ] = React.useState<Shown>('loading');

  const steps = shown === 'steps' ? STEPS : [];

  return (
    <Stack gap={'lg'} className={'w-full max-w-md'}>
      <SegmentedControl aria-label={'What the timeline shows'} value={shown} onValueChange={(next) => setShown(next as Shown)} size={'sm'}>
        <SegmentedControl.Item value={'loading'}>Loading</SegmentedControl.Item>
        <SegmentedControl.Item value={'empty'}>Empty</SegmentedControl.Item>
        <SegmentedControl.Item value={'steps'}>Steps</SegmentedControl.Item>
      </SegmentedControl>

      <Timeline
        aria-label={'States of FT-234-KL'}
        loading={shown === 'loading'}
        loadingLabel={'Loading the states'}
        empty={(
          <EmptyState>
            <EmptyState.Icon><History /></EmptyState.Icon>
            <EmptyState.Title>No state yet</EmptyState.Title>
            <EmptyState.Description>The steps of the vehicle show here once one is recorded.</EmptyState.Description>
          </EmptyState>
        )}
      >
        {steps.map((step) => (
          <Timeline.Event key={step.id} color={step.color} current={!step.to}>
            <Timeline.Title>{step.state}</Timeline.Title>
            <Timeline.Meta>
              <Timeline.Time dateTime={step.from}>{periodOf(step)}</Timeline.Time>
            </Timeline.Meta>
          </Timeline.Event>
        ))}
      </Timeline>
    </Stack>
  );
}
