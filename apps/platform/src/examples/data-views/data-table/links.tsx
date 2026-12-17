import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from '../../data/table-parts/rows';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


/**
 * `rowTo` makes every row a link: a plain press opens the round here, Ctrl, Cmd or the middle button open
 * its page in a new tab, anywhere on the row.
 */
export default function Example(): React.ReactNode {
  const [ opened, setOpened ] = React.useState<string>();

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <DataTable
        caption={'Rounds, each a link'}
        columns={ROUND_COLUMNS}
        rows={FEW_ROUNDS}
        rowKey={(round) => round.id}
        rowState={(round) => ({ highlighted: round.code === opened })}
        rowTo={(round) => ({ href: `?round=${round.code}`, go: () => setOpened(round.code) })}
        paginate={false}
        empty={'No round to show'}
        labels={DATA_TABLE_LABELS}
      />
      <p className={'text-sm text-muted-foreground'}>Opened here: {opened ?? 'nothing yet'}</p>
    </Stack>
  );
}
