import type { DataTableColumn } from '@proedis/data-views/data-table';

import type { VehicleType } from './fixtures';


/** A code and a name: the columns of every selector of CD Next */
export const TYPE_COLUMNS: readonly DataTableColumn<VehicleType>[] = [
  { name: 'code', header: 'Code', value: (type) => type.code, sortable: true },
  { name: 'name', header: 'Name', value: (type) => type.name, sortable: true, grow: true }
];
