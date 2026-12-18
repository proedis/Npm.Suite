import * as React from 'react';

import { CalendarX } from 'lucide-react';

import { ResourceCalendar } from '@proedis/dates/resource-calendar';
import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { EmptyState } from '@proedis/ui/feedback/empty-state';
import { Stack } from '@proedis/ui/layout';

import { ABSENCES, OPERATORS } from './absences';
import labels from './labels';


type State = 'loading' | 'empty' | 'many';


/** Loading, with rows of skeleton; no operator, with an empty state; and many rows in a frame of fixed height */
export default function Example(): React.ReactNode {
  const [ state, setState ] = React.useState<State>('loading');

  const many = Array.from({ length: 4 }, (_, round) => OPERATORS.map((operator) => ({
    ...operator,
    id: `${operator.id}-${round}`
  }))).flat();

  return (
    <Stack gap={'lg'} className={'w-full'}>
      <SegmentedControl aria-label={'State of the calendar'} value={state} onValueChange={(value) => setState(value as State)}>
        <SegmentedControl.Item value={'loading'}>Loading</SegmentedControl.Item>
        <SegmentedControl.Item value={'empty'}>No operators</SegmentedControl.Item>
        <SegmentedControl.Item value={'many'}>Many rows</SegmentedControl.Item>
      </SegmentedControl>

      <ResourceCalendar
        aria-label={'Absences'}
        className={'max-h-96'}
        locale={'en-GB'}
        resources={state === 'many' ? many : []}
        periods={state === 'many' ? ABSENCES.map((absence) => ({ ...absence, resourceId: `${absence.resourceId}-0` })) : []}
        renderResource={(operator) => <span className={'truncate text-sm'}>{operator.name}</span>}
        resourceLabel={(operator) => operator.name}
        loading={state === 'loading'}
        loadingLabel={'Loading the absences'}
        empty={(
          <EmptyState>
            <EmptyState.Icon><CalendarX /></EmptyState.Icon>
            <EmptyState.Title>No operators</EmptyState.Title>
            <EmptyState.Description>No operator matches the filters.</EmptyState.Description>
          </EmptyState>
        )}
        labels={labels}
      />
    </Stack>
  );
}
