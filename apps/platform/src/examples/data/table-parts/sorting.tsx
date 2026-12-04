import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import type { TableSortDirection } from '@proedis/ui/data/table';
import { FEW_ROUNDS } from './rows';

import type { Round } from '../fixtures';


type SortKey = 'code' | 'district' | 'stops' | 'distanceKm';

interface SortBy {
  readonly key: SortKey;
  readonly desc: boolean;
}

const COMPARE: Readonly<Record<SortKey, (a: Round, b: Round) => number>> = {
  code      : (a, b) => a.code.localeCompare(b.code),
  district  : (a, b) => a.district.localeCompare(b.district),
  stops     : (a, b) => a.stops - b.stops,
  distanceKm: (a, b) => a.distanceKm - b.distanceKm
};

/**
 * The headers show the order and report the press; the order is kept here and applied to the rows. A
 * press orders by that column alone, a press with Shift adds it to the order, or turns it round.
 */
export default function Example(): React.ReactNode {
  const [ order, setOrder ] = React.useState<readonly SortBy[]>([ { key: 'code', desc: false } ]);

  const directionOf = (key: SortKey): TableSortDirection => {
    const found = order.find((by) => by.key === key);
    return found ? (found.desc ? 'desc' : 'asc') : 'none';
  };

  const handleSort = (key: SortKey) => (event: React.MouseEvent<HTMLButtonElement>): void => {
    const found = order.find((by) => by.key === key);
    const next = { key, desc: found ? !found.desc : false };

    setOrder(event.shiftKey
      ? (found ? order.map((by) => (by.key === key ? next : by)) : [ ...order, next ])
      : [ next ]);
  };

  const rows = [ ...FEW_ROUNDS ].sort((a, b) => {
    for (const by of order) {
      const result = COMPARE[by.key](a, b);
      if (result) {
        return by.desc ? -result : result;
      }
    }

    return 0;
  });

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Table caption={'Rounds, sortable by every column'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'} sort={directionOf('code')} onSort={handleSort('code')}>Round</Table.Column>
            <Table.Column name={'district'} grow sort={directionOf('district')} onSort={handleSort('district')}>District</Table.Column>
            <Table.Column name={'stops'} align={'end'} sort={directionOf('stops')} onSort={handleSort('stops')}>Stops</Table.Column>
            <Table.Column name={'distance'} align={'end'} sort={directionOf('distanceKm')} onSort={handleSort('distanceKm')}>
              Distance
            </Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
              <Table.Cell>{`${round.distanceKm} km`}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </Surface>
  );
}
