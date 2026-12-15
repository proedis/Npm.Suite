import * as React from 'react';

import { Pencil, Trash2 } from 'lucide-react';

import { DataTable } from '@proedis/data-views/data-table';
import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Stack } from '@proedis/ui/layout';

import type { DataTableCardLayout } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


/**
 * The rounds as cards under `md`: narrow the frame and every row becomes a card, its round, its box and
 * its actions at the top, the other columns as fields; or a line of a list. The order comes from "Sort",
 * since no header is there to press.
 */
export default function Example(): React.ReactNode {
  const [ layout, setLayout ] = React.useState<DataTableCardLayout>('card');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <SegmentedControl aria-label={'How a row is drawn'} value={layout} onValueChange={(next) => setLayout(next as DataTableCardLayout)} size={'sm'}>
        <SegmentedControl.Item value={'card'}>Cards</SegmentedControl.Item>
        <SegmentedControl.Item value={'list'}>List</SegmentedControl.Item>
      </SegmentedControl>

      <DataTable
        caption={'Rounds, as cards on a narrow screen'}
        columns={ROUND_COLUMNS}
        rows={ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        cards={{ below: 'md', layout }}
        selectable
        rowActions={(round) => [
          { key: 'edit', label: `Edit ${round.code}`, icon: <Pencil />, onSelect: () => undefined },
          { key: 'delete', label: `Delete ${round.code}`, icon: <Trash2 />, tone: 'destructive', onSelect: () => undefined }
        ]}
        pageSizes={[ 10 ]}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
    </Stack>
  );
}
