import type { DataTablePagedLabels } from '@proedis/data-views/data-table';

import { SIZED_LABELS } from '../../data/pagination/labels';
import { filtersBarLabels } from '../../data/labels';
import { ALL_LABELS } from '../../data/selection-bar/labels';
import { COLUMNS_LABELS } from '../../data/columns-menu/labels';


/** Every word of a table, the application's: the package ships none */
export const DATA_TABLE_LABELS = {
  pagination: SIZED_LABELS,
  columns   : { ...COLUMNS_LABELS, unavailable: 'Not enough room at this width' },
  retry     : 'Try again',
  refreshing: 'Updating the rounds',
  resize    : (header) => `Width of ${header}`,
  filters   : filtersBarLabels,
  total     : 'Total',
  group     : {
    trigger: 'Group by',
    menu   : 'Group the rounds by',
    none   : 'No group',
    empty  : 'None',
    count  : (count) => (count === 1 ? '1 round' : `${count} rounds`),
    toggle : (value) => `Fold or unfold ${value}`
  },
  sort: {
    trigger   : 'Sort',
    menu      : 'Sort the rounds by',
    none      : 'As they come',
    ascending : (header) => `${header}, lowest first`,
    descending: (header) => `${header}, highest first`
  },
  detail: {
    column: 'Details',
    toggle: (name) => `Details of ${name}`
  },
  selection : {
    bar : ALL_LABELS,
    page: 'Choose the rounds of the page',
    row : (name) => `Choose ${name}`
  },
  search: {
    field      : 'Search the rounds',
    placeholder: 'Code, district, vehicle…',
    clear      : 'Clear the search'
  },
  count  : (total) => (total === 1 ? '1 round' : `${total} rounds`),
  actions: {
    column: 'Actions',
    more  : 'More actions',
    menu  : (name) => `Actions on ${name}`
  }
} satisfies DataTablePagedLabels;
