import * as React from 'react';

import { Pagination } from '@proedis/ui/data/pagination';

import { SIZED_LABELS } from './labels';


/** A list of 287 rounds: the size of a page, the position, four arrows */
export default function Example(): React.ReactNode {
  const [ page, setPage ] = React.useState(1);
  const [ pageSize, setPageSize ] = React.useState(25);

  const handlePageSizeChange = (size: number): void => {
    setPageSize(size);
    setPage(1);
  };

  return (
    <Pagination
      page={page}
      pageSize={pageSize}
      total={287}
      pageSizes={[ 10, 25, 50, 100 ]}
      onPageChange={setPage}
      onPageSizeChange={handlePageSizeChange}
      labels={SIZED_LABELS}
      className={'w-full'}
    />
  );
}
