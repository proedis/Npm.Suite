import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * A table that shows no header still declares its columns in one: hidden from the eye, read by a screen
 * reader, which announces every value with the name of its column.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds of the morning'}>
        <Table.Head visuallyHidden>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'}>District</Table.Column>
            <Table.Column name={'vehicle'}>Vehicle</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.slice(0, 3).map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.vehicle}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
