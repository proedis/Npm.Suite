import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * The columns a narrow screen can do without leave first: every cell of the column says so with
 * `hideBelow`, the header included. Drag the frame to watch them go.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, fewer columns on a narrow screen'}>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell>Round</Table.HeaderCell>
            <Table.HeaderCell>District</Table.HeaderCell>
            <Table.HeaderCell hideBelow={'md'}>Driver</Table.HeaderCell>
            <Table.HeaderCell hideBelow={'lg'}>Vehicle</Table.HeaderCell>
            <Table.HeaderCell align={'end'}>Stops</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell hideBelow={'md'}>{round.driver.name}</Table.Cell>
              <Table.Cell hideBelow={'lg'}>{round.vehicle}</Table.Cell>
              <Table.Cell align={'end'}>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
