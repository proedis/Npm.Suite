import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import type { TableRowTone } from '@proedis/ui/data/table';
import { FEW_ROUNDS } from './rows';


/** The tones of a row, each one after a row with none */
const TONES: readonly TableRowTone[] = [ 'success', 'default', 'warning', 'default', 'destructive' ];

/** A row takes the soft colour of its tone: here a round closed, one late, one that failed */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'overflow-hidden'}>
      <Table caption={'Rounds and the tone of their rows'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'tone'}>Tone</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {FEW_ROUNDS.slice(0, TONES.length).map((round, index) => (
            <Table.Row key={round.id} tone={TONES[index]}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell className={'font-mono'}>{TONES[index]}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
