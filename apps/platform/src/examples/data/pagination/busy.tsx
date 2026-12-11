import * as React from 'react';

import { Pagination } from '@proedis/ui/data/pagination';

import { PAGINATION_LABELS } from './labels';


/** A page that takes a moment to load: the position moves at once, the arrows wait for the rows */
export default function Example(): React.ReactNode {
  const [ page, setPage ] = React.useState(1);
  const [ busy, setBusy ] = React.useState(false);

  React.useEffect(() => {
    if (!busy) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setBusy(false), 900);
    return () => window.clearTimeout(timeout);
  }, [ busy ]);

  const handlePageChange = (next: number): void => {
    setPage(next);
    setBusy(true);
  };

  return (
    <Pagination
      page={page}
      pageSize={25}
      total={287}
      busy={busy}
      onPageChange={handlePageChange}
      labels={PAGINATION_LABELS}
      className={'w-full'}
    />
  );
}
