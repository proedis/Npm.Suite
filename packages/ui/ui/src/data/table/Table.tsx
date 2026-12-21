'use client';

import * as React from 'react';

import { useDelayedBusy, useEnhancedEffect, useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';
import { linkProps } from '../../core/link';
import { BREAKPOINTS } from '../../core/responsive';
import { TONE_CLASSES } from '../../core/tone';

import { Stack } from '../../layout/Stack';

import { BusyVeil } from '../../primitives/BusyVeil';
import { Skeleton } from '../../primitives/Skeleton';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { isPresent } from '../../internal/presence';

import { IconButton } from '../../actions/button/IconButton';
import { useLinkNavigate } from '../../actions/link/LinkProvider';

import { Heading } from '../../display/heading/Heading';
import { Item } from '../../display/item/Item';

import {
  TableContext,
  TableRowContext,
  TableSectionContext,
  TableSlotContext,
  useTableColumn,
  useTableColumns,
  useTableContext,
  useTableRow,
  useTableSection,
  useTableSlot,
  useTableSpans
} from './tableContext';
import { cssLength, pinVariable, sizingOf, trackOf } from './tableSizing';
import { columnsTemplates, createTableStore, NO_COLUMNS } from './tableStore';

import type { BaseProps } from '../../core/base';
import type { LinkTarget } from '../../core/link';
import type { PolymorphicProps } from '../../core/polymorphic';
import type { MediaBreakpoint } from '../../core/responsive';
import type { Tone } from '../../core/tone';

import type { IconButtonProps, StrictIconButtonProps } from '../../actions/button/IconButton';

import type { TableContextValue, TableRowValue, TableSectionValue, TableSlot } from './tableContext';
import type {
  TableColumnAlign,
  TableColumnKind,
  TableColumnKindProps,
  TableColumnLength,
  TableColumnOverflow,
  TableColumnPin,
  TableColumnResizeProps,
  TableColumnSizingProps,
  TableColumnSortProps,
  TableSortDirection
} from './tableSizing';
import type { TableColumnEntry, TableStore } from './tableStore';


/* --------
 * Classes
 * -------- */

/**
 * The root is the scroller, and it reports how the table is laid out: `native` until the headers have
 * registered their columns (the first paint of a page rendered on the server), `grid` after.
 *
 * ⚠️ No part reads the root through a `group-*` variant: a group variant matches any ancestor, so a table
 * nested in a cell of another would take the layout, the density and the lines of the outer one. The
 * density and the lines are variables the root declares, which a nested root declares again; the layout
 * is read through a chain of child combinators from the root, which stops at the nearest one.
 */
const ROOT = [
  '@container relative w-full overflow-auto bg-table text-table-foreground data-[height=fill]:h-full table-pin-limit',

  /* The lines of a row of an outer table stop here: a table nested in its cell draws its own */
  'table-row-rule-none',
  'data-[frame=all]:rounded-table data-[frame=all]:border data-[frame=horizontal]:border-y border-table-border'
].join(' ');

const DENSITY: Readonly<Record<TableDensity, string>> = {
  compact    : 'table-density-compact',
  regular    : 'table-density-regular',
  comfortable: 'table-density-comfortable'
};

const DIVIDERS: Readonly<Record<TableDividers, string>> = {
  rows   : 'table-dividers-rows',
  columns: 'table-dividers-columns',
  all    : 'table-dividers-all',
  none   : 'table-dividers-none'
};

/*
 * In the grid the `<table>` holds the tracks, one per column, and is as wide as its content asks, the
 * scroller at least: a column sized by its content keeps all of it, the room left goes to the columns
 * that grow, and the scroller scrolls once the columns need more than it has.
 */
const TABLE = [
  'w-full border-separate border-spacing-0 text-sm',
  // eslint-disable-next-line no-restricted-syntax -- tracks counted from the headers: no layout primitive renders a <table>
  '[[data-layout=grid]>&]:grid [[data-layout=grid]>&]:grid-cols-(--table-columns)',

  /* One template per breakpoint, so a column hidden at a width leaves its track too */
  '[[data-layout=grid]>&]:sm:grid-cols-(--table-columns-sm) [[data-layout=grid]>&]:md:grid-cols-(--table-columns-md)',
  '[[data-layout=grid]>&]:lg:grid-cols-(--table-columns-lg) [[data-layout=grid]>&]:xl:grid-cols-(--table-columns-xl)',
  '[[data-layout=grid]>&]:2xl:grid-cols-(--table-columns-2xl)',
  '[[data-layout=grid]>&]:w-max [[data-layout=grid]>&]:min-w-full'
].join(' ');

/*
 * A section and a row are subgrids spanning every track: the widest cell of a column sizes it in every
 * row, as the browser's table does, while each row stays a box of its own.
 */
const SECTION = [
  // eslint-disable-next-line no-restricted-syntax -- a section on the tracks of the table: no layout primitive renders one
  '[[data-layout=grid]>table>&]:grid [[data-layout=grid]>table>&]:grid-cols-subgrid',
  '[[data-layout=grid]>table>&]:col-span-full'
].join(' ');

/*
 * The head of a table that keeps its headers in view sticks as a whole, above the rows and their pinned
 * cells: in the grid a header cell keeps to its row, and its row scrolls away with the head.
 */
const STICKY_HEAD = [
  '[[data-sticky-header]>table>&]:sticky [[data-sticky-header]>table>&]:top-0',
  '[[data-sticky-header]>table>&]:z-20'
].join(' ');

const ROW = [
  // eslint-disable-next-line no-restricted-syntax -- a row on the tracks of the table: no layout primitive renders one
  '[[data-layout=grid]>table>*>&]:grid [[data-layout=grid]>table>*>&]:grid-cols-subgrid',
  '[[data-layout=grid]>table>*>&]:col-span-full'
].join(' ');

/**
 * What a header and a cell share. The height of a row is a floor: in the browser's table `height` is
 * one, in the grid it is `min-height`, so a value that wraps makes its row taller and the row stays
 * aligned. Every cell clips what overflows it, which does not let it shrink: only a column with a width
 * of its own (`fixed`, `capped`) lets its cells be narrower than their value, and ends them in an ellipsis.
 * The lines are the widths the dividers of the root declare, in the colour of the theme.
 */
const CELL_BASE = [
  'h-table-row px-table-cell-x first:ps-table-edge-x last:pe-table-edge-x py-table-cell-y',
  'align-middle whitespace-nowrap overflow-clip text-ellipsis',
  'border-table-border border-b-(length:--table-rule-row) border-e-(length:--table-rule-column) last:border-e-0',
  '[[data-layout=grid]>table>*>tr>&]:h-auto [[data-layout=grid]>table>*>tr>&]:min-h-table-row',
  '[[data-layout=grid]>table>*>tr>&]:content-center',
  'data-[sizing=fixed]:min-w-0 data-[sizing=capped]:min-w-0',
  'data-[overflow=wrap]:whitespace-normal data-[overflow=wrap]:wrap-break-word',
  'data-[align=center]:text-center data-[align=end]:text-end',

  /* The boxes and the controls are never cut, so their focus rings show, and they set the height of the row */
  'data-[kind=selection]:overflow-visible data-[kind=actions]:overflow-visible',
  'data-[kind=selection]:py-0 data-[kind=actions]:py-0',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring',

  /*
   * A pinned cell sticks at the offset its column was given, above the cells that scroll under it; the
   * inner one of its side throws a shade over them, only while there is something under it
   */
  'table-cell-shadows table-pin-tint-table-pin-shade data-pinned:sticky data-pinned:z-10',
  '[[data-overflow-start]:not([data-pins-released])>table>*>tr>&]:data-[pin-edge=start]:table-pin-shade-start',
  '[[data-overflow-end]:not([data-pins-released])>table>*>tr>&]:data-[pin-edge=end]:table-pin-shade-end',

  /* Pinned columns that would take too much of the width are released: they scroll with the others */
  '[[data-pins-released]>table>*>tr>&]:static'
].join(' ');

/*
 * The cells of a column that grows keep their width out of the count (`contain: inline-size`): a long
 * value would otherwise widen the whole table, where it is meant to take the room left and end in an
 * ellipsis. The header is not contained, so the column is never narrower than its name. The last row
 * draws no line under it: the frame, or the card around the table, closes it.
 */
/*
 * A row draws the line over itself, not under: the line between two rows belongs to the lower one. A row
 * that frames itself (a tone, the selection, the highlight) draws the line under itself too, in its ink,
 * and the row after it draws none, so the four sides of a framed row are its own, pinned cells included.
 * The first row of the body leaves its top to the line under the headers, the last framed row its bottom
 * to the frame or the card, and the first row of the footer always draws its line.
 */
const CELL = cn(
  CELL_BASE,
  'border-b-0 border-t-(length:--table-rule-row) [tbody>tr:first-child>&]:border-t-0 [tfoot>tr:first-child>&]:border-t',
  '[tr[data-framed]+tr>&]:border-t-0',
  '[tr[data-framed]>&]:border-b-(length:--table-rule-row) [tr[data-framed]:last-child>&]:border-b-0',
  'data-[sizing=grow]:min-w-0 data-[sizing=grow]:contain-inline-size',

  /* The fill of the row over the surface of the table: a soft tone is translucent, a cell stays opaque */
  'bg-table bg-linear-to-b from-(--table-row-fill) to-(--table-row-fill)',

  /* The lines of a row with a state are in the ink of its fill, the grey of the table otherwise */
  'border-(color:--table-row-rule)',

  /* The first value of a row nested at a depth moves in, the boxes and the controls before it staying put */
  '[tr[data-depth]>&:nth-child(1_of_[data-kind=data])]:table-row-indent',

  /* A highlighted row is marked at its start, where the eye begins to read it */
  'first:[tr[data-highlighted]>&]:table-row-mark first:[tr[data-highlighted]>&]:shadow-table-row-mark'
);

/**
 * The eyebrow of a cell is an accent, not a heading: the size of a heading's eyebrow, without its capitals,
 * its tracking and its weight, so it weighs less than the description under the title
 */
const CELL_EYEBROW = 'normal-case tracking-normal font-normal';

/** The item of a cell drawn from its props sits where the column aligns its values */
const CELL_ITEM = 'min-w-0 [td[data-align=center]>&]:justify-center [td[data-align=end]>&]:justify-end';

/** The fill of a row by its tone: the soft colour of the tone, the one every soft fill of the package reads */
const ROW_TONE: Readonly<Record<Exclude<TableRowTone, 'default'>, string>> = {
  muted      : 'table-row-fill-muted-soft',
  secondary  : 'table-row-fill-secondary-soft',
  success    : 'table-row-fill-success-soft',
  warning    : 'table-row-fill-warning-soft',
  destructive: 'table-row-fill-destructive-soft',
  info       : 'table-row-fill-info-soft'
};

/**
 * The lines of a row by its tone: the ink every soft fill of the package writes with, a share of it over
 * the surface of the table. A class built at runtime is invisible to the scanner, hence the map
 */
const ROW_RULE: Readonly<Record<Exclude<TableRowTone, 'default'>, string>> = {
  muted      : 'table-row-rule-muted-soft-foreground',
  secondary  : 'table-row-rule-secondary-soft-foreground',
  success    : 'table-row-rule-success-soft-foreground',
  warning    : 'table-row-rule-warning-soft-foreground',
  destructive: 'table-row-rule-destructive-soft-foreground',
  info       : 'table-row-rule-info-soft-foreground'
};

/** A row with no fill of its own: the stripe on the even rows of a striped table, nothing on the others */
const ROW_PLAIN = 'table-row-unfilled';

const ROW_STRIPED = 'table-row-unfilled even:table-row-fill-table-row-stripe';

/**
 * A row with a trigger is pressable: the pointer, and the fill of the hover over any fill but the
 * selection. A disabled row takes neither: it is the muted tone with the quiet ink, its fill chosen below.
 */
const ROW_STATES = [
  'data-disabled:text-muted-foreground',
  'data-interactive:not-data-disabled:cursor-pointer',
  'data-interactive:not-data-disabled:not-data-selected:hover:table-row-fill-table-row-hover'
].join(' ');

const ROW_TRIGGER = [
  'cursor-pointer rounded-sm text-start text-inherit hover:underline underline-offset-2 data-disabled:cursor-default data-disabled:no-underline',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring'
].join(' ');

/**
 * The line under the headers is drawn whatever the dividers: it is where the names end and the values
 * begin. A header hidden from the eye stays in the grid at no height and with no line, so the columns
 * keep the width it gives them.
 */
const COLUMN = cn(
  CELL_BASE,
  'border-b text-start text-table-head font-table-head text-table-head-foreground table-head-text',

  /* The tint of the header over the surface of the table, so a header that sticks stays opaque */
  'bg-table bg-linear-to-b from-table-head-background to-table-head-background',

  /* A sortable header gives its room to its button, which fills it: the whole cell is what is pressed */
  'data-sort:p-0 data-[sort=asc]:text-table-head-active data-[sort=desc]:text-table-head-active',
  'data-visually-hidden:h-0 data-visually-hidden:py-0 data-visually-hidden:border-0',
  '[[data-layout=grid]>table>*>tr>&]:data-visually-hidden:h-0 [[data-layout=grid]>table>*>tr>&]:data-visually-hidden:min-h-0'
);

/** A header with a handle holds it at its edge; a pinned one is sticky, which holds it already */
const RESIZABLE = 'data-resizable:not-data-pinned:relative';

/**
 * The handle of the width: a strip at the inline end of the header, a line in the primary under the
 * pointer and with the focus, the cursor of a column that resizes
 */
const RESIZE_HANDLE = [
  'absolute inset-y-0 end-0 z-10 w-2 cursor-col-resize touch-none',
  'after:absolute after:inset-y-1 after:start-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full',
  'hover:after:bg-primary focus-visible:after:bg-primary data-resizing:after:bg-primary focus-visible:after:w-1',
  'focus-visible:outline-none'
].join(' ');

/** The least a column narrows to with the handle, in pixels */
const RESIZE_FLOOR = 48;

/** How far an arrow moves the handle, and with Shift */
const RESIZE_STEP = 10;
const RESIZE_LARGE_STEP = 50;

/**
 * The handle of the width of a column. It measures its header when a drag starts and reports a width a
 * frame at a time, so a table that renders on every change is not asked more often than the screen draws.
 * Right to left, the handle is on the left and a drag to the left widens.
 */
function ResizeHandle(props: {
  label: string;
  width: number | undefined;
  floor: number | undefined;
  onResize: (width: number | undefined) => void;
}): React.ReactNode {
  const { floor, label, onResize, width } = props;

  const dragRef = React.useRef<{ x: number; width: number; direction: number } | null>(null);
  const frameRef = React.useRef<number | null>(null);
  const [ resizing, setResizing ] = React.useState(false);

  const least = Math.max(RESIZE_FLOOR, floor ?? 0);

  const headerOf = (element: HTMLElement): HTMLElement | null => element.closest<HTMLElement>('th');

  const report = (next: number): void => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      onResize(Math.max(least, next));
    });
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLSpanElement>): void => {
    const header = headerOf(event.currentTarget);

    if (event.button !== 0 || header === null) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);

    dragRef.current = {
      x        : event.clientX,
      width    : header.getBoundingClientRect().width,
      direction: getComputedStyle(header).direction === 'rtl' ? -1 : 1
    };
    setResizing(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLSpanElement>): void => {
    const drag = dragRef.current;

    if (drag !== null) {
      report(drag.width + (event.clientX - drag.x) * drag.direction);
    }
  };

  const handlePointerUp = (): void => {
    dragRef.current = null;
    setResizing(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>): void => {
    const header = headerOf(event.currentTarget);

    if (header === null) {
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      onResize(undefined);
      return;
    }

    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
      return;
    }

    event.preventDefault();

    const rtl = getComputedStyle(header).direction === 'rtl';
    const wider = (event.key === 'ArrowRight') !== rtl;
    const step = event.shiftKey ? RESIZE_LARGE_STEP : RESIZE_STEP;

    onResize(Math.max(least, header.getBoundingClientRect().width + (wider ? step : -step)));
  };

  return (
    <span
      role={'separator'}
      aria-orientation={'vertical'}
      aria-label={label}
      aria-valuenow={width}
      aria-valuemin={least}
      tabIndex={0}
      data-slot={'table-resize'}
      data-resizing={resizing || undefined}
      className={RESIZE_HANDLE}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDoubleClick={() => onResize(undefined)}
      onKeyDown={handleKeyDown}
    />
  );
}

