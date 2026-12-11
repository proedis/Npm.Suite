import * as React from 'react';

import { Archive, Copy, MapPin, Pencil, Trash2 } from 'lucide-react';

import { DataTable } from '@proedis/data-views/data-table';
import { Stack } from '@proedis/ui/layout';

import type { DataTableRowAction } from '@proedis/data-views/data-table';
import { FEW_ROUNDS } from '../../data/table-parts/rows';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


/** Two actions on a round still to run, five on the others: past three, the first two and a menu */
function actionsOf(round: Round, log: (what: string) => void): readonly DataTableRowAction[] {
  const map: DataTableRowAction = { key: 'map', label: 'Show on the map', icon: <MapPin />, onSelect: () => log(`Map ${round.code}`) };
  const edit: DataTableRowAction = {
    key     : 'edit',
    label   : 'Edit',
    icon    : <Pencil />,
    disabled: round.status === 'cancelled',
    onSelect: () => log(`Edit ${round.code}`)
  };

  if (round.status === 'planned') {
    return [ edit, map ];
  }

  return [
    edit,
    map,
    { key: 'copy', label: 'Duplicate', icon: <Copy />, onSelect: () => log(`Duplicate ${round.code}`) },
    { key: 'archive', label: 'Archive', icon: <Archive />, onSelect: () => log(`Archive ${round.code}`) },
    { key: 'delete', label: 'Delete', icon: <Trash2 />, tone: 'destructive', onSelect: () => log(`Delete ${round.code}`) }
  ];
}

/**
 * The look and the actions of every row from two functions: a late round in its tone, a cancelled one
 * disabled, the round open marked. A press on a row opens it; its actions stay within reach, the edit of
 * a cancelled round out of it.
 */
export default function Example(): React.ReactNode {
  const [ opened, setOpened ] = React.useState<string>();
  const [ last, setLast ] = React.useState('Nothing yet');

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <DataTable
        caption={'Rounds, with their actions'}
        columns={ROUND_COLUMNS}
        rows={FEW_ROUNDS}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        rowState={(round) => ({
          tone       : round.status === 'late' ? 'warning' : 'default',
          disabled   : round.status === 'cancelled',
          highlighted: round.id === opened
        })}
        rowActions={(round) => actionsOf(round, setLast)}
        onRowOpen={(round) => setOpened(round.id)}
        paginate={false}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
      <p className={'text-sm text-muted-foreground'}>Last action: {last}</p>
    </Stack>
  );
}
