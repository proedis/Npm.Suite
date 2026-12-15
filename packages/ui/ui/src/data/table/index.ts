/**
 * @proedis/ui/data/table
 *
 * `Table` (`.Head`, `.Body`, `.Footer`, `.Row`, `.RowTrigger`, `.RowDetail`, `.Column`, `.Cell`,
 * `.Empty`, `.SkeletonRows`), the parts a table of the suite is drawn with. The headers of `Table.Head`
 * declare the columns, and every cell belongs to the column at its position. No data, no engine: the tables that
 * load, sort and page are in `@proedis/data-views`.
 */

export * from './Table';

export type {
  TableColumnAlign,
  TableColumnKind,
  TableColumnKindProps,
  TableColumnLength,
  TableColumnOverflow,
  TableColumnPin,
  TableColumnResizeProps,
  TableColumnSizing,
  TableColumnSizingProps,
  TableColumnSortProps,
  TableSortDirection
} from './tableSizing';
