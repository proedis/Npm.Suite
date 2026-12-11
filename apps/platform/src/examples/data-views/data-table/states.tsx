import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';
import { SegmentedControl } from '@proedis/ui/actions/segmented-control';
import { Stack } from '@proedis/ui/layout';

import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


type Look = 'rows' | 'loading' | 'refresh' | 'empty' | 'error';

const SOME = ROUNDS.slice(0, 8);

/**
 * The same table in each of its states: its rows; a first load, `rows` left `undefined`; a refresh, `busy`
 * with the rows on screen; no rows; an error in their place, with the button that asks again.
 */
export default function Example(): React.ReactNode {
  const [ look, setLook ] = React.useState<Look>('rows');

  return (
    <Stack gap={'md'} className={'w-full'}>
      <SegmentedControl aria-label={'The state of the table'} value={look} onValueChange={(next) => setLook(next as Look)} size={'sm'}>
        <SegmentedControl.Item value={'rows'}>Rows</SegmentedControl.Item>
        <SegmentedControl.Item value={'loading'}>First load</SegmentedControl.Item>
        <SegmentedControl.Item value={'refresh'}>Refresh</SegmentedControl.Item>
        <SegmentedControl.Item value={'empty'}>Empty</SegmentedControl.Item>
        <SegmentedControl.Item value={'error'}>Error</SegmentedControl.Item>
      </SegmentedControl>

      <DataTable
        caption={'Rounds, in each state of the table'}
        columns={ROUND_COLUMNS}
        rows={look === 'loading' ? undefined : look === 'empty' ? [] : SOME}
        rowKey={(round) => round.id}
        busy={look === 'refresh'}
        error={look === 'error' ? 'The rounds could not be loaded.' : undefined}
        onRetry={() => setLook('rows')}
        paginate={false}
        empty={'No round today'}
        labels={DATA_TABLE_LABELS}
      />
    </Stack>
  );
}
