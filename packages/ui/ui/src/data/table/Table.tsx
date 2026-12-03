'use client';

import * as React from 'react';

import { useEnhancedEffect } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';


import { TableContext, TableSlotContext, useTableColumn, useTableContext, useTableSlot } from './tableContext';
import { columnsTemplate, createTableStore, NO_COLUMNS } from './tableStore';

import type { BaseProps } from '../../core/base';

import type { TableContextValue, TableSlot } from './tableContext';
import type { TableColumnEntry } from './tableStore';


/* --------
 * Classes
 * -------- */

/**
 * The root is the scroller, and it reports how the table is laid out: `native` until the headers have
 * registered their columns (the first paint of a page rendered on the server), `grid` after.
 */
const ROOT = 'group relative w-full overflow-auto bg-card text-card-foreground';

/*
 * In the grid the `<table>` holds the tracks, one per column, and is at least as wide as the scroller:
 * as wide as its tracks when they need more, so the scroller scrolls the whole table, rows included.
 */
const TABLE = [
  'w-full border-separate border-spacing-0 text-sm',
  // eslint-disable-next-line no-restricted-syntax -- tracks counted from the headers: no layout primitive renders a <table>
  'group-data-[layout=grid]:grid group-data-[layout=grid]:grid-cols-(--table-columns)',
  'group-data-[layout=grid]:w-max group-data-[layout=grid]:min-w-full'
].join(' ');

/*
 * A section and a row are subgrids spanning every track: the widest cell of a column sizes it in every
 * row, as the browser's table does, while each row stays a box of its own.
 */
const SUBGRID = [
  // eslint-disable-next-line no-restricted-syntax -- a section or a row on the tracks of the table: no primitive renders one
  'group-data-[layout=grid]:grid group-data-[layout=grid]:grid-cols-subgrid',
  'group-data-[layout=grid]:col-span-full'
].join(' ');

/** What a header and a cell share: the height of a row, the room at the sides, the line under it */
const CELL_BASE = [
  'h-8 px-3 align-middle whitespace-nowrap border-b border-border',
  'group-data-[layout=grid]:content-center',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring'
].join(' ');

const CELL = cn(CELL_BASE, 'text-foreground group-last/row:border-b-0');

const COLUMN = cn(CELL_BASE, 'bg-muted text-start text-xs font-semibold text-muted-foreground');

/** A cell covering more than one column: `colSpan` in the browser's table, the same span in the grid */
const SPANNING = 'col-span-(--table-cell-span)';


/* --------
 * Root
 * -------- */

export interface StrictTableProps extends BaseProps {
  /** The name of the table, for assistive technology; visible only with `showCaption` */
  caption: string;

  /** Show the caption above the table. Defaults to `false`, read by assistive technology alone */
  showCaption?: boolean;

  /**
   * The props of the `<table>` inside the root, which is its scroller: its ref, a `role` of `grid`, its
   * `aria-*` and the handlers of a keyboard model. Everything else goes on the root
   */
  tableProps?: Omit<React.ComponentProps<'table'>, 'children' | 'className'>;

  children?: React.ReactNode;
}

export type TableProps = StrictTableProps & Omit<React.ComponentProps<'div'>, keyof StrictTableProps>;

/** On the server no header has registered yet: the table is the browser's until the client takes over */
const serverColumns = (): readonly TableColumnEntry[] => NO_COLUMNS;

/**
 * A table drawn from its parts, with no data and no logic of its own: the rows are the caller's, the
 * order, the selection and the pages too. The columns are declared once, by the headers of `Table.Head`,
 * and every cell of a row belongs to the column at its position.
 */
function TableRoot(props: TableProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    caption,
    children,
    className,
    showCaption = false,
    style,
    tableProps,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal State
  // ----
  const [ store ] = React.useState(createTableStore);

  const columns = React.useSyncExternalStore(store.subscribe, store.getColumns, serverColumns);


  // ----
  // Layout Computation
  // ----
  const layout = columns.length ? 'grid' : 'native';

  const role = tableProps?.role;

  const context: TableContextValue = {
    store,
    cellRole: role === 'grid' || role === 'treegrid' ? 'gridcell' : 'cell'
  };

  const rootStyle = (layout === 'grid'
    ? { ...style, '--table-columns': columnsTemplate(columns) }
    : style) as React.CSSProperties | undefined;


  // ----
  // Component Render
  // ----
  return (
    <TableContext value={context}>
      <div
        data-slot={'table'}
        data-layout={layout}
        data-show-caption={showCaption || undefined}
        className={cn(ROOT, baseClasses, className)}
        style={rootStyle}
        {...rest}
      >
        {/*
          * The roles are the ones the elements already have: written out because a browser may drop the
          * semantics of a table whose elements are drawn as a grid
          */}
        <table role={'table'} {...tableProps} data-slot={'table-element'} className={TABLE}>
          <caption
            data-slot={'table-caption'}
            className={showCaption ? 'col-span-full pb-2 text-start text-sm font-semibold text-foreground' : 'sr-only'}
          >
            {caption}
          </caption>
          {children}
        </table>
      </div>
    </TableContext>
  );

}


/* --------
 * Sections
 * -------- */

export interface StrictTableHeadProps extends BaseProps {
  /**
   * Hide the headers from the eye and keep them for assistive technology: a table that shows no header
   * still declares its columns here, and a screen reader still reads them
   */
  visuallyHidden?: boolean;

  children?: React.ReactNode;
}

export type TableHeadProps = StrictTableHeadProps & Omit<React.ComponentProps<'thead'>, keyof StrictTableHeadProps>;

