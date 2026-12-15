'use client';

import * as React from 'react';

import { DataTable } from '../data-table/DataTable';

import type {
  DataTableActionsProps,
  DataTableDetailProps,
  DataTableFiltersProps,
  DataTableModeProps,
  DataTablePaginateProps,
  DataTableProps,
  DataTableRetryProps,
  DataTableSelectionProps,
  StrictDataTableProps
} from '../data-table/DataTable';
import type { DataTableCellContent, DataTableColumn } from '../data-table/dataTableTypes';


/* --------
 * Types Definition
 * -------- */

/** What a table has that a list does not: its columns, its measures, its lines, its totals */
type TableOnly =
  | 'columns' | 'cards' | 'virtualized' | 'resizable' | 'density' | 'dividers' | 'frame' | 'striped'
  | 'height' | 'maxHeight' | 'aggregates';

export interface StrictDataListProps<Row> extends Omit<StrictDataTableProps<Row>, TableOnly> {
  /**
   * What the list knows of a row besides its drawing, with the names of the columns of a table: what the
   * search looks in, what the menu of the orders offers (`sortable`), what a filter or a group reads. None
   * is drawn
   */
  fields: readonly DataTableColumn<Row>[];

  /** How a row is drawn: an item (`leading`, `eyebrow`, `title`, `description`, `trailing`), or a node */
  item: (row: Row) => React.ReactNode | DataTableCellContent;
}

export type DataListProps<Row> = StrictDataListProps<Row>
  & DataTableFiltersProps<Row>
  & DataTableDetailProps<Row>
  & DataTableModeProps
  & DataTablePaginateProps
  & DataTableRetryProps
  & DataTableSelectionProps<Row>
  & DataTableActionsProps<Row>
  & Omit<React.ComponentProps<'div'>, keyof StrictDataListProps<Row> | 'children'>;


/* --------
 * Component Definition
 * -------- */

/**
 * A list of records run by the engine of `DataTable`: the same state (search, order, filters, pages,
 * choice), the same words, the same modes, in memory or on a server, drawn as the items of one list on a
 * surface. `fields` are what the engine reads of a row, `item` what the list draws of it. `onEndReached` and
 * `loadingMore` load more as it scrolls, with a line after the last item that asks once it nears the view.
 *
 * ```tsx
 * <DataList
 *   caption={'Customers'}
 *   fields={[ { name: 'name', header: 'Name', value: (c) => c.name, sortable: true } ]}
 *   item={(c) => ({ leading: <Avatar name={c.name} />, title: c.name, description: c.code })}
 *   rows={customers}
 *   rowKey={(c) => c.id}
 *   empty={'No customer'}
 *   labels={labels}
 * />
 * ```
 */
export function DataList<Row>(props: DataListProps<Row>): React.ReactNode {
  const { fields, item, ...others } = props;

  const table = {
    ...others,
    columns: fields,
    cards  : { below: 'always', layout: 'item', item }
  } as unknown as DataTableProps<Row>;

  return <DataTable {...table} />;
}

DataList.displayName = 'DataList';
