import type { DataTablePagedLabels } from '@proedis/data-views/data-table';

import { SIZED_LABELS } from '../../data/pagination/labels';
import { ALL_LABELS } from '../../data/selection-bar/labels';
import { COLUMNS_LABELS } from '../../data/columns-menu/labels';


/** Every word of a table, the application's: the package ships none */
export const DATA_TABLE_LABELS = {
  pagination: SIZED_LABELS,
  columns   : COLUMNS_LABELS,
  retry     : 'Try again',
  selection : {
    bar : ALL_LABELS,
    page: 'Choose the rounds of the page',
    row : (name) => `Choose ${name}`
  },
  actions: {
    column: 'Actions',
    more  : 'More actions',
    menu  : (name) => `Actions on ${name}`
  }
} satisfies DataTablePagedLabels;
