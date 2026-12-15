import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableFilter } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';

import type { Round } from '../../data/fixtures';


/** The filters of the rounds: their states, whether the vehicle is electric, the days they are planned for */
export const ROUND_FILTERS: readonly DataTableFilter<Round>[] = [
  {
    id      : 'status',
    label   : 'State',
    kind    : 'list',
    multiple: true,
    read    : (round) => round.status,
    options : [
      { value: 'planned', label: 'Planned' },
      { value: 'running', label: 'Running' },
      { value: 'late', label: 'Late' },
      { value: 'completed', label: 'Completed' },
      { value: 'cancelled', label: 'Cancelled' }
    ]
  },
  {
    id     : 'electric',
    label  : 'Electric',
    kind   : 'list',
    read   : (round) => round.electric,
    options: [ { value: 'true', label: 'Electric' }, { value: 'false', label: 'Not electric' } ]
  },
  { id: 'scheduled', label: 'Day', kind: 'date', param: 'scheduledAt', read: (round) => round.scheduledAt }
];

/**
 * The rounds with their filters in a row under the search: a list of states, a boolean as a list of
 * two, a period of days. They apply at once, take the table back to its first page, and the count says
 * how many rounds they leave.
 */
export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Rounds, filtered'}
      columns={ROUND_COLUMNS}
      rows={ROUNDS}
      rowKey={(round) => round.id}
      filters={ROUND_FILTERS}
      pageSizes={[ 10, 25 ]}
      empty={'No round matches the filters'}
      labels={DATA_TABLE_LABELS}
      className={'w-full'}
    />
  );
}
