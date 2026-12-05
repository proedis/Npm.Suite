import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import type { TableRowTone } from '@proedis/ui/data/table';
import { ROUNDS } from '../fixtures';


/** What a row of the example shows: a tone, a state, or nothing, each one after a row with none */
interface RowLook {
  readonly label: string;
  readonly tone?: TableRowTone;
  readonly selected?: boolean;
  readonly highlighted?: boolean;
  readonly disabled?: boolean;
}

const LOOKS: readonly RowLook[] = [
  { label: 'tone success', tone: 'success' },
  { label: 'none' },
  { label: 'tone warning', tone: 'warning' },
  { label: 'none' },
  { label: 'tone destructive', tone: 'destructive' },
  { label: 'none' },
  { label: 'selected', selected: true },
  { label: 'none' },
  { label: 'highlighted', highlighted: true },
  { label: 'none' },
  { label: 'disabled', disabled: true }
];

/**
 * The tones of a row and its states: the selection is the primary tone, the highlight half of it with a
 * mark, a disabled row the muted tone with the quiet ink. Each one frames itself in the ink of its fill.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'overflow-hidden'}>
      <Table caption={'Rounds, the tones and the states of their rows'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'look'}>Row</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {ROUNDS.slice(0, LOOKS.length).map((round, index) => {
            const { label, ...look } = LOOKS[index] as RowLook;

            return (
              <Table.Row key={round.id} {...look}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
                <Table.Cell className={'font-mono'}>{label}</Table.Cell>
              </Table.Row>
            );
          })}
        </Table.Body>
      </Table>
    </Surface>
  );
}
