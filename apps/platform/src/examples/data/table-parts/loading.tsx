import * as React from 'react';

import { Route } from 'lucide-react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { EmptyState } from '@proedis/ui/feedback/empty-state';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from './rows';


type State = 'loading' | 'empty' | 'rows';

/**
 * The two states a table draws in its body: the rows of a first load, and the one row of an empty list.
 * Neither is told how many columns there are: the headers said it.
 */
export default function Example(): React.ReactNode {
  const [ state, setState ] = React.useState<State>('loading');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <SegmentedControl aria-label={'State'} size={'sm'} value={state} onValueChange={(value) => setState(value as State)}>
        <SegmentedControl.Item value={'loading'}>Loading</SegmentedControl.Item>
        <SegmentedControl.Item value={'empty'}>Empty</SegmentedControl.Item>
        <SegmentedControl.Item value={'rows'}>Rows</SegmentedControl.Item>
      </SegmentedControl>

      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds of today'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'driver'}>Driver</Table.Column>
              <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body busy={state === 'loading'}>
            {state === 'loading' && <Table.SkeletonRows rows={4} />}
            {state === 'empty' && (
              <Table.Empty>
                <EmptyState size={'panel'}>
                  <EmptyState.Icon><Route /></EmptyState.Icon>
                  <EmptyState.Title>No rounds today</EmptyState.Title>
                  <EmptyState.Description>The plan of the day has not been published yet.</EmptyState.Description>
                </EmptyState>
              </Table.Empty>
            )}
            {state === 'rows' && FEW_ROUNDS.slice(0, 4).map((round) => (
              <Table.Row key={round.id}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
                <Table.Cell>{round.stops}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