/**
 * The button of a sortable header takes the room the cell gave up, the room of the edges included. It
 * writes the names as the header does: the preflight of Tailwind takes the case off a button
 */
const SORT_BUTTON = [
  'w-full min-h-table-row cursor-pointer text-inherit table-head-text hover:text-table-head-active',
  'px-table-cell-x py-table-cell-y [th:first-child>&]:ps-table-edge-x [th:last-child>&]:pe-table-edge-x',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring'
].join(' ');

/** The arrows: quiet on a column the rows do not follow, before the name of a column that reads at its end */
const SORT_GLYPH = 'size-3.5 shrink-0 data-[sort=none]:text-table-sort [th[data-align=end]_&]:order-first';

const SORT_JUSTIFY = { start: 'start', center: 'center', end: 'end' } as const;

const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: 'none' } as const;

const SORT_PATHS: Readonly<Record<TableSortDirection, readonly string[]>> = {
  asc : [ 'm5 12 7-7 7 7', 'M12 19V5' ],
  desc: [ 'M12 5v14', 'm19 12-7 7-7-7' ],
  none: [ 'm7 15 5 5 5-5', 'm7 9 5-5 5 5' ]
};

function SortGlyph(props: { sort: TableSortDirection }): React.ReactNode {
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
      data-sort={props.sort}
      className={SORT_GLYPH}
    >
      {SORT_PATHS[props.sort].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

/**
 * A cell covering more than one column: `colSpan` in the browser's table, the same span in the grid,
 * shorter at a breakpoint where one of its columns is hidden
 */
const SPANNING = [
  'col-span-(--table-cell-span) sm:col-span-(--table-cell-span-sm) md:col-span-(--table-cell-span-md)',
  'lg:col-span-(--table-cell-span-lg) xl:col-span-(--table-cell-span-xl) 2xl:col-span-(--table-cell-span-2xl)'
].join(' ');

/** The spans the store wrote, as the variables the classes above read */
function spanStyle(spans: string | undefined): Record<string, number> {
  if (!spans) {
    return {};
  }

  const values = spans.split(',').map(Number);
  return Object.fromEntries(BREAKPOINTS.map((breakpoint, index) => [
    breakpoint === 'base' ? '--table-cell-span' : `--table-cell-span-${breakpoint}`,
    Math.max(1, values[index] ?? 1)
  ]));
}

/**
 * A cell covering more columns leaves where none of them is on screen: below the first breakpoint that
 * shows one, from the one after the last. A gap in the middle (a column leaving from md, the next one
 * showing from lg) has no class to say it: the cell stays there, on one column.
 */
function spanVisibility(spans: string | undefined): BaseProps {
  const counts = spans?.split(',').map(Number) ?? [];
  const first = counts.findIndex((count) => count > 0);

  if (first === -1) {
    return {};
  }

  const last = counts.length - 1 - [ ...counts ].reverse().findIndex((count) => count > 0);
  const from = BREAKPOINTS[last + 1];

  return {
    hideBelow: first > 0 ? BREAKPOINTS[first] as MediaBreakpoint : undefined,
    hideFrom : from !== undefined && from !== 'base' ? from : undefined
  };
}

/**
 * The classes of a column hidden at a breakpoint, the ones `hideBelow` and `hideFrom` write on any part.
 * Not for a cell covering more columns: it stays while one of them is on screen, its span shrinking to them,
 * and leaves where none is
 */
function hiddenClasses(column: TableColumnEntry | undefined): string[] {
  return column ? splitBaseProps({ hideBelow: column.hideBelow, hideFrom: column.hideFrom }).baseClasses : [];
}

/** Where a cell of a pinned column sticks: the variable of its column, which the root measures and writes */
function pinStyle(column: TableColumnEntry | undefined): React.CSSProperties {
  if (!column?.pinned) {
    return {};
  }

  const offset = `var(${pinVariable(column.name)}, 0px)`;
  return column.pinned === 'start' ? { insetInlineStart: offset } : { insetInlineEnd: offset };
}

/**
 * Where every pinned column sticks, measured: the widths on screen of the headers pinned between it and its
 * side, summed, written on the root as the variable of the column. A column of any width can be pinned,
 * one sized by its content or hidden at a breakpoint included, which counts for nothing while hidden.
 */
function measurePins(root: HTMLElement, columns: readonly TableColumnEntry[]): number {
  const headers = new Map(
    [ ...root.querySelectorAll<HTMLElement>(':scope > table > thead > tr > th[data-column]') ]
      .map((header) => [ header.dataset.column, header ])
  );

  let total = 0;

  for (const side of [ 'start', 'end' ] as const) {
    const pinned = columns.filter((column) => column.pinned === side);
    let offset = 0;

    for (const column of side === 'start' ? pinned : [ ...pinned ].reverse()) {
      root.style.setProperty(pinVariable(column.name), `${offset}px`);
      offset += headers.get(column.name)?.getBoundingClientRect().width ?? 0;
    }

    total += offset;
  }

  return total;
}

/**
 * The share of the visible width the pinned columns may take before they are released and scroll with
 * the others: past it, they would cover what scrolls and the table would look still. `--table-pin-limit`
 * on the table or above it, two thirds by default, resolved by the `table-pin-limit` utility of the root.
 */
function pinLimit(root: HTMLElement): number {
  const declared = Number.parseFloat(window.getComputedStyle(root).getPropertyValue('--table-pin-share'));
  return Number.isFinite(declared) && declared > 0 ? declared : 2 / 3;
}


/* --------
 * Root
 * -------- */

/** How tall the rows are and how much room the cells keep: each one a set of defaults of the theme */
export type TableDensity = 'compact' | 'regular' | 'comfortable';

/** The lines inside the table: between the rows, between the columns, both, or none */
export type TableDividers = 'rows' | 'columns' | 'all' | 'none';

/**
 * The lines around the table: none (it sits in a card that has its own), the top and the bottom one
 * (edge to edge in a section of a card, with square corners), or all four with the corner of the theme
 */
export type TableFrame = 'none' | 'horizontal' | 'all';

/**
 * The tone of a row, or `default` for none: a soft fill of the tone across the row. Not `primary`, the
 * colour of the selection in a table: a row of that tone would read as chosen
 */
export type TableRowTone = Exclude<Tone, 'primary'> | 'default';

/** How tall the table is: as tall as its rows, or as tall as its container, its rows scrolling inside */
export type TableHeight = 'auto' | 'fill';

/** The ink of a value, or `default` for the standard one: the colour of the tone as plain text */
export type TableCellTone = Tone | 'default';

export interface StrictTableProps extends BaseProps {
  /** The name of the table, for assistive technology; visible only with `showCaption` */
  caption: string;

  /** Show the caption above the table. Defaults to `false`, read by assistive technology alone */
  showCaption?: boolean;

  /** Defaults to `regular` */
  density?: TableDensity;

  /** The lines inside: `rows`, `columns`, `all` or `none`. Defaults to `all` */
  dividers?: TableDividers;

  /**
   * Defaults to `none`, for a table in a `Surface`. `horizontal` for a table edge to edge in a flush
   * `Surface.Section`, `all` for a table that stands alone
   */
  frame?: TableFrame;

  /** A fill on every other row of the body, under the fill of a tone or of a state */
  striped?: boolean;

  /**
   * `fill` takes the height of the container, which must have one, and the rows scroll inside: the table
   * of a page that holds nothing else. Defaults to `auto`, as tall as the rows
   */
  height?: TableHeight;

  /** The tallest the table grows before its rows scroll inside it: a number of pixels or a length */
  maxHeight?: TableColumnLength;

  /**
   * Keep the headers in view while the rows scroll under them. They stick to the table, which scrolls when
   * it has a height: `height="fill"` or `maxHeight`
   */
  stickyHeader?: boolean;

  /**
   * The props of the `<table>` inside the root, which is its scroller: its ref, a `role` of `grid`, its
   * `aria-*` and the handlers of a keyboard model. Everything else goes on the root
   */
  tableProps?: Omit<React.ComponentProps<'table'>, 'children' | 'className'>;

  children?: React.ReactNode;
}

export type TableProps = StrictTableProps & Omit<React.ComponentProps<'div'>, keyof StrictTableProps>;

const DEFAULT_VARIANTS = { density: 'regular', dividers: 'all', frame: 'none' } as const satisfies Pick<
  StrictTableProps,
  'density' | 'dividers' | 'frame'
>;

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
    density = DEFAULT_VARIANTS.density,
    dividers = DEFAULT_VARIANTS.dividers,
    frame = DEFAULT_VARIANTS.frame,
    height = 'auto',
    maxHeight,
    ref,
    showCaption = false,
    stickyHeader = false,
    striped = false,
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
  // Internal Refs
  // ----
  const rootRef = React.useRef<HTMLDivElement>(null);
  const handleRef = useForkRef(ref, rootRef);


  // ----
  // Lifecycle Events
  // ----
  /*
   * With a pinned column the root measures where each one sticks, before the paint, and reports whether
   * something is scrolled under each side, as attributes and variables it writes itself: a scroll or a
   * resize renders nothing, and the cells read what it wrote.
   */
  useEnhancedEffect(() => {
    const root = rootRef.current;
    if (!root || !columns.some((column) => column.pinned)) {
      return undefined;
    }

    const update = (): void => {
      const scrolled = Math.abs(root.scrollLeft);
      root.toggleAttribute('data-overflow-start', scrolled > 0);
      root.toggleAttribute('data-overflow-end', scrolled < root.scrollWidth - root.clientWidth - 1);
    };

    const measure = (): void => {
      const pinnedWidth = measurePins(root, columns);
      root.toggleAttribute('data-pins-released', pinnedWidth > root.clientWidth * pinLimit(root));
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const header of root.querySelectorAll(':scope > table > thead > tr > th[data-pinned]')) {
      observer.observe(header);
    }

    measure();
    root.addEventListener('scroll', update, { passive: true });

    return () => {
      root.removeEventListener('scroll', update);
      observer.disconnect();
      root.removeAttribute('data-overflow-start');
      root.removeAttribute('data-overflow-end');
      root.removeAttribute('data-pins-released');
      for (const column of columns) {
        root.style.removeProperty(pinVariable(column.name));
      }
    };
  }, [ columns ]);


  // ----
  // Layout Computation
  // ----
  const layout = columns.length ? 'grid' : 'native';

  const role = tableProps?.role;

  const context: TableContextValue = {
    store,
    striped,
    cellRole: role === 'grid' || role === 'treegrid' ? 'gridcell' : 'cell'
  };

  const rootStyle = {
    ...style,
    ...(maxHeight !== undefined ? { maxHeight: cssLength(maxHeight) } : {}),
    ...(layout === 'grid' ? columnsTemplates(columns) : {})
  } as React.CSSProperties;


  // ----
  // Component Render
  // ----
  return (
    <TableContext value={context}>
      <div
        ref={handleRef}
        data-slot={'table'}
        data-layout={layout}
        data-height={height}
        data-sticky-header={stickyHeader || undefined}
        data-density={density}
        data-dividers={dividers}
        data-frame={frame}
        data-striped={striped || undefined}
        data-show-caption={showCaption || undefined}
        className={cn(ROOT, DENSITY[density], DIVIDERS[dividers], baseClasses, className)}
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
            className={showCaption ? 'col-span-full pb-2 text-start text-sm font-semibold text-table-foreground' : 'sr-only'}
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
   * still declares its columns here, a screen reader still reads them, and the columns are still at least
   * as wide as their names
   */
  visuallyHidden?: boolean;

  children?: React.ReactNode;
}

export type TableHeadProps = StrictTableHeadProps & Omit<React.ComponentProps<'thead'>, keyof StrictTableHeadProps>;

/** The row of the headers, where the columns of the table are declared */
export function TableHead(props: TableHeadProps): React.ReactNode {
  const { className, visuallyHidden = false, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  const section: TableSectionValue = { section: 'head', visuallyHidden };

  return (
    <TableSectionContext value={section}>
      <thead
        role={'rowgroup'}
        data-slot={'table-head'}
        data-visually-hidden={visuallyHidden || undefined}
        className={cn(SECTION, STICKY_HEAD, baseClasses, className)}
        {...rest}
      />
    </TableSectionContext>
  );
}

export interface StrictTableBodyProps extends BaseProps {
  /**
   * The rows are loading: reported as `aria-busy`, so a screen reader waits for them, and as `data-busy`.
   * The rows of a first load are `Table.SkeletonRows`
   */
  busy?: boolean;

  /**
   * What a refresh is doing, already translated: "Updating the rounds". Given, a `busy` body keeps its rows
   * under a veil that cannot be pressed through, with a spinner and these words, shown and announced
   */
  busyLabel?: string;

  children?: React.ReactNode;
}

export type TableBodyProps = StrictTableBodyProps & Omit<React.ComponentProps<'tbody'>, keyof StrictTableBodyProps>;

/**
 * The wait of a refresh, which nobody asked for with a press of their own: shown after 200ms, so a fast
 * answer flashes nothing, and then for 400ms at least, so it never blinks
 */
const REFRESH_WAIT = { delay: 200, minDuration: 400 } as const;

/**
 * The veil over the rows of a refresh: a row out of the grid over the whole body, which paints the veil, over
 * the pinned cells (`z-10`, later in the body) and under a sticky header (`z-20`). Its fade is `BusyVeil`'s
 */
const BUSY_ROW = [
  'absolute inset-0 z-10 block bg-table-busy-veil',
  'transition-opacity duration-150 motion-reduce:transition-none'
].join(' ');

/**
 * The cell holds the spinner and the words in the first 20rem of the body, centred there: centred on a page of
 * 25 rows they fell under the fold. A sticky centre cannot follow the page: the root is the scroller of the
 * table, and nothing in it sticks to what is outside. The veil of the cell is transparent, the row paints it
 */
const BUSY_CELL = 'absolute inset-x-0 top-0 block h-full max-h-80';

export function TableBody(props: TableBodyProps): React.ReactNode {
  const { busy = false, busyLabel, children, className, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  const veiled = busy && busyLabel !== undefined;
  const wait = useDelayedBusy(veiled, REFRESH_WAIT);

  return (
    <tbody
      role={'rowgroup'}
      data-slot={'table-body'}
      data-busy={busy || undefined}
      aria-busy={busy || undefined}
      /* The rows stop answering the pointer at once; the veil comes after the delay */
      className={cn(SECTION, busyLabel !== undefined && 'relative', veiled && '*:pointer-events-none', baseClasses, className)}
      {...rest}
    >
      {children}
      {busyLabel !== undefined && (
        <tr
          role={'presentation'}
          data-slot={'table-busy-row'}
          data-visible={wait.visible || undefined}
          className={cn(BUSY_ROW, wait.visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0')}
        >
          <td role={'presentation'} className={BUSY_CELL}>
            <BusyVeil visible={wait.visible} label={busyLabel} className={'bg-transparent'} />
          </td>
        </tr>
      )}
    </tbody>
  );
}

export interface StrictTableFooterProps extends BaseProps {
  children?: React.ReactNode;
}

export type TableFooterProps = StrictTableFooterProps & Omit<React.ComponentProps<'tfoot'>, keyof StrictTableFooterProps>;

const FOOT_SECTION: TableSectionValue = { section: 'foot', visuallyHidden: false };

/**
 * The totals under the body, written as the headers are (their size, ink, case and tracking, the weight
 * of the footer, which follows theirs) on the tint of the headers, with a line above them whatever the
 * dividers, where the values end and the totals begin
 */
export function TableFooter(props: TableFooterProps): React.ReactNode {
  const { className, ...others } = props;
  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <TableSectionContext value={FOOT_SECTION}>
      <tfoot
        role={'rowgroup'}
        data-slot={'table-footer'}
        className={cn(SECTION, 'text-table-head font-table-foot text-table-head-foreground table-head-text', baseClasses, className)}
        {...rest}
      />
    </TableSectionContext>
  );
}


/* --------
 * Row
 * -------- */

/**
 * The children of a row as the cells they are: an empty child dropped, since the grid has no track for it
 * and a position given to it would leave every cell after it in a column it is not drawn in, and a
 * Fragment opened, so `<>…</>` around two cells gives two positions. A key keeps the Fragment's in front of
 * its own, so two Fragments never hand React the same key.
 */
function cellsOf(children: React.ReactNode, prefix = ''): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (React.isValidElement<{ children?: React.ReactNode }>(child) && child.type === React.Fragment) {
      return cellsOf(child.props.children, `${prefix}${String(child.key)}/`);
    }

    return prefix && React.isValidElement(child) ? [ React.cloneElement(child, { key: `${prefix}${String(child.key)}` }) ] : [ child ];
  });
}

/** How many columns a cell covers: its `colSpan`, one for anything else */
function spanOf(child: React.ReactNode): number {
  if (React.isValidElement<{ colSpan?: unknown }>(child)) {
    const { colSpan } = child.props;
    if (typeof colSpan === 'number' && Number.isInteger(colSpan) && colSpan > 1) {
      return colSpan;
    }
  }

  return 1;
}

/**
 * The position of every cell of a row: the sum of the spans before it. A column left out by the same
 * condition in the header and in the rows leaves the others in order, since neither takes a position.
 */
function slotsOf(cells: readonly React.ReactNode[]): TableSlot[] {
  return cells.reduce<TableSlot[]>((slots, cell) => {
    const previous = slots.at(-1);
    return [ ...slots, { position: previous ? previous.position + previous.span : 0, span: spanOf(cell) } ];
  }, []);
}

/** The key React gave a child, the index for a text */
function keyOf(cell: React.ReactNode, index: number): React.Key {
  return React.isValidElement(cell) && cell.key !== null ? cell.key : index;
}

export interface StrictTableRowProps extends BaseProps {
  /** A soft fill of a tone across the row. Defaults to `default`, none */
  tone?: TableRowTone;

  /** The row is chosen: the primary tone, over any tone. Its checkbox, if it has one, says it to a screen reader */
  selected?: boolean;

  /** The row asks for the eye: a new one, the one just edited, the one a link pointed at. A mark at its start */
  highlighted?: boolean;

  /** The row is there and cannot be acted on: the muted tone with the quiet ink, over any other fill */
  disabled?: boolean;

  /**
   * How deep the row sits in a hierarchy of rows with the same columns, a stop under its round: its first
   * value moves in by `--table-row-indent` per level. Defaults to `0`
   */
  depth?: number;

  /**
   * The row is open: its detail or its rows below it are shown. Reported as `data-expanded`, for the
   * glyph of the control that opens it; that control says it with its own `aria-expanded`
   */
  expanded?: boolean;

  /**
   * The cells of the row. The n-th cell belongs to the n-th column, counted with the span of the cells
   * before it; an empty child takes no position, the cells of a Fragment take one each
   */
  children?: React.ReactNode;
}

export type TableRowProps = StrictTableRowProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableRowProps>;

/**
 * In development, after the table has settled: a body row must cover every column, each cell in a column
 * of its own. A component rendering two cells puts both at one position and the cells after it one column
 * early, which is what the check sees.
 */
function checkRow(row: HTMLTableRowElement, store: TableStore): void {
  const columns = store.getColumns();
  if (!columns.length) {
    return;
  }

  const cells = Array.from(row.cells);
  const covered = cells.reduce((total, cell) => total + cell.colSpan, 0);
  const names = cells.map((cell) => cell.dataset.column);

  if (covered !== columns.length) {
    store.warnOnce(
      'covered',
      `A row covers ${covered} columns and the table has ${columns.length}: every row covers them all, with colSpan where a cell stands for more.`
    );
  }
  else if (names.some((name) => name === undefined) || new Set(names).size !== names.length) {
    store.warnOnce(
      'positions',
      'Two cells of a row landed on the same column: a component rendering more than one cell counts as one position. '
      + 'Render the cells in the row, or name the column of its cells and of the cells after it with `column`.'
    );
  }
}

/**
 * What answers a press on its own: a click on it is its, never the row's. The trigger is among them, so a
 * press on the trigger is not forwarded to itself.
 */
const INTERACTIVE = [
  'a[href]', 'button', 'input', 'select', 'textarea', 'label', 'summary',
  '[role=button]', '[role=checkbox]', '[role=link]', '[role=menuitem]', '[role=switch]', '[tabindex]:not([tabindex="-1"])'
].join(', ');

/** The trigger of this row, not one of a table nested in one of its cells */
function triggerOf(row: HTMLTableRowElement): HTMLElement | undefined {
  return [ ...row.querySelectorAll<HTMLElement>('[data-slot=table-row-trigger]') ].find((trigger) => trigger.closest('tr') === row);
}

/**
 * The trigger a press on a row reaches: none when something took the press already, when the row is
 * disabled or holds no trigger of its own, when the press landed on a control of the row or in a row of a
 * table nested in a cell, or when it ends a selection of text. A press of the middle button or with Shift
 * held selects nothing (the row keeps Shift from extending a selection, see `handleMouseDown`), so a
 * selection left on the page does not stop it.
 */
function pressedTrigger(event: React.MouseEvent<HTMLTableRowElement>, disabled: boolean): HTMLElement | undefined {
  const row = event.currentTarget;
  const target = event.target as Element;
  const trigger = triggerOf(row);

  if (event.defaultPrevented || disabled || !trigger || target.closest('tr') !== row) {
    return undefined;
  }

  const selecting = event.button === 0 && !event.shiftKey && Boolean(window.getSelection()?.toString());

  if (target.closest(INTERACTIVE) || selecting) {
    return undefined;
  }

  return trigger;
}

/** Whether a trigger is a link a browser can open elsewhere: an anchor that points somewhere */
function isLink(trigger: HTMLElement): trigger is HTMLAnchorElement {
  return trigger instanceof HTMLAnchorElement && trigger.hasAttribute('href');
}

/**
 * Presses the trigger as the press on the row asks, so a link does what it would do pressed itself: Ctrl,
 * Cmd or the middle button open its address in a new tab, Shift in a new window, and a plain press is a
 * plain click on it, which a router's link (or `linkProps`) takes over. A button is clicked whatever the keys.
 *
 * ⚠️ A new tab is opened here, not by a click with the keys sent to the link: a click a script sends is not
 * one the browser can be trusted to read the keys of, and a browser that ignores them follows the link in
 * this tab, losing the page. `noopener`, as a link opened elsewhere has no hold on this page.
 */
function pressTrigger(trigger: HTMLElement, event: React.MouseEvent<HTMLTableRowElement>): void {
  if (isLink(trigger) && (event.button === 1 || event.ctrlKey || event.metaKey || event.shiftKey)) {
    window.open(trigger.href, '_blank', event.shiftKey ? 'noopener,popup' : 'noopener');
    return;
  }

  trigger.click();
}

export function TableRow(props: TableRowProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    depth = 0,
    disabled = false,
    expanded = false,
    highlighted = false,
    onAuxClick,
    onClick,
    onMouseDown,
    ref,
    selected = false,
    style,
    tone = 'default',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { store, striped } = useTableContext();
  const { section } = useTableSection();


  // ----
  // Internal Refs
  // ----
  const rowRef = React.useRef<HTMLTableRowElement>(null);
  const handleRef = useForkRef(ref, rowRef);


  // ----
  // Layout Computation
  // ----
  const cells = cellsOf(children);
  const slots = slotsOf(cells);

  const rowValue: TableRowValue = { disabled };

  /**
   * One fill, in a fixed order: the footer's, the disabled row (the muted tone: a row that cannot be used
   * cannot be chosen either), the selection, the highlight, the tone, the stripes
   */
  const fill = section === 'foot'
    ? 'table-row-fill-table-foot'
    : disabled ? ROW_TONE.muted
      : selected ? 'table-row-fill-table-row-selected'
        : highlighted ? 'table-row-fill-table-row-highlighted'
          : tone !== 'default' ? ROW_TONE[tone] : striped ? ROW_STRIPED : ROW_PLAIN;

  /**
   * A row with a state frames itself in the ink of its fill, in the same order: the lines between its
   * columns and the ones over and under it. The stripes and the footer are not a state
   */
  const rule = section === 'foot' ? 'table-row-rule-none'
    : disabled ? ROW_RULE.muted
      : selected || highlighted ? 'table-row-rule-primary-soft-foreground'
        : tone !== 'default' ? ROW_RULE[tone] : 'table-row-rule-none';

  const framed = section === 'body' && rule !== 'table-row-rule-none';


  // ----
  // Handlers
  // ----
  /**
   * A press anywhere on a row with a trigger presses the trigger: not on a control of the row, which
   * answers on its own, not on a row of a table nested in a cell, not at the end of a selection of text.
   * The keyboard reaches the trigger itself, a real control, so the row needs no focus of its own.
   */
  const handleClick = (event: React.MouseEvent<HTMLTableRowElement>): void => {
    onClick?.(event);

    const trigger = pressedTrigger(event, disabled);
    if (trigger) {
      pressTrigger(trigger, event);
    }
  };

  /** The middle button opens the link of the row in a new tab, as it does on the link itself */
  const handleAuxClick = (event: React.MouseEvent<HTMLTableRowElement>): void => {
    onAuxClick?.(event);

    const trigger = event.button === 1 ? pressedTrigger(event, disabled) : undefined;
    if (trigger && isLink(trigger)) {
      pressTrigger(trigger, event);
    }
  };

  /**
   * Where a press opens the link of the row elsewhere, the browser does nothing else with it: the middle
   * button starts no scrolling (Windows), Shift extends no selection of text up to the row
   */
  const handleMouseDown = (event: React.MouseEvent<HTMLTableRowElement>): void => {
    onMouseDown?.(event);

    const trigger = event.button === 1 || (event.button === 0 && event.shiftKey) ? pressedTrigger(event, disabled) : undefined;
    if (trigger && isLink(trigger)) {
      event.preventDefault();
    }
  };


  // ----
  // Lifecycle Events
  // ----
  /** The row reports a trigger of its own, the one thing that makes it pressable: the pointer and the hover read it */
  useEnhancedEffect(() => {
    const row = rowRef.current;
    if (row) {
      row.toggleAttribute('data-interactive', triggerOf(row) !== undefined);
    }
  });

  /** On the next task: the cells learn their columns in a render that follows the one of the headers */
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'production' || section === 'head' || !store) {
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      if (rowRef.current) {
        checkRow(rowRef.current, store);
      }
    });

    return () => window.clearTimeout(timeout);
  });


  // ----
  // Component Render
  // ----
  return (
    <tr
      ref={handleRef}
      role={'row'}
      data-slot={'table-row'}
      data-tone={tone}
      data-selected={selected || undefined}
      data-highlighted={highlighted || undefined}
      data-framed={framed || undefined}
      data-disabled={disabled || undefined}
      data-depth={depth > 0 ? depth : undefined}
      data-expanded={expanded || undefined}
      aria-disabled={disabled || undefined}
      className={cn(ROW, section !== 'head' && fill, section !== 'head' && rule, ROW_STATES, baseClasses, className)}
      style={(depth > 0 ? { ...style, '--table-row-depth': depth } : style) as React.CSSProperties | undefined}
      onClick={handleClick}
      onAuxClick={handleAuxClick}
      onMouseDown={handleMouseDown}
      {...rest}
    >
      <TableRowContext value={rowValue}>
        {cells.map((cell, index) => (
          <TableSlotContext key={keyOf(cell, index)} value={slots[index] ?? null}>{cell}</TableSlotContext>
        ))}
      </TableRowContext>
    </tr>
  );

}


