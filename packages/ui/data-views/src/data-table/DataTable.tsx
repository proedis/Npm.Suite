'use client';

import * as React from 'react';

import { splitBaseProps } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { Button } from '@proedis/ui/actions/button';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Pagination } from '@proedis/ui/data/pagination';
import { Table } from '@proedis/ui/data/table';

import type { BaseProps } from '@proedis/ui/core';
import type { ColumnsMenuResetLabels } from '@proedis/ui/data/columns-menu';
import type { PaginationLabels } from '@proedis/ui/data/pagination';
import type {
  TableColumnLength,
  TableColumnSizingProps,
  TableColumnSortProps,
  TableDensity,
  TableDividers,
  TableFrame,
  TableHeight
} from '@proedis/ui/data/table';
import { isCellContent, valueText } from './dataTableState';
import { useDataTable } from './useDataTable';

import type { DataTableColumn, DataTableState, DataTableStateChange } from './dataTableTypes';
import type { DataTableModel } from './useDataTable';


/* --------
 * Types Definition
 * -------- */

export interface DataTableLabels {
  /** The words of the pages under the table; with `pageSize` and `pageSizeMenu`, a menu of the sizes */
  readonly pagination?: PaginationLabels;

  /** The words of the menu of the columns: given, the menu stands over the table */
  readonly columns?: ColumnsMenuResetLabels;

  /** The button that asks for the rows again after an error, with `onRetry` */
  readonly retry?: string;
}

export interface StrictDataTableProps<Row> extends BaseProps {
  /** What the table is, for assistive technology */
  caption: string;

  /** Every column, those off screen included, in their order */
  columns: readonly DataTableColumn<Row>[];

  /** All the rows: the table sorts them and cuts the page. `undefined` while they load for the first time */
  rows: readonly Row[] | undefined;

  /** What identifies a row, unique in the table */
  rowKey: (row: Row) => string;

  /** The state, when the caller keeps it. Left out, the table keeps its own */
  state?: DataTableState;

  /** Where a state kept by the table starts */
  defaultState?: Partial<DataTableState>;

  /** Every change of the state, with what changed */
  onStateChange?: (state: DataTableState, change: DataTableStateChange) => void;

  /** The sizes of a page offered. Defaults to `25`, `50`, `100` */
  pageSizes?: readonly number[];

  /** Cut the rows into pages. Defaults to `true` */
  paginate?: boolean;

  /** The rows are being asked again, a refresh: the rows on screen stay, the body reports it */
  busy?: boolean;

  /** What went wrong loading the rows: shown in place of the rows */
  error?: React.ReactNode;

  /** Ask for the rows again: a button under the error, with `labels.retry` */
  onRetry?: () => void;

  /** What the table shows when it has no rows */
  empty: React.ReactNode;

  /** Every word the table shows around its rows */
  labels: DataTableLabels;

  /** How tall the rows are. Defaults to the one of the parts, `regular` */
  density?: TableDensity;

  /** The lines inside the table. Defaults to the one of the parts, `all` */
  dividers?: TableDividers;

  /** The lines around the table. Defaults to the one of the parts */
  frame?: TableFrame;

  /** Every other row tinted */
  striped?: boolean;

  /** `fill` for the height of the container, the rows scrolling under the headers */
  height?: TableHeight;

  /** The most the table grows before its rows scroll */
  maxHeight?: TableColumnLength;

  className?: string;
}

/** The labels of a table cut into pages: the words of its pages */
export type DataTablePagedLabels = DataTableLabels & Required<Pick<DataTableLabels, 'pagination'>>;

/** The pages and their words together: a table cut into pages with no words for them is a mistake */
export type DataTablePaginateProps =
  | { paginate: false }
  | { paginate?: true; labels: DataTablePagedLabels };

/** The retry and its word together: a button with no text, or a text with nothing to do, is a mistake */
export type DataTableRetryProps =
  | { onRetry?: never }
  | { onRetry: () => void; labels: DataTableLabels & Required<Pick<DataTableLabels, 'retry'>> };

export type DataTableProps<Row> = StrictDataTableProps<Row>
  & DataTablePaginateProps
  & DataTableRetryProps
  & Omit<React.ComponentProps<'div'>, keyof StrictDataTableProps<Row> | 'children'>;


/* --------
 * Helpers
 * -------- */

/** The measures of a column, narrowed to the one way of the parts it takes */
function sizingOf<Row>(column: DataTableColumn<Row>): TableColumnSizingProps {
  if (column.width !== undefined) {
    return { width: column.width };
  }

  if (column.grow !== undefined && column.grow !== false) {
    return { grow: column.grow, minWidth: column.minWidth };
  }

  return { minWidth: column.minWidth, maxWidth: column.maxWidth };
}

/** The order of a header: a sortable column shows its direction and asks the engine for the next one */
function sortPropsOf<Row>(model: DataTableModel<Row>, column: DataTableColumn<Row>): TableColumnSortProps {
  const sort = model.sortOf(column.name);

  return sort === undefined ? {} : { sort, onSort: () => model.toggleSort(column.name) };
}

