import * as React from 'react';

import { Stack } from '@proedis/ui/layout';

import { Button } from '@proedis/ui/actions/button';

import { ModalSelector } from '@proedis/data-views/modal-selector';

import type { DataTableColumn, DataTableState } from '@proedis/data-views/data-table';
import { fetchRounds } from '../../data/fixtures';

import { DISCARD, TYPE_SELECTOR_LABELS } from './labels';

import type { Round, RoundsQuery } from '../../data/fixtures';


const COLUMNS: readonly DataTableColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.code, sortable: true },
  { name: 'driver', header: 'Driver', value: (round) => round.driver.name },
  { name: 'district', header: 'District', value: (round) => round.district, sortable: true }
];

const LABELS = {
  ...TYPE_SELECTOR_LABELS,
  caption  : 'Rounds',
  dialog   : { close: 'Close' },
  table    : {
    ...TYPE_SELECTOR_LABELS.table,
    search: { field: 'Search the rounds', placeholder: 'Code, district, vehicle…', clear: 'Clear the search' },
    count : (total: number) => (total === 1 ? '1 round' : `${total} rounds`)
  },
  selection: { page: 'Choose the rounds of the page', row: (name: string) => `Choose ${name}` },
  chosen   : { show: 'Show only the chosen ones', all: 'Show every round' }
};

const INITIAL: DataTableState = { sort: [], page: 1, pageSize: 8, columns: {}, selection: { all: false, ids: [] }, search: '' };

/** The state of the table as the request of the endpoint: its pages count from 0 */
function queryOf(state: DataTableState): RoundsQuery {
  return {
    sorting  : state.sort.map((entry) => ({ field: entry.column, desc: entry.direction === 'desc' })),
    pageIndex: state.page - 1,
    pageSize : state.pageSize,
    search   : state.search
  };
}

/**
 * Rounds from a server that answers in 450ms: the request is the page's state, the choice the selector's.
 * A round chosen on a page stays chosen on the next; the server never hears of it.
 */
export default function Example(): React.ReactNode {
  const [ open, setOpen ] = React.useState(false);
  const [ chosen, setChosen ] = React.useState<readonly Round[]>([]);
  const [ state, setState ] = React.useState(INITIAL);
  const [ answer, setAnswer ] = React.useState<{ query: string; rows: Round[]; total: number }>();

  const query = JSON.stringify(queryOf(state));
  const busy = answer !== undefined && answer.query !== query;

  React.useEffect(() => {
    let current = true;

    fetchRounds(JSON.parse(query) as RoundsQuery).then((page) => {
      if (current) {
        setAnswer({ query, ...page });
      }
    });

    return () => {
      current = false;
    };
  }, [ query ]);

  return (
    <Stack gap={'sm'} align={'start'}>
      <span className={'text-sm text-muted-foreground'}>
        {chosen.length === 0 ? 'No round chosen' : chosen.map((round) => round.code).join(', ')}
      </span>
      <Button fill={'soft'} onClick={() => setOpen(true)}>Choose the rounds</Button>

      <ModalSelector
        multiple
        open={open}
        onOpenChange={setOpen}
        title={'Rounds to merge'}
        columns={COLUMNS}
        mode={'server'}
        rows={answer?.rows}
        total={answer?.total ?? 0}
        busy={busy}
        state={state}
        onStateChange={setState}
        rowKey={(round) => round.id}
        rowName={(round) => round.code}
        value={chosen}
        confirmLabel={(count) => (count === 1 ? 'Merge 1 round' : `Merge ${count} rounds`)}
        onConfirm={setChosen}
        discard={DISCARD}
        empty={'No round matches the search'}
        labels={LABELS}
      />
    </Stack>
  );
}
