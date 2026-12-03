import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * The columns are declared once, by the headers: every cell belongs to the column at its position, and
 * reports its name as `data-column`.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Collection rounds'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'}>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round) => (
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
  );
}
