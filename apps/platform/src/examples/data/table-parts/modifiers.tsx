import * as React from 'react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Checkbox } from '@proedis/ui/forms/checkbox';
import { Cluster, Stack } from '@proedis/ui/layout';

import type { TableBorders, TableDensity, TableRowTone } from '@proedis/ui/data/table';
import { FEW_ROUNDS, STATUS_LABEL } from './rows';

import type { Round } from '../fixtures';


/** A late round wants the eye, a cancelled one steps back: the tone of the row says it before the text */
const TONE: Readonly<Record<Round['status'], TableRowTone>> = {
  planned  : 'default',
  running  : 'info',
  completed: 'default',
  late     : 'warning',
  cancelled: 'muted'
};

/** The modifiers of a table, row by row and as a whole: every one is a `data-*` a product can restyle */
export default function Example(): React.ReactNode {
  const [ density, setDensity ] = React.useState<TableDensity>('regular');
  const [ borders, setBorders ] = React.useState<TableBorders>('rows');
  const [ striped, setStriped ] = React.useState(false);

  return (
    <Stack gap={'md'} className={'w-full'}>
      <Cluster gap={'md'}>
        <SegmentedControl aria-label={'Density'} size={'sm'} value={density} onValueChange={(value) => setDensity(value as TableDensity)}>
          <SegmentedControl.Item value={'compact'}>Compact</SegmentedControl.Item>
          <SegmentedControl.Item value={'regular'}>Regular</SegmentedControl.Item>
          <SegmentedControl.Item value={'comfortable'}>Comfortable</SegmentedControl.Item>
        </SegmentedControl>
        <SegmentedControl aria-label={'Borders'} size={'sm'} value={borders} onValueChange={(value) => setBorders(value as TableBorders)}>
          <SegmentedControl.Item value={'rows'}>Rows</SegmentedControl.Item>
          <SegmentedControl.Item value={'columns'}>Columns</SegmentedControl.Item>
          <SegmentedControl.Item value={'all'}>All</SegmentedControl.Item>
          <SegmentedControl.Item value={'none'}>None</SegmentedControl.Item>
        </SegmentedControl>
        <Checkbox checked={striped} onCheckedChange={setStriped}>Striped</Checkbox>
      </Cluster>

      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds by state'} density={density} borders={borders} striped={striped}>
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell>Round</Table.HeaderCell>
              <Table.HeaderCell>District</Table.HeaderCell>
              <Table.HeaderCell>State</Table.HeaderCell>
              <Table.HeaderCell align={'end'}>Collected</Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round, index) => (
              <Table.Row
                key={round.id}
                tone={TONE[round.status]}
                selected={index === 1}
                highlighted={index === 3}
                disabled={round.status === 'cancelled'}
              >
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell tone={round.status === 'late' ? 'warning' : 'default'}>{STATUS_LABEL[round.status]}</Table.Cell>
                <Table.Cell align={'end'}>{`${round.weightKg.toLocaleString('en-GB')} kg`}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={3}>Total</Table.Cell>
              <Table.Cell align={'end'}>
                {`${FEW_ROUNDS.reduce((sum, round) => sum + round.weightKg, 0).toLocaleString('en-GB')} kg`}
              </Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table>
      </Surface>
    </Stack>
  );
}