/** The row of the headers, where the columns of the table are declared */
function TableHead(props: TableHeadProps): React.ReactNode {
  const { className, visuallyHidden = false, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <thead
      role={'rowgroup'}
      data-slot={'table-head'}
      data-visually-hidden={visuallyHidden || undefined}
      className={cn(SUBGRID, visuallyHidden && 'sr-only', baseClasses, className)}
      {...rest}
    />
  );
}

export interface StrictTableBodyProps extends BaseProps {
  children?: React.ReactNode;
}

export type TableBodyProps = StrictTableBodyProps & Omit<React.ComponentProps<'tbody'>, keyof StrictTableBodyProps>;

function TableBody(props: TableBodyProps): React.ReactNode {
  const { className, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);
  return <tbody role={'rowgroup'} data-slot={'table-body'} className={cn(SUBGRID, baseClasses, className)} {...rest} />;
}


/* --------
 * Row
 * -------- */

/**
 * How many columns a child of a row covers: its `colSpan`, one for any other child, none for an empty
 * one. React hands an empty child (`{cond && <Table.Cell />}` when the condition is false) to the
 * callback as `null`, and it must take no position: the grid has no track for it, so a position given to
 * it would leave every cell after it in a column it is not drawn in.
 */
function spanOf(child: React.ReactNode): number {
  if (child === null || child === undefined || typeof child === 'boolean') {
    return 0;
  }

  if (React.isValidElement<{ colSpan?: unknown }>(child)) {
    const { colSpan } = child.props;
    if (typeof colSpan === 'number' && Number.isInteger(colSpan) && colSpan > 1) {
      return colSpan;
    }
  }

  return 1;
}

/**
 * The position of every child of a row: the sum of the spans before it. A column left out by the same
 * condition in the header and in the rows leaves the others in order, since neither takes a position.
 */
function slotsOf(children: React.ReactNode): TableSlot[] {
  const spans = React.Children.map(children, spanOf) ?? [];

  return spans.reduce<TableSlot[]>((slots, span) => {
    const previous = slots.at(-1);
    return [ ...slots, { position: previous ? previous.position + previous.span : 0, span } ];
  }, []);
}

export interface StrictTableRowProps extends BaseProps {
  /**
   * The cells of the row. The n-th cell belongs to the n-th column, counted with the span of the cells
   * before it
   */
  children?: React.ReactNode;
}

export type TableRowProps = StrictTableRowProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableRowProps>;

function TableRow(props: TableRowProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { children, className, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const slots = slotsOf(children);


  // ----
  // Component Render
  // ----
  return (
    <tr role={'row'} data-slot={'table-row'} className={cn('group/row', SUBGRID, baseClasses, className)} {...rest}>
      {React.Children.map(children, (child, index) => (
        <TableSlotContext value={slots[index] ?? null}>{child}</TableSlotContext>
      ))}
    </tr>
  );

}


/* --------
 * Column
 * -------- */

export interface StrictTableColumnProps extends BaseProps {
  /**
   * What identifies the column: every cell of it reports it as `data-column`, so a stylesheet reaches a
   * whole column with one selector. Unique in the table. The header shows its children, not its name
   */
  name: string;

  /** What the header shows */
  children?: React.ReactNode;
}

export type TableColumnProps = StrictTableColumnProps
  & Omit<React.ComponentProps<'th'>, keyof StrictTableColumnProps | 'colSpan' | 'scope'>;

/**
 * The header of a column, and the column itself: mounted, it registers the column at its position, so
 * the table counts its columns and every cell at that position belongs to it.
 */
function TableColumn(props: TableColumnProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { className, name, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { store } = useTableContext();
  const position = useTableSlot()?.position;


  // ----
  // Lifecycle Events
  // ----
  /** Before the paint, so a table rendered on the client never shows itself without its columns */
  useEnhancedEffect(() => {
    if (!store || position === undefined) {
      return undefined;
    }

    return store.register({ name, position });
  }, [ store, name, position ]);


  // ----
  // Component Render
  // ----
  return (
    <th
      scope={'col'}
      role={'columnheader'}
      data-slot={'table-column'}
      data-column={name}
      className={cn(COLUMN, baseClasses, className)}
      {...rest}
    />
  );

}


/* --------
 * Cell
 * -------- */

export interface StrictTableCellProps extends BaseProps {
  /**
   * How many columns the cell covers, from its own position. The cells after it move along by as many
   * columns, and the cell belongs to the first one it covers. Defaults to `1`
   */
  colSpan?: number;

  children?: React.ReactNode;
}

export type TableCellProps = StrictTableCellProps & Omit<React.ComponentProps<'td'>, keyof StrictTableCellProps>;

/** A value, in the column at its position: it reports the name of that column as `data-column` */
function TableCell(props: TableCellProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { className, colSpan, style, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { cellRole } = useTableContext();
  const column = useTableColumn();


  // ----
  // Layout Computation
  // ----
  const span = colSpan !== undefined && colSpan > 1 ? colSpan : undefined;

  const cellStyle = (span ? { ...style, '--table-cell-span': span } : style) as React.CSSProperties | undefined;


  // ----
  // Component Render
  // ----
  return (
    <td
      role={cellRole}
      colSpan={span}
      data-slot={'table-cell'}
      data-column={column?.name}
      className={cn(CELL, span && SPANNING, baseClasses, className)}
      style={cellStyle}
      {...rest}
    />
  );

}


/* --------
 * Compound
 * -------- */

TableRoot.displayName = 'Table';
TableHead.displayName = 'Table.Head';
TableBody.displayName = 'Table.Body';
TableRow.displayName = 'Table.Row';
TableColumn.displayName = 'Table.Column';
TableCell.displayName = 'Table.Cell';

export const Table = Object.assign(TableRoot, {
  Head  : TableHead,
  Body  : TableBody,
  Row   : TableRow,
  Column: TableColumn,
  Cell  : TableCell
});
