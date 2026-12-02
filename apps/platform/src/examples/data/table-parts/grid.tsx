import * as React from 'react';

import { Ellipsis, Pencil } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Table, tableTrack } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { ROUNDS } from '../fixtures';


const ROWS = ROUNDS.slice(0, 40);

/** Every track sized by the caller and none by the content: the grid every row of a virtual body can share */
const COLUMNS = [
  tableTrack.width('sm'),
  tableTrack.fill('md'),
  tableTrack.width('lg'),
  tableTrack.width('md'),
  tableTrack.width('md'),
  tableTrack.width('md'),
  tableTrack.width('md'),
  tableTrack.actions(2)
];

/**
 * A table drawn as a grid, wider than its card: the code and the actions stay in view while it scrolls
 * sideways, the header while the rows scroll under it.
 */
export default function Example(): React.ReactNode {
  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds of the month'} columns={COLUMNS} stickyHeader maxHeight={'20rem'} className={'min-w-0'}>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell pinned={'start'}>Round</Table.HeaderCell>
            <Table.HeaderCell>District</Table.HeaderCell>
            <Table.HeaderCell>Driver</Table.HeaderCell>
            <Table.HeaderCell>Vehicle</Table.HeaderCell>
            <Table.HeaderCell align={'end'}>Stops</Table.HeaderCell>
            <Table.HeaderCell align={'end'}>Distance</Table.HeaderCell>
            <Table.HeaderCell align={'end'}>Collected</Table.HeaderCell>
            <Table.ActionsHeader label={'Actions'} pinned={'end'} />
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {ROWS.map((round) => (
            <Table.Row key={round.id} interactive>
              <Table.Cell pinned={'start'} className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell>{round.vehicle}</Table.Cell>
              <Table.Cell align={'end'}>{round.stops}</Table.Cell>
              <Table.Cell align={'end'}>{`${round.distanceKm} km`}</Table.Cell>
              <Table.Cell align={'end'}>{`${round.weightKg.toLocaleString('en-GB')} kg`}</Table.Cell>
              <Table.ActionsCell pinned={'end'}>
                <IconButton size={'sm'} fill={'plain'} label={`Edit ${round.code}`} icon={<Pencil />} />
                <IconButton size={'sm'} fill={'plain'} label={`More actions on ${round.code}`} icon={<Ellipsis />} />
              </Table.ActionsCell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
