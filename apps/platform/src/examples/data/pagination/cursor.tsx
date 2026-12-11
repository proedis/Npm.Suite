import * as React from 'react';

import { Pagination } from '@proedis/ui/data/pagination';

import { PAGINATION_LABELS } from './labels';


/** A list read by a cursor: no count, so no last page, and the server says whether there is a next one */
export default function Example(): React.ReactNode {
  const [ page, setPage ] = React.useState(1);

  return (
    <Pagination
      page={page}
      pageSize={25}
      hasNextPage={page < 4}
      onPageChange={setPage}
      labels={PAGINATION_LABELS}
      className={'w-full'}
    />
  );
}
