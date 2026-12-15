import * as React from 'react';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';

import type { ColumnsMenuColumn } from '@proedis/ui/data/columns-menu';
import { FEW_ROUNDS } from '../table-parts/rows';

import { COLUMNS_LABELS } from './labels';

import type { Round } from '../fixtures';


/** The columns of the table: the round cannot leave, the vehicle starts off screen */
const COLUMNS: readonly ColumnsMenuColumn[] = [
  { key: 'code', label: 'Round', visible: true, hideable: false },
  { key: 'district', label: 'District', visible: true },
  { key: 'driver', label: 'Driver', visible: true },
  { key: 'vehicle', label: 'Vehicle', visible: false, defaultVisible: false },
  { key: 'stops', label: 'Stops', visible: true }
];

/** What each column shows of a round */
const CELLS: Readonly<Record<string, (round: Round) => React.ReactNode>> = {
  code    : (round) => round.code,
  district: (round) => round.district,
  driver  : (round) => round.driver.name,
  vehicle : (round) => round.vehicle,
  stops   : (round) => round.stops
};

/**
 * A panel of the columns over a table: a box puts a column on screen, the handle moves it (dragged, or
 * Alt and an arrow), the pin keeps it at a side. The table draws its columns from the same list, in its
 * order, so the headers and the cells follow every change.
 */
export default function Example(): React.ReactNode {
  const [ columns, setColumns ] = React.useState(COLUMNS);

  const handleVisibilityChange = (key: string, visible: boolean): void => {
    setColumns((current) => current.map((column) => (column.key === key ? { ...column, visible } : column)));
  };

  const handleMove = (key: string, index: number): void => {
    setColumns((current) => {
      const column = current.find((candidate) => candidate.key === key) as ColumnsMenuColumn;
      const others = current.filter((candidate) => candidate.key !== key);

      others.splice(index, 0, column);

      return others;
    });
  };

  const handlePin = (key: string, side: 'start' | 'end' | undefined): void => {
    setColumns((current) => current.map((column) => (column.key === key ? { ...column, pinned: side } : column)));
  };

  const shown = columns.filter((column) => column.visible);

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <Stack direction={'horizontal'} justify={'end'}>
        <ColumnsMenu
          columns={columns}
          onVisibilityChange={handleVisibilityChange}
          onMove={handleMove}
          onPin={handlePin}
          onReset={() => setColumns(COLUMNS)}
          modified={columns.some((column, index) => column.key !== COLUMNS[index].key || column.pinned !== undefined)}
          labels={COLUMNS_LABELS}
        />
      </Stack>
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, with the columns chosen'}>
          <Table.Head>
            <Table.Row>
              {shown.map((column) => (
                <Table.Column
                  key={column.key}
                  name={column.key}
                  pinned={column.pinned}
                  align={column.key === 'stops' ? 'end' : undefined}
                >
                  {column.label}
                </Table.Column>
              ))}
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id}>
                {shown.map((column) => <Table.Cell key={column.key}>{CELLS[column.key](round)}</Table.Cell>)}
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
