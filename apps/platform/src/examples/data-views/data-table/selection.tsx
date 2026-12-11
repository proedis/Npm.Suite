import * as React from 'react';

import { Download, Trash2 } from 'lucide-react';

import { DataTable } from '@proedis/data-views/data-table';
import { Stack } from '@proedis/ui/layout';

import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


/**
 * Rounds to choose: a box per row, one in the header for the page, Shift to reach the rows between two.
 * The bar under the table counts them, chooses every round across the pages, and acts on them. A
 * cancelled round cannot be chosen.
 */
export default function Example(): React.ReactNode {
  const [ last, setLast ] = React.useState('Nothing yet');

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <DataTable
        caption={'Rounds, to choose'}
        columns={ROUND_COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        selectable={(round) => round.status !== 'cancelled'}
        selectionActions={[
          {
            key     : 'export',
            label   : 'Export',
            icon    : <Download />,
            onSelect: (chosen) => setLast(`Export ${chosen.count} rounds`)
          },
          {
            key     : 'delete',
            label   : 'Delete',
            icon    : <Trash2 />,
            tone    : 'destructive',
            onSelect: (chosen) => setLast(`Delete ${chosen.rows.map((round) => round.code).join(', ')}`)
          }
        ]}
        pageSizes={[ 10, 25 ]}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
      <p className={'text-sm text-muted-foreground'}>Last action: {last}</p>
    </Stack>
  );
}
