import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn } from '@proedis/data-views/data-table';
import { DISTRICTS, ROUNDS } from '../../data/fixtures';

import { ROUND_STATUS_TONE, roundLabels } from './rounds';

import type { Round, RoundStatus } from '../../data/fixtures';


/** The choices of the status filter: the values and the labels the table shows */
const STATUSES: readonly { value: RoundStatus; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'running', label: 'Running' },
  { value: 'completed', label: 'Completed' },
  { value: 'late', label: 'Late' },
  { value: 'cancelled', label: 'Cancelled' }
];

/** Each column says how it is filtered: the row of filters appears with the first one */
const COLUMNS: readonly DataTableColumn<Round>[] = [
  { id: 'code', header: 'Round', kind: 'code', width: 'sm', sortable: true, filter: { kind: 'text' } },
  {
    id      : 'district',
    header  : 'District',
    kind    : 'reference',
    width   : 'fill',
    sortable: true,
    filter  : { kind: 'options', options: DISTRICTS.map((district) => ({ value: district, label: district })) }
  },
  {
    id      : 'status',
    header  : 'Status',
    kind    : 'status',
    width   : 'md',
    sortable: true,
    tone    : (value) => ROUND_STATUS_TONE[value as RoundStatus],
    filter  : { kind: 'options', options: STATUSES }
  },
  { id: 'scheduledAt', header: 'Date', kind: 'date', width: 'lg', sortable: true, filter: { kind: 'date' } },
  { id: 'stops', header: 'Stops', kind: 'number', width: 'md', sortable: true, filter: { kind: 'number' } },
  { id: 'electric', header: 'Electric', kind: 'boolean', width: 'sm', filter: { kind: 'boolean' } }
];

/** Eighty rounds in memory: the table filters, searches, sorts and pages them itself */
const ROWS = ROUNDS.slice(0, 80);


export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Collection rounds'}
      mode={'client'}
      columns={COLUMNS}
      data={ROWS}
      getRowId={(round) => round.id}
      defaultSorting={[ { id: 'scheduledAt', desc: true } ]}
      searchable
      labels={roundLabels}
      className={'w-full'}
    />
  );
}
