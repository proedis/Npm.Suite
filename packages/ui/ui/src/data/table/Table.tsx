'use client';

import * as React from 'react';

import { optionalContextBuilder } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Skeleton } from '../../primitives/Skeleton';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import type { BaseProps } from '../../core/base';
import type { Tone } from '../../core/tone';


/* --------
 * Types Definition
 * -------- */

/** How tall the rows are and how much room the cells keep at their sides */
export type TableDensity = 'compact' | 'regular' | 'comfortable';

/** The lines the table draws: between the rows, between the columns, both, or none */
export type TableBorders = 'rows' | 'columns' | 'all' | 'none';

/** The tone of a row, or `default` for none: a soft fill of the tone, read by every cell */
export type TableRowTone = Tone | 'default';

/** The ink of a cell, or `default` for the standard one */
export type TableCellTone = Exclude<Tone, 'secondary' | 'primary'> | 'default';

/** The side a cell keeps to while the table scrolls sideways */
export type TableCellPin = 'start' | 'end';

export type TableCellAlign = 'start' | 'center' | 'end';

/** The order of a sortable column, `false` when it is not the one the rows are ordered by */
export type TableSortDirection = 'asc' | 'desc' | false;


/* --------
 * Context
 * -------- */

interface TableContextValue {
  readonly layout: 'auto' | 'grid';

  /** How many columns the table has, for the rows that span all of them */
  readonly columnCount: number | undefined;
}

const [ TableContext, useTableContext ] = optionalContextBuilder<TableContextValue>(
  'Table',
  { layout: 'auto', columnCount: undefined }
);


/* --------
 * Classes
 * -------- */

/**
 * The root is the scroller, and it carries every choice of the table as a `data-*` its parts read
 * through the `group` of the root: one attribute to retune them all from a product's stylesheet.
 */
const ROOT = [
  'group relative w-full overflow-auto bg-card text-card-foreground',
  '[--table-cell-x:calc(var(--spacing)*3)]',
  'data-[density=compact]:[--table-cell-x:calc(var(--spacing)*2)]',
  'data-[density=comfortable]:[--table-cell-x:calc(var(--spacing)*4)]',
  'data-[borders=all]:rounded-md data-[borders=all]:border data-[borders=all]:border-border'
].join(' ');

/*
 * In a grid layout every row lays its cells on the template of the root: a row is a box of its own
 * (a virtualized body positions it alone), and the template is free of content, so every row agrees.
 */
const TABLE = [
  'w-full border-separate border-spacing-0 text-sm',
  'group-data-[layout=grid]:block'
].join(' ');

const SECTION = 'group-data-[layout=grid]:block';

const ROW = [
  'group/row [--row-bg:var(--color-card)]',

  /* A grid row: a grid of its own on the template of the root, its cells on tracks the caller sized */
  // eslint-disable-next-line no-restricted-syntax -- a <tr> on a template of tracks: no layout primitive renders one
  'group-data-[layout=grid]:grid group-data-[layout=grid]:grid-cols-(--table-columns)',

  /* The order of precedence: chosen, then highlighted, then the tone, then the stripes and the pointer */
  'data-selected:[--row-bg:var(--color-primary-soft)]',
  'not-data-selected:data-highlighted:[--row-bg:var(--color-accent)]',
  'not-data-selected:not-data-highlighted:data-[tone=muted]:[--row-bg:var(--color-muted-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=secondary]:[--row-bg:var(--color-secondary-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=primary]:[--row-bg:var(--color-primary-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=success]:[--row-bg:var(--color-success-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=warning]:[--row-bg:var(--color-warning-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=destructive]:[--row-bg:var(--color-destructive-soft)]',
  'not-data-selected:not-data-highlighted:data-[tone=info]:[--row-bg:var(--color-info-soft)]',
  'group-data-striped:even:not-data-selected:not-data-highlighted:data-[tone=default]:[--row-bg:var(--color-muted)]',
  'data-interactive:not-data-selected:data-[tone=default]:hover:[--row-bg:var(--color-accent)]',
  'data-interactive:cursor-pointer data-disabled:opacity-60',

  /* The soft badges of a filled row get a ring, to stay apart from the fill */
  '[&:is([data-selected],[data-highlighted],:hover)_[data-slot=badge][data-fill=soft]]:inset-ring',
  '[&:is([data-selected],[data-highlighted],:hover)_[data-slot=badge][data-fill=soft]]:inset-ring-foreground/20'
].join(' ');

