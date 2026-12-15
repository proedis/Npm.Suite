import * as React from 'react';

import { Plus } from 'lucide-react';

import { DataTable } from '@proedis/data-views/data-table';
import { Button } from '@proedis/ui/actions/button';

import type { DataTablePersistence, DataTablePreferences } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


/** The preferences of this table, kept in the browser: reload the page and they are still there */
const PERSISTENCE: DataTablePersistence = {
  load: () => {
    const kept = window.localStorage.getItem('platform.data-table.basic');
    return kept === null ? undefined : JSON.parse(kept) as Partial<DataTablePreferences>;
  },
  save: (preferences) => window.localStorage.setItem('platform.data-table.basic', JSON.stringify(preferences))
};

/**
 * The 312 rounds of the fixtures, in memory: the table searches them, sorts them by the header pressed,
 * cuts them into pages of the size chosen and shows the columns chosen in the panel over it, in the order
 * and on the side chosen there, at the width given by the edge of their header. The order, the size and the
 * columns are kept in the browser.
 */
export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Rounds'}
      columns={ROUND_COLUMNS}
      rows={ROUNDS}
      rowKey={(round) => round.id}
      pageSizes={[ 10, 25, 50 ]}
      persistence={PERSISTENCE}
      resizable
      toolbar={<Button size={'sm'} leading={<Plus />}>New round</Button>}
      empty={'No round to show'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
