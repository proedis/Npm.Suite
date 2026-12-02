import * as React from 'react';

import { Pagination } from '@proedis/ui/data/pagination';

import type { PaginationLabels } from '@proedis/ui/data/pagination';


const LABELS: PaginationLabels = {
  rowsPerPage : 'Rows per page',
  firstPage   : 'First page',
  previousPage: 'Previous page',
  nextPage    : 'Next page',
  lastPage    : 'Last page',
  range       : (from, to, total) => `${from}-${to} of ${total}`
};


export default function Example(): React.ReactNode {
  const [ page, setPage ] = React.useState(0);
  const [ size, setSize ] = React.useState(50);

  return (
    <Pagination
      pageIndex={page}
      pageSize={size}
      rowCount={312}
      pageSizeOptions={[ 25, 50, 100 ]}
      onPageChange={setPage}
      onPageSizeChange={(next) => {
        setSize(next);
        setPage(0);
      }}
      labels={LABELS}
      className={'w-full'}
    />
  );
}
