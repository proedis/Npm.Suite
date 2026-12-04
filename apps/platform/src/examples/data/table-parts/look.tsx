import * as React from 'react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Table } from '@proedis/ui/data/table';
import { Cluster, Stack } from '@proedis/ui/layout';

import type { TableDensity, TableDividers, TableFrame } from '@proedis/ui/data/table';
import { FEW_ROUNDS } from './rows';


/** The density, the lines inside and the lines around: three choices of the table, each one a `data-*` */
export default function Example(): React.ReactNode {
  const [ density, setDensity ] = React.useState<TableDensity>('regular');
  const [ dividers, setDividers ] = React.useState<TableDividers>('rows');
  const [ frame, setFrame ] = React.useState<TableFrame>('all');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <Cluster gap={'sm'}>
        <SegmentedControl aria-label={'Density'} size={'sm'} value={density} onValueChange={(value) => setDensity(value as TableDensity)}>
          <SegmentedControl.Item value={'compact'}>Compact</SegmentedControl.Item>
          <SegmentedControl.Item value={'regular'}>Regular</SegmentedControl.Item>
          <SegmentedControl.Item value={'comfortable'}>Comfortable</SegmentedControl.Item>
        </SegmentedControl>
        <SegmentedControl aria-label={'Dividers'} size={'sm'} value={dividers} onValueChange={(value) => setDividers(value as TableDividers)}>
          <SegmentedControl.Item value={'rows'}>Rows</SegmentedControl.Item>
          <SegmentedControl.Item value={'columns'}>Columns</SegmentedControl.Item>
          <SegmentedControl.Item value={'all'}>All</SegmentedControl.Item>
          <SegmentedControl.Item value={'none'}>None</SegmentedControl.Item>
        </SegmentedControl>
        <SegmentedControl aria-label={'Frame'} size={'sm'} value={frame} onValueChange={(value) => setFrame(value as TableFrame)}>
          <SegmentedControl.Item value={'all'}>Frame all</SegmentedControl.Item>
          <SegmentedControl.Item value={'horizontal'}>Horizontal</SegmentedControl.Item>
          <SegmentedControl.Item value={'none'}>None</SegmentedControl.Item>
        </SegmentedControl>
      </Cluster>

      <Table caption={'Collection rounds'} density={density} dividers={dividers} frame={frame}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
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
    </Stack>
  );
}
