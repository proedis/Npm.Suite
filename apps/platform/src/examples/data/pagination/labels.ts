import type { PaginationLabels, PaginationSizeLabels } from '@proedis/ui/data/pagination';


/** The words of the navigation, the application's: the package ships none */
export const PAGINATION_LABELS: PaginationLabels = {
  navigation: 'Pages of the rounds',
  first     : 'First page',
  previous  : 'Previous page',
  next      : 'Next page',
  last      : 'Last page',
  range     : ({ from, to, total }) => (total === undefined ? `${from}–${to}` : `${from}–${to} of ${total}`)
};

/** The same, with the words of a size and the name of their menu */
export const SIZED_LABELS: PaginationSizeLabels = {
  ...PAGINATION_LABELS,
  pageSize    : (size) => `${size} per page`,
  pageSizeMenu: 'Rows per page'
};