/* --------
 * Row trigger
 * -------- */

export interface StrictTableRowTriggerProps extends BaseProps {
  /** The name of what the row opens: the code of a record, its title */
  children?: React.ReactNode;

  /**
   * Where the row leads: the trigger renders an `<a href>`, whatever `as` says, and a plain click goes
   * through the router of the `LinkProvider`, while Ctrl, Cmd, Shift and the middle button, on the link or
   * anywhere on the row, open it as the browser does. A router's own link component goes in `as` instead.
   */
  to?: LinkTarget;
}

export type TableRowTriggerProps<E extends React.ElementType = 'button'> = PolymorphicProps<E, StrictTableRowTriggerProps>;

/**
 * The one control that opens what a row stands for: a button, or a link with `to` (or a router's link in
 * `as`). The keyboard reaches it, and a press anywhere else on its row presses it, with the keys held, so
 * the whole row is pressable, a link row opens in a new tab like a link, and the other controls of the
 * row keep their own. In a disabled row it is disabled too.
 */
export function TableRowTrigger<E extends React.ElementType = 'button'>(props: TableRowTriggerProps<E>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { as = 'button', className, to, ...others } = props as TableRowTriggerProps<'button'>;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { disabled } = useTableRow();
  const navigate = useLinkNavigate();


  // ----
  // Component Render
  // ----
  /** A button is disabled; anything else is announced so, and leaves the order of the keyboard */
  const state = as === 'button' && to === undefined
    ? { type: 'button' as const, disabled }
    : { 'aria-disabled': disabled || undefined, tabIndex: disabled ? -1 : undefined };

  if (to !== undefined) {
    const { onClick, ...anchorRest } = rest as React.ComponentProps<'a'>;
    const link = linkProps(to, navigate);

    /** The caller's click first, so its `preventDefault` keeps the navigation from happening */
    const handleClick = (event: React.MouseEvent<HTMLAnchorElement>): void => {
      onClick?.(event);
      link.onClick(event);
    };

    /** A disabled link points nowhere, so neither a press nor a new tab can follow it */
    return (
      <a
        data-slot={'table-row-trigger'}
        data-disabled={disabled || undefined}
        className={cn(ROW_TRIGGER, baseClasses, className)}
        {...state}
        {...anchorRest}
        href={disabled ? undefined : link.href}
        role={disabled ? 'link' : undefined}
        onClick={disabled ? undefined : handleClick}
      />
    );
  }

  const Component = as;

  return (
    <Component
      data-slot={'table-row-trigger'}
      data-disabled={disabled || undefined}
      className={cn(ROW_TRIGGER, baseClasses, className)}
      {...state}
      {...rest}
    />
  );

}


