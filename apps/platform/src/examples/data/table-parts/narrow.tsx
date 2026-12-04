import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * The columns a narrow screen can do without leave first, said once on their header: the driver below
 * md, the vehicle below lg. Below md a column of its own takes their place, the crew in one line. The
 * total spans the columns on screen at every width. Drag the frame.
 */
export default function Example(): React.ReactNode {
  const stops = FEW_ROUNDS.reduce((total, round) => total + round.stops, 0);

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, fewer columns on a narrow screen'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'} width={96}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
            <Table.Column name={'crew'} hideFrom={'md'}>Crew</Table.Column>
            <Table.Column name={'driver'} hideBelow={'md'}>Driver</Table.Column>
            <Table.Column name={'vehicle'} hideBelow={'lg'}>Vehicle</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{`${round.driver.name}, ${round.vehicle}`}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell>{round.vehicle}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={5}>Total</Table.Cell>
            <Table.Cell>{stops}</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table>
    </Surface>
  );
}
