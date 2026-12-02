import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import type { TableSortDirection } from '@proedis/ui/data/table';
import { FEW_ROUNDS } from './rows';

import type { Round } from '../fixtures';


type SortKey = 'code' | 'stops';

/**
 * The header shows the order and reports the press; the order itself is the caller's, here kept in a
 * state and applied to the rows, in a data table by its engine.
 */
export default function Example(): React.ReactNode {
  const [ sort, setSort ] = React.useState<{ key: SortKey; direction: Exclude<TableSortDirection, false> }>({ key: 'code', direction: 'asc' });

  const toggle = (key: SortKey) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc'
  }));

  const directionOf = (key: SortKey): TableSortDirection => (sort.key === key ? sort.direction : false);

  const rows = [ ...FEW_ROUNDS ].sort((a: Round, b: Round) => {
    const order = sort.key === 'code' ? a.code.localeCompare(b.code) : a.stops - b.stops;
    return sort.direction === 'asc' ? order : -order;
  });

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, sortable by code and by stops'}>
        <Table.Head>
          <Table.Row>
            <Table.HeaderCell sort={directionOf('code')} onSort={() => toggle('code')}>Round</Table.HeaderCell>
            <Table.HeaderCell>District</Table.HeaderCell>
            <Table.HeaderCell align={'end'} sort={directionOf('stops')} onSort={() => toggle('stops')}>Stops</Table.HeaderCell>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell align={'end'}>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
