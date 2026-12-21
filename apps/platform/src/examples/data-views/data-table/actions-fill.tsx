import * as React from 'react';

import { Pencil, Send, Trash2 } from 'lucide-react';

import { DataTable } from '@proedis/data-views/data-table';
import { Stack } from '@proedis/ui/layout';

import type { DataTableRowAction } from '@proedis/data-views/data-table';
import { FEW_ROUNDS } from '../../data/table-parts/rows';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


/** Each action in the tone of what it does: the edit primary, the dispatch info, the removal red */
function actionsOf(round: Round, log: (what: string) => void): readonly DataTableRowAction[] {
  return [
    { key: 'edit', label: 'Edit', icon: <Pencil />, tone: 'primary', onSelect: () => log(`Edit ${round.code}`) },
    { key: 'send', label: 'Send to the driver', icon: <Send />, tone: 'info', onSelect: () => log(`Send ${round.code}`) },
    { key: 'delete', label: 'Delete', icon: <Trash2 />, tone: 'destructive', onSelect: () => log(`Delete ${round.code}`) }
  ];
}

/**
 * Every action of a row on the light ground of its tone, `rowActionsFill="soft"`: a square each, the colour
 * saying what it does. An action may still say its own `fill`.
 */
export default function Example(): React.ReactNode {
  const [ last, setLast ] = React.useState('Nothing yet');

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <DataTable
        caption={'Rounds, with soft actions'}
        columns={ROUND_COLUMNS}
        rows={FEW_ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        rowActions={(round) => actionsOf(round, setLast)}
        rowActionsFill={'soft'}
        paginate={false}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
      <p className={'text-sm text-muted-foreground'}>Last action: {last}</p>
    </Stack>
  );
}
