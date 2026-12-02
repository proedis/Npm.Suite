/**
 * @proedis/data-views/data-table
 *
 * `DataTable`, the table of every list, on the parts of `@proedis/ui/data/table`; `useDataTable`, the
 * engine it runs on, for a table drawn otherwise; `DataTableFormatsProvider` (how the values of the
 * kinds read) and `sortingToFields` (the order as the server wants it). Runs on
 * `@tanstack/react-table` and `@base-ui/react`, peers of this package.
 */

export * from './DataTable';

export * from './dataTableFormats';

export * from './useDataTable';

export { sortingToFields } from './dataTableState';

export type * from './dataTableTypes';
