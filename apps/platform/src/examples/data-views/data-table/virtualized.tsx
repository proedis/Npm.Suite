import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';
import { Avatar } from '@proedis/ui/display/person';

import type { DataTableFixedColumn } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


/** Ten thousand rounds: the rounds of the fixtures, again and again, each with a code of its own */
const MANY: readonly Round[] = Array.from({ length: 10_000 }, (_, index) => {
  const round = ROUNDS[index % ROUNDS.length];

  return { ...round, id: `V-${index}`, code: `RD-${String(index + 1).padStart(5, '0')}` };
});

const KG = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

/** Columns whose width does not depend on their rows: a width, or a share of the room with its floor */
export const FIXED_ROUND_COLUMNS: readonly DataTableFixedColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.code, sortable: true, hideable: false, width: 110 },
  {
    name    : 'driver',
    header  : 'Driver',
    value   : (round) => round.driver.name,
    cell    : (round) => ({
      leading    : <Avatar {...round.driver.avatar} size={32} />,
      title      : round.driver.name,
      description: round.district
    }),
    sortable: true,
    grow    : true,
    minWidth: 180
  },
  { name: 'district', header: 'District', value: (round) => round.district, sortable: true, defaultVisible: false, width: 160 },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, align: 'end', sortable: true, sortDescFirst: true, width: 110 },
  {
    name         : 'weight',
    header       : 'Weight',
    value        : (round) => round.weightKg,
    cell         : (round) => `${KG.format(round.weightKg)} kg`,
    align        : 'end',
    sortable     : true,
    sortDescFirst: true,
    width        : 110
  }
];

/**
 * Ten thousand rounds in memory, every one reachable by scrolling, and only those near the view drawn:
 * the table is bounded to 480px, has no pages, and its columns take a width that no row changes. The
 * search, the order and the choice work over every row.
 */
export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Ten thousand rounds'}
      columns={FIXED_ROUND_COLUMNS}
      rows={MANY}
      rowKey={(round) => round.id}
      rowName={(round) => round.code}
      selectable
      virtualized
      paginate={false}
      maxHeight={480}
      empty={'No round to show'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