/** What a header cell and a body cell share: the height of the density, the room, the lines, the pin */
const CELL_BASE = [
  'h-8 px-(--table-cell-x) align-middle whitespace-nowrap',
  'group-data-[density=compact]:h-7 group-data-[density=comfortable]:h-10',
  'group-data-[layout=grid]:content-center',
  'group-data-[borders=rows]:border-b group-data-[borders=all]:border-b border-border',
  'group-data-[borders=columns]:border-e group-data-[borders=all]:border-e group-data-[borders=columns]:last:border-e-0',
  'group-data-[borders=all]:last:border-e-0',
  'data-[align=center]:text-center data-[align=end]:text-end',
  'data-[pinned=start]:sticky data-[pinned=start]:start-0 data-[pinned=start]:z-10 data-[pinned=start]:border-e',
  'data-[pinned=end]:sticky data-[pinned=end]:end-0 data-[pinned=end]:z-10 data-[pinned=end]:border-s',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring'
].join(' ');

const CELL = [
  CELL_BASE,
  /* The fill of the row over the card: a soft tone is translucent, and a pinned cell must stay opaque */
  'bg-card bg-linear-to-b from-(--row-bg) to-(--row-bg) text-foreground group-last/row:border-b-0',

  /* A highlighted row is marked at its start, where the eye begins to read it */
  'group-data-highlighted/row:first:border-s-2 group-data-highlighted/row:first:border-s-primary',
  'data-[tone=muted]:text-muted-foreground data-[tone=success]:text-success data-[tone=warning]:text-warning',
  'data-[tone=destructive]:text-destructive data-[tone=info]:text-info'
].join(' ');

const HEADER_CELL = [
  CELL_BASE,
  'border-b bg-muted text-start text-xs font-semibold text-muted-foreground',
  'group-data-sticky-header:sticky group-data-sticky-header:top-0 group-data-sticky-header:z-20',
  'group-data-sticky-header:data-pinned:z-30'
].join(' ');

const SORT_BUTTON = [
  'cursor-pointer rounded-sm text-inherit hover:text-foreground',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring'
].join(' ');

/** A column that holds what it holds and nothing more: one pixel wide, so the table gives it its content */
const ACTIONS_WIDTH = 'group-data-[layout=auto]:w-px';


/* --------
 * Glyphs
 * -------- */

const SORT_PATHS = {
  asc : [ 'm5 12 7-7 7 7', 'M12 19V5' ],
  desc: [ 'M12 5v14', 'm19 12-7 7-7-7' ],
  none: [ 'm7 15 5 5 5-5', 'm7 9 5-5 5 5' ]
} as const;

