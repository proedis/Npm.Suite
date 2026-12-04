import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { ROUNDS } from '../fixtures';


const ROWS = ROUNDS.slice(0, 30);

/**
 * A table wider and taller than its card: the code and the district stay at the start, the stops at the
 * end, the headers above the rows. Scroll it both ways: a shade marks the side something is under.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds of the month'} stickyHeader maxHeight={'20rem'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'} width={96} pinned={'start'}>Round</Table.Column>
            <Table.Column name={'district'} width={160} pinned={'start'}>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'vehicle'}>Vehicle</Table.Column>
            <Table.Column name={'scheduled'}>Scheduled</Table.Column>
            <Table.Column name={'distance'} align={'end'}>Distance</Table.Column>
            <Table.Column name={'weight'} align={'end'}>Collected</Table.Column>
            <Table.Column name={'stops'} width={80} align={'end'} pinned={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {ROWS.map((round) => (
            <Table.Row key={round.id} tone={round.status === 'late' ? 'warning' : 'default'}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell>{round.vehicle}</Table.Cell>
              <Table.Cell>{round.scheduledAt}</Table.Cell>
              <Table.Cell>{`${round.distanceKm} km`}</Table.Cell>
              <Table.Cell>{`${round.weightKg} kg`}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
