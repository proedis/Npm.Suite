import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Avatar } from '@proedis/ui/display/person';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * Cells drawn from their props beside cells that are their value: the round with its district above and
 * its day under it, the driver with an avatar and the vehicle under the name, the distance with its unit
 * at the end. Each line ends in an ellipsis when its column is narrower than it.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'overflow-hidden'}>
      <Table caption={'Rounds, with the cells drawn from their props'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'round'}>Round</Table.Column>
            <Table.Column name={'driver'} grow>Driver</Table.Column>
            <Table.Column name={'distance'} align={'end'}>Distance</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell eyebrow={round.district} title={round.code} description={round.scheduledAt} />
              <Table.Cell
                leading={<Avatar {...round.driver.avatar} size={32} />}
                title={round.driver.name}
                description={round.vehicle}
              />
              <Table.Cell title={round.distanceKm} trailing={'km'} />
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