function SortGlyph(props: { direction: keyof typeof SORT_PATHS }): React.ReactNode {
  return (
    <svg
      viewBox={'0 0 24 24'}
      fill={'none'}
      stroke={'currentColor'}
      strokeWidth={2}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
      aria-hidden={'true'}
      focusable={'false'}
      data-slot={'table-sort-glyph'}
      className={'size-3.5 shrink-0'}
    >
      {SORT_PATHS[props.direction].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}


/* --------
 * Root
 * -------- */

export interface StrictTableProps extends BaseProps {
  /** The name of the table, for assistive technology; visible only with `showCaption` */
  caption: string;

  /** Show the caption above the table. Defaults to `false`, read by assistive technology alone */
  showCaption?: boolean;

  /**
   * The tracks of the columns, one per column, built with `tableTrack`. Given, the table is drawn as a
   * grid with every row on this template, which a virtualized body needs; left out, it is a table with
   * the browser's layout, where each column takes the width of its content.
   */
  columns?: readonly string[];

  /** How many columns the table has, for the rows that span them all. Defaults to the count of `columns` */
  columnCount?: number;

  /** Defaults to `regular` */
  density?: TableDensity;

  /** Defaults to `rows` */
  borders?: TableBorders;

  /** A fill on every other row of the body */
  striped?: boolean;

  /** Keep the header in view while the rows scroll under it: give the table a height for it to scroll */
  stickyHeader?: boolean;

  /** The tallest the table may grow before its rows scroll, a length of CSS */
  maxHeight?: string;

  /**
   * The props of the `<table>` inside the root, which is its scroller: its ref, a `role` of `grid`, its
   * `aria-*` and the handlers of a keyboard model. Everything else goes on the root
   */
  tableProps?: Omit<React.ComponentProps<'table'>, 'children' | 'className'>;

  children?: React.ReactNode;
}

export type TableProps = StrictTableProps & Omit<React.ComponentProps<'div'>, keyof StrictTableProps>;


const DEFAULT_VARIANTS = { density: 'regular', borders: 'rows' } as const satisfies Pick<StrictTableProps, 'density' | 'borders'>;


/**
 * A table drawn from its parts, with no data and no logic of its own: the rows are the caller's, the
 * order, the selection and the pages too. What it owns is how a table of the suite looks and is laid
 * out, the choices of a product reported as `data-*`, and the column of the actions sized by what it
 * holds. `@proedis/data-views` builds its tables on it.
 */
function TableRoot(props: TableProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    borders = DEFAULT_VARIANTS.borders,
    caption,
    children,
    className,
    columnCount,
    columns,
    density = DEFAULT_VARIANTS.density,
    maxHeight,
    showCaption = false,
    stickyHeader = false,
    striped = false,
    style,
    tableProps,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const layout = columns?.length ? 'grid' : 'auto';

  const context: TableContextValue = { layout, columnCount: columnCount ?? columns?.length };

  const rootStyle = {
    ...style,
    ...(maxHeight ? { maxHeight } : {}),
    ...(columns?.length ? { '--table-columns': columns.join(' ') } : {})
  } as React.CSSProperties;


  // ----
  // Component Render
  // ----
  return (
    <TableContext value={context}>
      <div
        data-slot={'table'}
        data-layout={layout}
        data-density={density}
        data-borders={borders}
        data-striped={striped || undefined}
        data-sticky-header={stickyHeader || undefined}
        className={cn(ROOT, baseClasses, className)}
        style={rootStyle}
        {...rest}
      >
        <table {...tableProps} data-slot={'table-element'} className={TABLE}>
          {showCaption
            ? <caption data-slot={'table-caption'} className={'pb-2 text-start text-sm font-semibold text-foreground'}>{caption}</caption>
            : <caption data-slot={'table-caption'} className={'sr-only'}>{caption}</caption>}
          {children}
        </table>
      </div>
    </TableContext>
  );

}


/* --------
 * Sections
 * -------- */

export interface StrictTableSectionProps {
  children?: React.ReactNode;
}

export type StrictTableHeadProps = StrictTableSectionProps;

export type TableHeadProps = StrictTableHeadProps & Omit<React.ComponentProps<'thead'>, keyof StrictTableHeadProps>;

/**
 * In a grid the header sticks as a whole: a sticky cell keeps to its row, and a row drawn as a grid of
 * its own scrolls away with it. In a table the cells stick, as the browser lets them.
 */
const HEAD_STICKY = 'group-data-sticky-header:group-data-[layout=grid]:sticky group-data-sticky-header:group-data-[layout=grid]:top-0 group-data-sticky-header:group-data-[layout=grid]:z-20';

function TableHead(props: TableHeadProps): React.ReactNode {
  const { className, ...rest } = props;
  return <thead data-slot={'table-head'} className={cn(SECTION, HEAD_STICKY, className)} {...rest} />;
}

export type StrictTableBodyProps = StrictTableSectionProps;

export type TableBodyProps = StrictTableBodyProps & Omit<React.ComponentProps<'tbody'>, keyof StrictTableBodyProps>;

function TableBody(props: TableBodyProps): React.ReactNode {
  const { className, ...rest } = props;
  return <tbody data-slot={'table-body'} className={cn(SECTION, className)} {...rest} />;
}

export type StrictTableFooterProps = StrictTableSectionProps;

export type TableFooterProps = StrictTableFooterProps & Omit<React.ComponentProps<'tfoot'>, keyof StrictTableFooterProps>;

/** The totals under the body: its rows on the muted fill, in a heavier weight */
function TableFooter(props: TableFooterProps): React.ReactNode {
  const { className, ...rest } = props;
  return (
    <tfoot
      data-slot={'table-footer'}
      className={cn(SECTION, 'font-medium [&_tr]:[--row-bg:var(--color-muted)]', className)}
      {...rest}
    />
  );
}


/* --------
 * Row
 * -------- */

export interface StrictTableRowProps {
  /** A soft fill of a tone across the row. Defaults to `default`, none */
  tone?: TableRowTone;

  /** The row is chosen: the fill of the selection, over any tone */
  selected?: boolean;

  /** The row asks for the eye: a new one, the one just edited, the one a link pointed at */
  highlighted?: boolean;

  /** The row is there but cannot be acted on */
  disabled?: boolean;

  /** The row opens or chooses something when pressed: the pointer and the fill under it */
  interactive?: boolean;

  children?: React.ReactNode;
}

export type TableRowProps = StrictTableRowProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableRowProps>;

function TableRow(props: TableRowProps): React.ReactNode {
  const {
    className,
    disabled = false,
    highlighted = false,
    interactive = false,
    selected = false,
    tone = 'default',
    ...rest
  } = props;

  return (
    <tr
      data-slot={'table-row'}
      data-tone={tone}
      data-selected={selected || undefined}
      data-highlighted={highlighted || undefined}
      data-disabled={disabled || undefined}
      data-interactive={interactive || undefined}
      aria-selected={selected || undefined}
      aria-disabled={disabled || undefined}
      className={cn(ROW, className)}
      {...rest}
    />
  );
}


/* --------
 * Cells
 * -------- */

interface SharedCellProps extends BaseProps {
  /** Defaults to `start`; a number reads at the end */
  align?: TableCellAlign;

  /** Keep the cell on this side while the table scrolls sideways; every cell of the column says so */
  pinned?: TableCellPin;

  children?: React.ReactNode;
}

export interface StrictTableHeaderCellProps extends SharedCellProps {
  /**
   * The order the rows follow by this column, `false` when they follow another. Given, the header is a
   * button and the cell reports its `aria-sort`; left out, the column does not sort.
   */
  sort?: TableSortDirection;

  /** The press on the header of a sortable column, with its event for Shift: the caller decides the next order */
  onSort?: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export type TableHeaderCellProps = StrictTableHeaderCellProps & Omit<React.ComponentProps<'th'>, keyof StrictTableHeaderCellProps>;

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const;

function TableHeaderCell(props: TableHeaderCellProps): React.ReactNode {
  const {
    align = 'start',
    children,
    className,
    onSort,
    pinned,
    sort,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);
  const sortable = sort !== undefined;

  return (
    <th
      scope={'col'}
      data-slot={'table-header-cell'}
      data-align={align}
      data-pinned={pinned}
      data-sort={sortable ? (sort || 'none') : undefined}
      aria-sort={sortable ? (sort ? ARIA_SORT[sort] : 'none') : undefined}
      className={cn(HEADER_CELL, baseClasses, className)}
      {...rest}
    >
      {sortable
        ? (
          <Stack
            as={'button'}
            type={'button'}
            data-slot={'table-sort'}
            direction={'horizontal'}
            align={'center'}
            justify={align === 'end' ? 'end' : 'start'}
            inline
            gap={'xs'}
            onClick={onSort}
            className={SORT_BUTTON}
          >
            {children}
            <SortGlyph direction={sort || 'none'} />
          </Stack>
        )
        : children}
    </th>
  );
}

export interface StrictTableCellProps extends SharedCellProps {
  /** The ink of the value. Defaults to `default` */
  tone?: TableCellTone;
}

export type TableCellProps = StrictTableCellProps & Omit<React.ComponentProps<'td'>, keyof StrictTableCellProps>;

function TableCell(props: TableCellProps): React.ReactNode {
  const {
    align = 'start',
    className,
    pinned,
    tone = 'default',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <td
      data-slot={'table-cell'}
      data-align={align}
      data-pinned={pinned}
      data-tone={tone}
      className={cn(CELL, baseClasses, className)}
      {...rest}
    />
  );
}


/* --------
 * Actions
 * -------- */

export interface StrictTableActionsHeaderProps extends BaseProps {
  /** The name of the column, for assistive technology: the header shows nothing */
  label: string;

  /** Defaults to `end`, where the actions of a row sit */
  pinned?: TableCellPin;
}

export type TableActionsHeaderProps = StrictTableActionsHeaderProps
  & Omit<React.ComponentProps<'th'>, keyof StrictTableActionsHeaderProps | 'children'>;

function TableActionsHeader(props: TableActionsHeaderProps): React.ReactNode {
  const { className, label, pinned, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <th
      scope={'col'}
      data-slot={'table-actions-header'}
      data-align={'end'}
      data-pinned={pinned}
      className={cn(HEADER_CELL, ACTIONS_WIDTH, baseClasses, className)}
      {...rest}
    >
      <VisuallyHidden>{label}</VisuallyHidden>
    </th>
  );
}

export interface StrictTableActionsCellProps extends BaseProps {
  /**
   * The actions of the row: the primary ones as `IconButton`s, the others in a `Menu` whose trigger is
   * the last of them. Three controls at most, the trigger included.
   */
  children?: React.ReactNode;

  /** Keep the actions in view while the table scrolls sideways */
  pinned?: TableCellPin;
}

export type TableActionsCellProps = StrictTableActionsCellProps & Omit<React.ComponentProps<'td'>, keyof StrictTableActionsCellProps>;

/**
 * The cell of the actions of a row, as wide as what it holds and not one pixel more: the browser gives
 * it its content in a table, `tableTrack.actions(count)` gives it the same width in a grid.
 */
function TableActionsCell(props: TableActionsCellProps): React.ReactNode {
  const { children, className, pinned, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <td
      data-slot={'table-actions-cell'}
      data-align={'end'}
      data-pinned={pinned}
      data-tone={'default'}
      className={cn(CELL, ACTIONS_WIDTH, baseClasses, className)}
      {...rest}
    >
      <Stack data-slot={'table-actions'} direction={'horizontal'} align={'center'} justify={'end'} gap={'xs'}>
        {children}
      </Stack>
    </td>
  );
}


/* --------
 * States
 * -------- */

/** The cell spanning every column, shared by the empty row and by nothing else */
function useSpan(colSpan: number | undefined): { colSpan: number | undefined; className: string } {
  const { columnCount, layout } = useTableContext();

  return {
    colSpan  : colSpan ?? columnCount,
    className: layout === 'grid' ? 'col-span-full' : ''
  };
}

export interface StrictTableEmptyProps {
  /** What the table says when it has no rows: an `EmptyState`, most of the time */
  children?: React.ReactNode;

  /** How many columns the row spans. Defaults to the `columnCount` of the table */
  colSpan?: number;
}

export type TableEmptyProps = StrictTableEmptyProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableEmptyProps>;

/** The one row of a table with nothing in it, spanning every column */
function TableEmpty(props: TableEmptyProps): React.ReactNode {
  const { children, className, colSpan, ...rest } = props;
  const span = useSpan(colSpan);

  return (
    <tr data-slot={'table-empty'} className={cn(ROW, className)} {...rest}>
      <td colSpan={span.colSpan} className={cn('bg-card p-(--table-cell-x)', span.className)}>{children}</td>
    </tr>
  );
}

export interface StrictTableSkeletonRowsProps {
  /** How many rows stand in for the ones loading. Defaults to 5 */
  rows?: number;

  /** How many cells each row has. Defaults to the `columnCount` of the table */
  columns?: number;
}

export type TableSkeletonRowsProps = StrictTableSkeletonRowsProps;

/** The rows of a first load: the height of real rows, a bar in every cell, announced as nothing */
function TableSkeletonRows(props: TableSkeletonRowsProps): React.ReactNode {
  const { columns, rows = 5 } = props;
  const { columnCount } = useTableContext();
  const cells = columns ?? columnCount ?? 1;

  return Array.from({ length: rows }, (_, row) => (
    <tr key={row} data-slot={'table-skeleton-row'} aria-hidden={'true'} className={ROW}>
      {Array.from({ length: cells }, (__, cell) => (
        <td key={cell} data-tone={'default'} className={CELL}>
          <Skeleton />
        </td>
      ))}
    </tr>
  ));
}


/* --------
 * Compound
 * -------- */

TableRoot.displayName = 'Table';
TableHead.displayName = 'Table.Head';
TableBody.displayName = 'Table.Body';
TableFooter.displayName = 'Table.Footer';
TableRow.displayName = 'Table.Row';
TableHeaderCell.displayName = 'Table.HeaderCell';
TableCell.displayName = 'Table.Cell';
TableActionsHeader.displayName = 'Table.ActionsHeader';
TableActionsCell.displayName = 'Table.ActionsCell';
TableEmpty.displayName = 'Table.Empty';
TableSkeletonRows.displayName = 'Table.SkeletonRows';

export const Table = Object.assign(TableRoot, {
  Head        : TableHead,
  Body        : TableBody,
  Footer      : TableFooter,
  Row         : TableRow,
  HeaderCell  : TableHeaderCell,
  Cell        : TableCell,
  ActionsHeader: TableActionsHeader,
  ActionsCell : TableActionsCell,
  Empty       : TableEmpty,
  SkeletonRows: TableSkeletonRows
});