/* --------
 * Column
 * -------- */

export interface StrictTableColumnProps extends BaseProps {
  /**
   * What identifies the column: every cell of it reports it as `data-column`, so a stylesheet reaches a
   * whole column with one selector, and `--table-column-<name>-width` replaces its width. Unique in the
   * table. The header shows its children, not its name
   */
  name: string;

  /** A width of its own, in pixels or as a length: the values wider than it end in an ellipsis */
  width?: TableColumnLength;

  /** The least the column is ever given, by its content or by the room it shares */
  minWidth?: TableColumnLength;

  /** The most a column sized by its content takes: past it, its values end in an ellipsis */
  maxWidth?: TableColumnLength;

  /**
   * Take a share of the room the other columns leave: `true` for one share, a number for its weight. Never
   * narrower than its header, or than `minWidth`
   */
  grow?: boolean | number;

  /**
   * Where the values sit in their cells, the header with them; a number reads at the end. Defaults to
   * `start`, `center` in a column of `selection`, `end` in one of `actions`
   */
  align?: TableColumnAlign;

  /**
   * What a value wider than its column does, in a column whose width is not its content's. Defaults to
   * `truncate`, an ellipsis
   */
  overflow?: TableColumnOverflow;

  /**
   * What the column holds. `selection`, the boxes that choose a row, centred; `actions`, the controls of a
   * row, at its end, and a header that shows nothing. Both are as wide as what they hold, never cut, and
   * usually pinned. Defaults to `data`
   */
  kind?: TableColumnKind;