/** A cell of a row: its value as text, the node its column draws, or an item from the content it gives */
function DataTableCell<Row>(props: { column: DataTableColumn<Row>; row: Row }): React.ReactNode {
  const { column, row } = props;

  const drawn = column.cell === undefined ? valueText(column.value?.(row)) : column.cell(row);

  if (isCellContent(drawn)) {
    return <Table.Cell {...drawn} />;
  }

  return <Table.Cell>{drawn}</Table.Cell>;
}


/* --------
 * Component Definition
 * -------- */

/**
 * A table run by its engine: give it the columns and the rows, it sorts them, cuts the pages and lets a
 * person choose the columns on screen, drawn with the parts of `@proedis/ui/data/table`.
 *
 * ```tsx
 * <DataTable
 *   caption={'Rounds'}
 *   columns={columns}
 *   rows={rounds}
 *   rowKey={(round) => round.id}
 *   empty={'No round today'}
 *   labels={labels}
 * />
 * ```
 *
 * `rows` left `undefined` is a first load, drawn as rows of bars; `busy` is a refresh, the rows staying
 * on screen. `error` takes the place of the rows, with a button that asks again when `onRetry` is given.
 * The state (order, page, size, columns) is the table's, or the caller's through `state` and
 * `onStateChange`; `useDataTable` is the same engine, for a table drawn by hand.
 *
 * Parts with a slot: `data-table` (the root, with `data-loading` and `data-error`), `data-table-tools`
 * (the row over the table), `data-table-error`, and the parts of the table, of `Pagination` and of
 * `ColumnsMenu` inside. No text ships: every word is in `labels`, `empty` and `error`.
 */
export function DataTable<Row>(props: DataTableProps<Row>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    busy = false,
    caption,
    className,
    columns,
    defaultState,
    density,
    dividers,
    empty,
    error,
    frame,
    height,
    labels,
    maxHeight,
    onRetry,
    onStateChange,
    pageSizes,
    paginate = true,
    rowKey,
    rows,
    state,
    striped,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Engine
  // ----
  const model = useDataTable({ columns, rows, rowKey, state, defaultState, onStateChange, pageSizes, paginate });

  const failed = error !== undefined && error !== null && error !== false;
  const { pagination } = labels;
  const sizeLabels = pagination?.pageSize !== undefined && pagination.pageSizeMenu !== undefined
    && model.pagination.pageSizes.length > 1
    ? { pageSize: pagination.pageSize, pageSizeMenu: pagination.pageSizeMenu }
    : undefined;


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={'sm'}
      data-slot={'data-table'}
      data-loading={model.loading || undefined}
      data-error={failed || undefined}
      className={cn('min-w-0', baseClasses, className)}
      {...rest}
    >
      {labels.columns !== undefined && (
        <Stack direction={'horizontal'} justify={'end'} gap={'sm'} data-slot={'data-table-tools'}>
          <ColumnsMenu {...model.columnsMenu} labels={labels.columns} />
        </Stack>
      )}

      <Table
        caption={caption}
        density={density}
        dividers={dividers}
        frame={frame}
        striped={striped}
        height={height}
        maxHeight={maxHeight}
      >
        <Table.Head>
          <Table.Row>
            {model.columns.map((column) => (
              <Table.Column
                key={column.name}
                name={column.name}
                align={column.align}
                overflow={column.overflow}
                pinned={column.pinned}
                hideBelow={column.hideBelow}
                hideFrom={column.hideFrom}
                {...sizingOf(column)}
                {...sortPropsOf(model, column)}
              >
                {column.header}
              </Table.Column>
            ))}
          </Table.Row>
        </Table.Head>

        <Table.Body busy={busy || model.loading}>
          {failed && (
            <Table.Empty>
              <Stack gap={'sm'} align={'center'} data-slot={'data-table-error'}>
                {error}
                {onRetry !== undefined && (
                  <Button size={'sm'} fill={'soft'} tone={'secondary'} onClick={onRetry}>{labels.retry}</Button>
                )}
              </Stack>
            </Table.Empty>
          )}

          {!failed && model.loading && <Table.SkeletonRows rows={Math.min(model.state.pageSize, 8)} />}

          {!failed && !model.loading && model.rows.length === 0 && <Table.Empty>{empty}</Table.Empty>}

          {!failed && model.rows.map((row) => (
            <Table.Row key={row.id}>
              {model.columns.map((column) => (
                <DataTableCell key={column.name} column={column} row={row.original} />
              ))}
            </Table.Row>
          ))}
        </Table.Body>
      </Table>

      {paginate && pagination !== undefined && !failed && model.total > 0 && (
        sizeLabels === undefined
          ? (
            <Pagination
              page={model.pagination.page}
              pageSize={model.pagination.pageSize}
              total={model.total}
              onPageChange={model.pagination.onPageChange}
              busy={busy}
              labels={pagination}
            />
          )
          : (
            <Pagination
              page={model.pagination.page}
              pageSize={model.pagination.pageSize}
              total={model.total}
              pageSizes={model.pagination.pageSizes}
              onPageChange={model.pagination.onPageChange}
              onPageSizeChange={model.pagination.onPageSizeChange}
              busy={busy}
              labels={{ ...pagination, ...sizeLabels }}
            />
          )
      )}
    </Stack>
  );

}

DataTable.displayName = 'DataTable';
