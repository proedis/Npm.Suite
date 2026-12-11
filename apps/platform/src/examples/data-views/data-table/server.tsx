import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableState } from '@proedis/data-views/data-table';
import { fetchRounds } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round, RoundsQuery } from '../../data/fixtures';


/** The field of the server each column sorts by */
const FIELDS: Readonly<Record<string, string>> = {
  code    : 'code',
  driver  : 'driver',
  district: 'district',
  day     : 'scheduledAt',
  vehicle : 'vehicle',
  stops   : 'stops',
  weight  : 'weightKg'
};

const INITIAL: DataTableState = { sort: [], page: 1, pageSize: 10, columns: {}, selection: { all: false, ids: [] }, search: '' };

/** The state of the table as the request of the endpoint: its pages count from 0, its fields are its own */
function queryOf(state: DataTableState): RoundsQuery {
  return {
    sorting  : state.sort.map((entry) => ({ field: FIELDS[entry.column] ?? entry.column, desc: entry.direction === 'desc' })),
    pageIndex: state.page - 1,
    pageSize : state.pageSize,
    search   : state.search
  };
}

/**
 * The same table on a server that answers in 450ms: the state is the page's, every change of it a
 * request, and the table shows the page the server sends with its total. The search reaches the server
 * once typing stops; the rows stay on screen while the next page comes.
 */
export default function Example(): React.ReactNode {
  const [ state, setState ] = React.useState(INITIAL);
  const [ answer, setAnswer ] = React.useState<{ query: string; rows: Round[]; total: number }>();

  /** The request, as a key: the table is busy while the answer on screen is for another one */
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
    <DataTable
      caption={'Rounds, from a server'}
      columns={ROUND_COLUMNS}
      mode={'server'}
      rows={answer?.rows}
      total={answer?.total ?? 0}
      busy={busy}
      rowKey={(round) => round.id}
      state={state}
      onStateChange={setState}
      pageSizes={[ 10, 25 ]}
      empty={'No round matches the search'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
