import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn, DataTableRowModifiers } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { roundColumns, roundLabels } from './rounds';

import type { Round } from '../../data/fixtures';


/** The rows of the example, and the one the user has just edited */
const ROWS = ROUNDS.slice(0, 12);

const EDITED = ROWS[3]!.id;

/** A full vehicle reads in the ink of success, an empty one in the quiet ink */
const COLUMNS: readonly DataTableColumn<Round>[] = [
  ...roundColumns.filter((column) => column.id !== 'weightKg'),
  {
    id      : 'fillRate',
    header  : 'Fill',
    kind    : 'number',
    format  : 'percentage',
    width   : 'sm',
    cellTone: (value) => {
      if (typeof value !== 'number') {
        return undefined;
      }

      return value >= 0.9 ? 'success' : (value < 0.6 ? 'muted' : undefined);
    }
  }
];

/** How a round stands apart: a late one in the tone of a warning, a cancelled one out of reach */
function modifiers(round: Round): DataTableRowModifiers | undefined {
  if (round.id === EDITED) {
    return { highlighted: true };
  }

  if (round.status === 'late') {
    return { tone: 'warning' };
  }

  return round.status === 'cancelled' ? { disabled: true } : undefined;
}


export default function Example(): React.ReactNode {
  return (
    <DataTable
      caption={'Collection rounds'}
      mode={'client'}
      columns={COLUMNS}
      data={ROWS}
      getRowId={(round) => round.id}
      rowModifiers={modifiers}
      labels={roundLabels}
      className={'w-full'}
    />
  );
}
