import * as React from 'react';

import { useDataTable } from '@proedis/data-views/data-table';
import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Pagination } from '@proedis/ui/data/pagination';
import { Table } from '@proedis/ui/data/table';
import { Stack } from '@proedis/ui/layout';

import type { DataTableState } from '@proedis/data-views/data-table';
import { ROUNDS } from '../../data/fixtures';

import { ROUND_COLUMNS } from './columns';
import { DATA_TABLE_LABELS } from './labels';


const INITIAL: DataTableState = { sort: [], page: 1, pageSize: 5, columns: {}, selection: { all: false, ids: [] }, search: '' };

/**
 * The engine alone, drawn by hand with the parts of ui: the model gives the rows of the page, the
 * columns on screen and the props of `Pagination` and `ColumnsMenu`. The state is the page's here, and
 * printed under the table as it changes: what an address or a server would receive.
 */
export default function Example(): React.ReactNode {
  const [ state, setState ] = React.useState(INITIAL);

  const table = useDataTable({
    columns      : ROUND_COLUMNS,
    rows         : ROUNDS,
    rowKey       : (round) => round.id,
    state,
    onStateChange: setState,
    pageSizes    : [ 5, 10 ]
  });

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <Stack direction={'horizontal'} justify={'end'}>
        <ColumnsMenu {...table.columnsMenu} labels={DATA_TABLE_LABELS.columns} />
      </Stack>
      <Table caption={'Rounds, drawn from the engine'}>
        <Table.Head>
          <Table.Row>
            {table.columns.map((column) => {
              const sort = table.sortOf(column.name);

              return sort === undefined
                ? <Table.Column key={column.name} name={column.name} align={column.align}>{column.header}</Table.Column>
                : (
                  <Table.Column
                    key={column.name}
                    name={column.name}
                    align={column.align}
                    sort={sort}
                    onSort={() => table.toggleSort(column.name)}
                  >
                    {column.header}
                  </Table.Column>
                );
            })}
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {table.rows.map((row) => (
            <Table.Row key={row.id}>
              {table.columns.map((column) => (
                <Table.Cell key={column.name}>{String(column.value?.(row.original) ?? '')}</Table.Cell>
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <Pagination {...table.pagination} labels={DATA_TABLE_LABELS.pagination} />
      <pre className={'overflow-x-auto rounded-md bg-muted p-3 text-xs'}>{JSON.stringify(state)}</pre>
    </Stack>
  );
}