  /** The name of a column whose header shows nothing, for assistive technology: required for `actions` */
  label?: string;

  /**
   * Keep the column on this side while the table scrolls sideways. Any column can be pinned, several to a
   * side: the table measures where each one sticks
   */
  pinned?: TableColumnPin;

  /**
   * The order the rows follow by this column, `none` when they follow another. Given, with `onSort`, the
   * header is a button and reports `aria-sort`; left out, the column does not sort
   */
  sort?: TableSortDirection;

  /**
   * The press on the header of a sortable column, with its event, so Shift can add a second column. The
   * order is the caller's: the header only shows the one it is given
   */
  onSort?: (event: React.MouseEvent<HTMLButtonElement>) => void;

  /**
   * A handle on the inline end of the header widens or narrows the column: dragged, or moved with the
   * arrows (Shift for a larger step), Enter or a double press giving the column back its own measures.
   * Given with `onResize`, which receives the width in pixels or `undefined`, and `resizeLabel`
   */
  resizable?: boolean;

  /** The width a person gave the column with the handle, or `undefined` to go back to its own */
  onResize?: (width: number | undefined) => void;

  /** The name of the handle, for assistive technology: `Width of Driver` */
  resizeLabel?: string;

  /** What the header shows */
  children?: React.ReactNode;
}

