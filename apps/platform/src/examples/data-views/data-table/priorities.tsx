import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


/** How long each column stays when the table narrows: the round has none and never leaves */
const PRIORITIES: Readonly<Record<string, number>> = {
  driver : 5,
  stops  : 4,
  day    : 3,
  weight : 2,
  vehicle: 1
};

const COLUMNS: readonly DataTableColumn<Round>[] = ROUND_COLUMNS.map((column) => ({
  ...column,
  priority: PRIORITIES[column.name]
}));

/**
 * The same rounds with a priority on every column but the round: narrow the frame and the weight leaves
 * first, then the day, then the stops, measured against the width the table has, not the window. The menu
 * of the columns shows the ones that left as out of reach.
 */
export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Rounds, the columns leaving by priority'}
      columns={COLUMNS}
      rows={ROUNDS}
      rowKey={(round) => round.id}
      pageSizes={[ 10 ]}
      empty={'No round to show'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
