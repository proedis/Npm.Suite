import * as React from 'react';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';

import type { ColumnsMenuColumn } from '@proedis/ui/data/columns-menu';
import { FEW_ROUNDS } from '../table-parts/rows';

import { COLUMNS_LABELS } from './labels';


/** The columns of the table: the round cannot leave, the vehicle starts off screen */
const COLUMNS: readonly ColumnsMenuColumn[] = [
  { key: 'code', label: 'Round', visible: true, hideable: false },
  { key: 'district', label: 'District', visible: true },
  { key: 'driver', label: 'Driver', visible: true },
  { key: 'vehicle', label: 'Vehicle', visible: false, defaultVisible: false },
  { key: 'stops', label: 'Stops', visible: true }
];

/**
 * A menu of the columns over a table: the table writes a column only while it is on screen, its header
 * and its cells under the same condition, and the columns after it close up.
 */
export default function Example(): React.ReactNode {
  const [ columns, setColumns ] = React.useState(COLUMNS);

  const shown = (key: string): boolean => columns.some((column) => column.key === key && column.visible);

  const handleVisibilityChange = (key: string, visible: boolean): void => {
    setColumns((current) => current.map((column) => (column.key === key ? { ...column, visible } : column)));
  };

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <Stack direction={'horizontal'} justify={'end'}>
        <ColumnsMenu
          columns={columns}
          onVisibilityChange={handleVisibilityChange}
          onReset={() => setColumns(COLUMNS)}
          labels={COLUMNS_LABELS}
        />
      </Stack>
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, with the columns chosen'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              {shown('district') && <Table.Column name={'district'} grow>District</Table.Column>}
              {shown('driver') && <Table.Column name={'driver'}>Driver</Table.Column>}
              {shown('vehicle') && <Table.Column name={'vehicle'}>Vehicle</Table.Column>}
              {shown('stops') && <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>}
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                {shown('district') && <Table.Cell>{round.district}</Table.Cell>}
                {shown('driver') && <Table.Cell>{round.driver.name}</Table.Cell>}
                {shown('vehicle') && <Table.Cell className={'font-mono'}>{round.vehicle}</Table.Cell>}
                {shown('stops') && <Table.Cell>{round.stops}</Table.Cell>}
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
