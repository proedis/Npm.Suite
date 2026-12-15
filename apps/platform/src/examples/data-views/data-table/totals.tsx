import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';
import { Stack } from '@proedis/ui/layout';

import type { DataTableColumn } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


const KG = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });

const STATUS: Readonly<Record<Round['status'], string>> = {
  planned  : 'Planned',
  running  : 'Running',
  late     : 'Late',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

/**
 * The columns of the rounds with a total on the stops and the weight, and the district and the state
 * offered to group by
 */
const COLUMNS: readonly DataTableColumn<Round>[] = [
  ...ROUND_COLUMNS.map((column): DataTableColumn<Round> => {
    if (column.name === 'stops') {
      return { ...column, aggregate: 'sum' };
    }

    if (column.name === 'weight') {
      return { ...column, aggregate: 'sum', total: (value) => `${KG.format(value)} kg` };
    }

    return column.name === 'district' ? { ...column, groupable: true } : column;
  }),
  { name: 'status', header: 'State', value: (round) => STATUS[round.status], groupable: true, defaultVisible: false }
];

/**
 * The 312 rounds with their totals in the footer, over every round the search holds. "Group by" puts
 * them in groups, each with its count and its own totals, folded with its button; a round opens on the
 * note of its operator.
 */
export default function Example(): React.ReactNode {
  return (
    <Stack gap={'sm'} className={'w-full'}>
      <DataTable
        caption={'Rounds, with their totals'}
        columns={COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        rowDetail={(round) => <p className={'py-2 text-sm'}>{round.notes ?? 'No note from the operator.'}</p>}
        pageSizes={[ 10, 25 ]}
        maxHeight={560}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
    </Stack>
  );
}
