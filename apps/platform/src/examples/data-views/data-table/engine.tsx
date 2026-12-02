import * as React from 'react';

import { useDataTable } from '@proedis/data-views/data-table';
import { Pagination } from '@proedis/ui/data/pagination';
import { Table, tableTrack } from '@proedis/ui/data/table';
import { Stack } from '@proedis/ui/layout';

import { ROUNDS } from '../../data/fixtures';

import { roundColumns, roundLabels } from './rounds';


/** Three columns of the module of the entity, the rest left out */
const COLUMNS = roundColumns.filter((column) => [ 'code', 'district', 'stops' ].includes(column.id));

const ROWS = ROUNDS.slice(0, 30);


export default function Example(): React.ReactNode {
  /* The engine alone: state, rows and pages, drawn here with the parts of a table */
  const table = useDataTable({
    columns        : COLUMNS,
    data           : ROWS,
    getRowId       : (round) => round.id,
    mode           : 'client',
    pageSizeOptions: [ 5, 10 ],
    defaultSorting : [ { id: 'code', desc: false } ]
  });

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <Table caption={'Collection rounds'} columns={[ tableTrack.width('sm'), tableTrack.fill(), tableTrack.width('xs') ]} borders={'all'}>
        <Table.Head>
          <Table.Row>
            {table.visibleColumns.map((column) => (
              <Table.HeaderCell
                key={column.id}
                align={column.kind === 'number' ? 'end' : 'start'}
                sort={table.sorting.direction(column.id)}
                onSort={(event) => table.sorting.toggle(column.id, event.shiftKey)}
              >
                {column.header}
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {table.rows.map((row) => (
            <Table.Row key={row.id}>
              <Table.Cell>{row.original.code}</Table.Cell>
              <Table.Cell>{row.original.district}</Table.Cell>
              <Table.Cell align={'end'}>{row.original.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      <Pagination
        pageIndex={table.state.pageIndex}
        pageSize={table.state.pageSize}
        rowCount={table.rowCount}
        shown={table.rows.length}
        pageSizeOptions={table.pageSizeOptions}
        onPageChange={table.setPage}
        onPageSizeChange={table.setPageSize}
        labels={roundLabels}
      />
    </Stack>
  );
}
