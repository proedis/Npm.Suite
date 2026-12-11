import * as React from 'react';

import { Pagination } from '@proedis/ui/data/pagination';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { ROUNDS } from '../fixtures';

import { SIZED_LABELS } from './labels';


/** Under a table, in the footer of its card: the rows of the page are the caller's to slice */
export default function Example(): React.ReactNode {
  const [ page, setPage ] = React.useState(1);
  const [ pageSize, setPageSize ] = React.useState(5);

  const rows = ROUNDS.slice((page - 1) * pageSize, page * pageSize);

  const handlePageSizeChange = (size: number): void => {
    setPageSize(size);
    setPage(1);
  };

  return (
    <Surface className={'overflow-hidden'}>
      <Table caption={'Rounds of the month'}>
        <Table.Head>
          <Table.Row>
            <Table.Column name={'code'}>Round</Table.Column>
            <Table.Column name={'district'} grow>District</Table.Column>
            <Table.Column name={'driver'}>Driver</Table.Column>
            <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {rows.map((round) => (
            <Table.Row key={round.id}>
              <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
              <Table.Cell>{round.district}</Table.Cell>
              <Table.Cell>{round.driver.name}</Table.Cell>
              <Table.Cell>{round.stops}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <Surface.Footer>
        <Pagination
          page={page}
          pageSize={pageSize}
          total={ROUNDS.length}
          pageSizes={[ 5, 10, 25 ]}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
          labels={SIZED_LABELS}
          className={'w-full'}
        />
      </Surface.Footer>
    </Surface>
  );
}
