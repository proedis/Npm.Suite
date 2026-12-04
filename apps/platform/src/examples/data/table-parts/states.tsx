import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Switch } from '@proedis/ui/forms/switch';
import { Stack } from '@proedis/ui/layout';

import type { TableCellTone, TableRowTone } from '@proedis/ui/data/table';
import { FEW_ROUNDS } from './rows';

import type { Round } from '../fixtures';


/** A round that is late asks for attention, one that was cancelled steps back */
const ROW_TONE: Readonly<Record<Round['status'], TableRowTone>> = {
  planned  : 'default',
  running  : 'default',
  completed: 'default',
  late     : 'warning',
  cancelled: 'muted'
};

const STATUS_TONE: Readonly<Record<Round['status'], TableCellTone>> = {
  planned  : 'muted',
  running  : 'info',
  completed: 'success',
  late     : 'warning',
  cancelled: 'muted'
};

/**
 * The states of a row: a tone, chosen, highlighted, disabled, and the stripes under them. One fill per
 * row, in a fixed order; the ink of the status is a tone of the cell.
 */
export default function Example(): React.ReactNode {
  const [ striped, setStriped ] = React.useState(false);

  return (
    <Stack gap={'md'} className={'w-full'}>
      <Switch checked={striped} onCheckedChange={setStriped}>Striped</Switch>

      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds and their states'} striped={striped}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'status'}>Status</Table.Column>
              <Table.Column name={'note'}>State of the row</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round, index) => (
              <Table.Row
                key={round.id}
                tone={ROW_TONE[round.status]}
                selected={index === 0}
                highlighted={index === 1}
                disabled={index === 5}
              >
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell tone={STATUS_TONE[round.status]}>{round.status}</Table.Cell>
                <Table.Cell tone={'muted'}>
                  {[ 'selected', 'highlighted', '', '', '', 'disabled' ][index] || `tone ${ROW_TONE[round.status]}`}
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