export type TableColumnProps = StrictTableColumnProps
  & TableColumnSizingProps
  & TableColumnSortProps
  & TableColumnKindProps
  & TableColumnResizeProps
  & Omit<React.ComponentProps<'th'>, keyof StrictTableColumnProps | 'colSpan' | 'scope'>;

/**
 * The header of a column, and the column itself: mounted, it registers the column at its position, so
 * the table counts its columns and lays them out, and every cell at that position belongs to it.
 */
export function TableColumn(props: TableColumnProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    align: declaredAlign,
    children,
    className,
    grow,
    hideBelow,
    hideFrom,
    kind = 'data',
    label,
    maxWidth,
    minWidth,
    name,
    onResize,
    onSort,
    overflow = 'truncate',
    pinned,
    resizable = false,
    resizeLabel,
    sort,
    style,
    width,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps({ ...others, hideBelow, hideFrom });


  // ----
  // Internal Hooks
  // ----
  const { store } = useTableContext();
  const { visuallyHidden } = useTableSection();
  const position = useTableSlot()?.position;
  const registered = useTableColumn();


  // ----
  // Layout Computation
  // ----
  /** The boxes read centred and the controls at the end, unless the column says otherwise */
  const align = declaredAlign ?? (kind === 'actions' ? 'end' : kind === 'selection' ? 'center' : 'start');

  const sizing = sizingOf({ width, minWidth, maxWidth, grow });
  const track = trackOf({ width, minWidth, maxWidth, grow });

  /** `fit-content()` takes no floor: the header of a capped column holds its `minWidth` */
  const headerStyle = {
    ...style,
    ...(sizing === 'capped' && minWidth !== undefined ? { minWidth: cssLength(minWidth) } : {}),
    ...pinStyle(registered)
  };


  // ----
  // Lifecycle Events
  // ----
  /** Before the paint, so a table rendered on the client never shows itself without its columns */
  useEnhancedEffect(() => {
    if (!store || position === undefined) {
      return undefined;
    }

    return store.register({ name, position, track, sizing, align, overflow, kind, pinned, hideBelow, hideFrom });
  }, [ store, name, position, track, sizing, align, overflow, kind, pinned, hideBelow, hideFrom ]);


  // ----
  // Component Render
  // ----
  return (
    <th
      scope={'col'}
      role={'columnheader'}
      data-slot={'table-column'}
      data-column={name}
      data-kind={kind}
      data-sizing={sizing}
      data-align={align}
      data-overflow={overflow}
      data-visually-hidden={visuallyHidden || undefined}
      data-pinned={registered?.pinned}
      data-pin-edge={registered?.pinEdge}
      data-sort={sort}
      aria-sort={sort && ARIA_SORT[sort]}
      aria-label={kind === 'actions' ? undefined : label}
      data-resizable={resizable || undefined}
      className={cn(COLUMN, RESIZABLE, baseClasses, className)}
      style={headerStyle}
      {...rest}
    >
      {sort
        ? (
          <Stack
            as={'button'}
            type={'button'}
            data-slot={'table-sort'}
            direction={'horizontal'}
            align={'center'}
            justify={SORT_JUSTIFY[align]}
            gap={'xs'}
            onClick={onSort}
            className={SORT_BUTTON}
          >
            <span data-slot={'table-sort-label'} className={'min-w-0 overflow-clip text-ellipsis'}>{children}</span>
            <SortGlyph sort={sort} />
          </Stack>
        )
        : kind === 'actions' ? <VisuallyHidden>{label}</VisuallyHidden> : children}
      {resizable && onResize !== undefined && (
        <ResizeHandle
          label={resizeLabel ?? ''}
          width={typeof width === 'number' ? width : undefined}
          floor={typeof minWidth === 'number' ? minWidth : undefined}
          onResize={onResize}
        />
      )}
    </th>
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

  /**
   * The name of the column the cell belongs to, when its position cannot say it: the cells of a component
   * that renders more than one, and the cells after it in the row. Left out, the column is the one at its
   * position
   */
  column?: string;

  /** The ink of the value: the colour of the tone as plain text. Defaults to `default`, the ink of the table */
  tone?: TableCellTone;

  /** Before the text of a cell drawn from its props: an `Avatar`, an icon, a badge */
  leading?: React.ReactNode;

  /** The small line above the title: an accent, smaller and lighter than the description */
  eyebrow?: React.ReactNode;

  /**
   * The value of a cell drawn from its props, in the ink of the table and medium: given, the cell is an
   * `Item` with the eyebrow, the title and the description, the leading and the trailing around them
   */
  title?: React.ReactNode;

  /** The line under the title, smaller and quieter */
  description?: React.ReactNode;

  /** After the text: a unit, a count, a mark */
  trailing?: React.ReactNode;

  /** The value as it is, for a cell not drawn from its props */
  children?: React.ReactNode;
}

/**
 * A cell is its children or its props, never both: a cell given both would drop one in silence. The props
 * start from a title, the line the others stand around.
 */
export type TableCellContentProps =
  | { children?: React.ReactNode; leading?: never; eyebrow?: never; title?: never; description?: never; trailing?: never }
  | {
    children?: never;
    leading?: React.ReactNode;
    eyebrow?: React.ReactNode;
    title: React.ReactNode;
    description?: React.ReactNode;
    trailing?: React.ReactNode;
  };

/** `title` is the title of the cell, not the native tooltip of a `<td>` */
export type TableCellProps = StrictTableCellProps
  & TableCellContentProps
  & Omit<React.ComponentProps<'td'>, keyof StrictTableCellProps>;

/**
 * The inside of a cell drawn from its props: an `Item`, so a row of a table and a row of a list read the
 * same, with the type of a `Heading` of size `sm`, a title of the weight of the table (medium) and a quiet
 * eyebrow. Each
 * line ends in an ellipsis unless the column wraps; the alignment of the column moves the text.
 */
function CellItem(props: {
  leading?: React.ReactNode;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  lines?: 1;
}): React.ReactNode {
  const { description, eyebrow, leading, lines, title, trailing } = props;

  return (
    <Item data-slot={'table-cell-item'} gap={'sm'} className={CELL_ITEM}>
      {isPresent(leading) && <Item.Icon>{leading}</Item.Icon>}
      <Item.Heading size={'sm'} gap={0}>
        {isPresent(eyebrow) && <Heading.Eyebrow lines={lines} className={CELL_EYEBROW}>{eyebrow}</Heading.Eyebrow>}
        <Heading.Title lines={lines} className={'font-table-cell-title'}>{title}</Heading.Title>
        {isPresent(description) && <Heading.Description lines={lines}>{description}</Heading.Description>}
      </Item.Heading>
      {isPresent(trailing) && <Item.Trailing>{trailing}</Item.Trailing>}
    </Item>
  );
}

/**
 * A value, in the column at its position: it takes the alignment, the overflow and the sizing of that
 * column, and reports them with its name as `data-*`.
 */
export function TableCell(props: TableCellProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    colSpan,
    column: columnName,
    description,
    eyebrow,
    leading,
    style,
    title,
    tone = 'default',
    trailing,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { cellRole } = useTableContext();
  const column = useTableColumn(columnName);
  const spans = useTableSpans(colSpan !== undefined && colSpan > 1 ? colSpan : undefined);


  // ----
  // Layout Computation
  // ----
  const span = colSpan !== undefined && colSpan > 1 ? colSpan : undefined;

  /** A cell covering more columns does not stick: its columns would have to be pinned alike, and they rarely are */
  const pinned = span ? undefined : column;

  const cellStyle = {
    ...style,
    ...(span ? spanStyle(spans ?? String(span)) : {}),
    ...pinStyle(pinned)
  } as React.CSSProperties;


  // ----
  // Component Render
  // ----
  return (
    <td
      role={cellRole}
      colSpan={span}
      data-slot={'table-cell'}
      data-column={column?.name}
      data-sizing={column?.sizing}
      data-align={column?.align}
      data-overflow={column?.overflow}
      data-kind={column?.kind}
      data-pinned={pinned?.pinned}
      data-pin-edge={pinned?.pinEdge}
      data-tone={tone}
      className={cn(
        CELL,
        span && SPANNING,
        tone !== 'default' && TONE_CLASSES.subtle[tone],
        span ? splitBaseProps(spanVisibility(spans)).baseClasses : hiddenClasses(column),
        baseClasses,
        className
      )}
      style={cellStyle}
      {...rest}
    >
      {column?.kind === 'actions'
        ? (
          <Stack data-slot={'table-actions'} direction={'horizontal'} align={'center'} justify={SORT_JUSTIFY[column.align]} gap={'xs'}>
            {children}
          </Stack>
        )
        : isPresent(title)
          ? (
            <CellItem
              leading={leading}
              eyebrow={eyebrow}
              title={title}
              description={description}
              trailing={trailing}
              lines={column?.overflow === 'wrap' ? undefined : 1}
            />
          )
          : children}
    </td>
  );

}


/* --------
 * States
 * -------- */

/*
 * The one cell of an empty table spans every track, and keeps its width out of the count: an empty state
 * wider than the columns would otherwise widen the table it stands in.
 */
const EMPTY_CELL = 'col-span-full bg-table p-table-cell-x whitespace-normal contain-inline-size';

/** The widths of the bars of a first load, in turn, so the rows do not read as one block */
const SKELETON_WIDTHS = [ 'w-3/4', 'w-1/2', 'w-2/3', 'w-5/6', 'w-2/5' ] as const;

const SKELETON_ALIGN: Readonly<Record<TableColumnAlign, string>> = { start: '', center: 'mx-auto', end: 'ms-auto' };

/** A box and a control stand in for what those columns hold, at their size, not a bar of text */
const SKELETON_SHAPES: Readonly<Partial<Record<TableColumnKind, string>>> = {
  selection: 'size-4 rounded-sm',
  actions  : 'size-control-sm rounded-control'
};

export interface StrictTableEmptyProps extends BaseProps {
  /** What the table says when it has no rows: an `EmptyState`, most of the time */
  children?: React.ReactNode;
}

export type TableEmptyProps = StrictTableEmptyProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableEmptyProps>;

/** The one row of a table with nothing in it, across every column the headers declared */
export function TableEmpty(props: TableEmptyProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { children, className, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { cellRole } = useTableContext();
  const columns = useTableColumns();


  // ----
  // Component Render
  // ----
  return (
    <tr role={'row'} data-slot={'table-empty'} className={cn(ROW, ROW_PLAIN, baseClasses, className)} {...rest}>
      <td role={cellRole} colSpan={columns.length || undefined} data-slot={'table-empty-cell'} className={EMPTY_CELL}>
        {children}
      </td>
    </tr>
  );

}

export interface StrictTableRowDetailProps extends BaseProps {
  /**
   * What the row above opens: a form, a summary, a table of its own. As wide as the table shows, it stays
   * in view while the columns scroll sideways
   */
  children?: React.ReactNode;
}

export type TableRowDetailProps = StrictTableRowDetailProps & Omit<React.ComponentProps<'tr'>, keyof StrictTableRowDetailProps>;

/** The cell of a row of detail spans every track and draws the line of the rows under it */
const DETAIL_CELL = [
  'col-span-full p-0 bg-table-detail whitespace-normal',
  'border-table-border border-t-(length:--table-rule-row) [tr[data-framed]+tr>&]:border-t-0'
].join(' ');

/**
 * The row of detail of the row above it, one cell across every column: give it an `id`, and the control
 * that opens it `aria-controls` with that id and `aria-expanded`. It takes no position, so the rows
 * around it keep their columns, and the rows of a table nested in it are that table's.
 */
export function TableRowDetail(props: TableRowDetailProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { children, className, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const { cellRole } = useTableContext();
  const columns = useTableColumns();


  // ----
  // Component Render
  // ----
  return (
    <tr role={'row'} data-slot={'table-row-detail'} className={cn(ROW, ROW_PLAIN, baseClasses, className)} {...rest}>
      <td role={cellRole} colSpan={columns.length || undefined} data-slot={'table-row-detail-cell'} className={DETAIL_CELL}>
        <Stack data-slot={'table-row-detail-content'} gap={0} className={'table-detail-content p-table-cell-x'}>{children}</Stack>
      </td>
    </tr>
  );

}

/* --------
 * Spacer
 * -------- */

export interface StrictTableSpacerProps extends BaseProps {
  /** How tall the room it keeps is, in pixels: the rows of a virtualized body that are not drawn */
  height: number;

  className?: string;
}

export type TableSpacerProps = StrictTableSpacerProps;

/** The cell of a spacer spans every track, draws nothing and takes no line */
const SPACER_CELL = 'col-span-full p-0 border-0';

/**
 * The room of the rows a virtualized body does not draw, before and after the ones it does: one cell
 * across every column, as tall as `height`, hidden from assistive technology. It takes no position, so the
 * rows around it keep their columns, and the height is inline, a measure no class can hold. At `0` it
 * renders nothing.
 */
export function TableSpacer(props: TableSpacerProps): React.ReactNode {
  const { className, height, ...others } = props;

  const { baseClasses } = splitBaseProps(others);
  const columns = useTableColumns();

  if (height <= 0) {
    return null;
  }

  return (
    <tr aria-hidden={'true'} data-slot={'table-spacer'} className={cn(ROW, baseClasses, className)}>
      <td colSpan={columns.length || undefined} className={SPACER_CELL} style={{ height }} />
    </tr>
  );
}

TableSpacer.displayName = 'Table.Spacer';


/* --------
 * Action
 * -------- */

/**
 * A ghost action of a row is as wide as its icon and a little room, not a square: a ghost draws no box, so the
 * square was room nobody saw between the icons of a row. 24px wide at `sm` (the icon, its room, the border),
 * the size a target needs, the centres 28px apart with the gap of the cell. The height stays the control's.
 * An action with a fill draws its box, and keeps the square of an `IconButton`
 */
const GHOST_ACTION_ICON_BUTTON = 'aspect-auto px-1';

/** The action is an `IconButton`: the props are its own */
export type StrictTableActionIconButtonProps = StrictIconButtonProps;

export type TableActionIconButtonProps = IconButtonProps & { ref?: React.Ref<HTMLButtonElement> };

/**
 * An action of a row: an `IconButton` whose fill is `ghost` unless it says another, so the controls
 * repeated on every row stay quiet until the pointer reaches one. Its `label` names the record it acts on
 * (`Edit RD-24001`), as its tooltip and its accessible name. It takes its ref, so it can be the trigger of
 * a menu.
 */
export function TableActionIconButton(props: TableActionIconButtonProps): React.ReactNode {
  const { className, fill = 'ghost', ...rest } = props;

  return (
    <IconButton
      data-slot={'table-action'}
      fill={fill}
      className={cn(fill === 'ghost' && GHOST_ACTION_ICON_BUTTON, className)}
      {...rest}
    />
  );
}


export interface StrictTableSkeletonRowsProps {
  /** How many rows stand in for the ones loading. Defaults to `5` */
  rows?: number;
}

export type TableSkeletonRowsProps = StrictTableSkeletonRowsProps;

/**
 * The rows of a first load: a bar in every column the headers declared, at the side its values read and
 * of a width that changes from row to row, at the height of a real row, hidden from assistive
 * technology. The bars keep their width out of the count, so the columns take the width of their names.
 */
export function TableSkeletonRows(props: TableSkeletonRowsProps): React.ReactNode {
  const { rows = 5 } = props;
  const columns = useTableColumns();

  return Array.from({ length: rows }, (_, row) => (
    <TableRow key={row} aria-hidden={'true'} data-slot={'table-skeleton-row'}>
      {columns.map((column, index) => (
        <TableCell key={column.name} column={column.name} className={'contain-inline-size'}>
          <Skeleton
            shape={column.kind === 'data' ? 'text' : 'block'}
            className={cn(
              SKELETON_SHAPES[column.kind] ?? SKELETON_WIDTHS[(row + index) % SKELETON_WIDTHS.length],
              SKELETON_ALIGN[column.align]
            )}
          />
        </TableCell>
      ))}
    </TableRow>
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
TableRowTrigger.displayName = 'Table.RowTrigger';
TableColumn.displayName = 'Table.Column';
TableCell.displayName = 'Table.Cell';
TableEmpty.displayName = 'Table.Empty';
TableRowDetail.displayName = 'Table.RowDetail';
TableActionIconButton.displayName = 'Table.ActionIconButton';
TableSkeletonRows.displayName = 'Table.SkeletonRows';

/*
 * The parts are reached through the dot, and exported by their own names too: the subpath is a module of
 * the client, and a Server Component cannot read a property of one, so `<Table.Row>` cannot be written
 * there while `<TableRow>` can.
 */
export const Table = Object.assign(TableRoot, {
  Head            : TableHead,
  Body            : TableBody,
  Footer          : TableFooter,
  Row             : TableRow,
  RowTrigger      : TableRowTrigger,
  RowDetail       : TableRowDetail,
  ActionIconButton: TableActionIconButton,
  Column          : TableColumn,
  Cell            : TableCell,
  Empty           : TableEmpty,
  SkeletonRows    : TableSkeletonRows,
  Spacer          : TableSpacer
});
