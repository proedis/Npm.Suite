import * as React from 'react';

import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';

import type { TableColumnOverflow } from '@proedis/ui/data/table';
import { FEW_ROUNDS, NOTES } from './rows';


/**
 * A value wider than its column ends in an ellipsis, or goes on a new line and makes its row taller. The
 * numbers read at the end of their cells, the header with them.
 */
export default function Example(): React.ReactNode {
  const [ overflow, setOverflow ] = React.useState<TableColumnOverflow>('truncate');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <SegmentedControl
        aria-label={'Overflow of the notes'}
        size={'sm'}
        value={overflow}
        onValueChange={(value) => setOverflow(value as TableColumnOverflow)}
      >
        <SegmentedControl.Item value={'truncate'}>Truncate</SegmentedControl.Item>
        <SegmentedControl.Item value={'wrap'}>Wrap</SegmentedControl.Item>
      </SegmentedControl>

      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, with their notes and their distance'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'} width={96}>Round</Table.Column>
              <Table.Column name={'notes'} grow minWidth={160} overflow={overflow}>Notes</Table.Column>
              <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
              <Table.Column name={'distance'} align={'end'}>Distance</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round, index) => (
              <Table.Row key={round.id}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{NOTES[index]}</Table.Cell>
                <Table.Cell>{round.stops}</Table.Cell>
                <Table.Cell>{`${round.distanceKm} km`}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
