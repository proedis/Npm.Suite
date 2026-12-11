import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


/**
 * The 312 rounds of the fixtures, in memory: the table sorts them by the header pressed, cuts them into
 * pages of the size chosen, and shows the columns chosen in the menu over it.
 */
export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Rounds'}
      columns={ROUND_COLUMNS}
      rows={ROUNDS}
      rowKey={(round) => round.id}
      pageSizes={[ 10, 25, 50 ]}
      empty={'No round to show'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
