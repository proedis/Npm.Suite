import type { DataTablePagedLabels } from '@proedis/data-views/data-table';

import { SIZED_LABELS } from '../../data/pagination/labels';


/** Every word of a list of customers, the application's: the package ships none */
export const DATA_LIST_LABELS = {
  pagination: SIZED_LABELS,
  retry     : 'Try again',
  sort      : {
    trigger   : 'Sort',
    menu      : 'Sort the customers by',
    none      : 'As they come',
    ascending : (header) => `${header}, A to Z`,
    descending: (header) => `${header}, Z to A`
  },
  search: {
    field      : 'Search the customers',
    placeholder: 'Name, code, town…',
    clear      : 'Clear the search'
  },
  count: (total) => (total === 1 ? '1 customer' : `${total} customers`)
} satisfies DataTablePagedLabels;
