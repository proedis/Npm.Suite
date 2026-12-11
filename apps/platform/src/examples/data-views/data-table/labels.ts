import type { DataTablePagedLabels } from '@proedis/data-views/data-table';

import { SIZED_LABELS } from '../../data/pagination/labels';
import { COLUMNS_LABELS } from '../../data/columns-menu/labels';


/** Every word of a table, the application's: the package ships none */
export const DATA_TABLE_LABELS = {
  pagination: SIZED_LABELS,
  columns   : COLUMNS_LABELS,
  retry     : 'Try again'
} satisfies DataTablePagedLabels;
