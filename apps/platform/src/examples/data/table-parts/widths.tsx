import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS, NOTES } from './rows';


/**
 * Every way a column takes its width: fixed, its content, its content up to a limit, a share of what is
 * left. Drag the frame: the notes give way first, down to their floor, and then the table scrolls.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds with the notes of the operators'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'} width={96}>Round</Table.Column>
            <Table.Column name={'district'}>District</Table.Column>
            <Table.Column name={'notes'} grow minWidth={160}>Notes</Table.Column>
            <Table.Column name={'vehicle'} maxWidth={120}>Vehicle</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.map((round, index) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{NOTES[index]}</Table.Cell>
              <Table.Cell>{round.vehicle}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
