'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';
import { Menu } from '../../actions/menu/Menu';

import type { BaseProps } from '../../core/base';
import type { ControlSize } from '../../core/control';


/* --------
 * Types Definition
 * -------- */

/** The rows a page shows, from the first to the last, and of how many when the count is known */
export interface PaginationRange {
  readonly from: number;
  readonly to: number;
  readonly total?: number;
}

export interface PaginationLabels {
  /** The name of the navigation, for assistive technology */
  readonly navigation: string;

  /** Name and tooltip of the buttons that go to the first, the previous, the next and the last page */
  readonly first: string;
  readonly previous: string;
  readonly next: string;
  readonly last: string;

  /** The position, `1–25 of 287`: the punctuation and the words are the application's */
  readonly range: (range: PaginationRange) => string;

  /** The text of the button that opens the sizes and of each size, `25 per page`, when the size can change */
  readonly pageSize?: (size: number) => string;

  /** The name of the menu of the sizes, when the size can change */
  readonly pageSizeMenu?: string;
}

/** The labels of a pagination whose size can change: the text of a size and the name of their menu */
export type PaginationSizeLabels = PaginationLabels & Required<Pick<PaginationLabels, 'pageSize' | 'pageSizeMenu'>>;

export interface StrictPaginationProps extends BaseProps {
  /** The page shown, counted from 1 */
  page: number;

  /** How many rows a page holds */
  pageSize: number;

  /**
   * How many rows there are in all. Known, the last page can be reached and the position says the count;
   * unknown (a list read by a cursor), `hasNextPage` says whether there is a page after this one
   */
  total?: number;

  /** Whether there is a page after this one, for a list whose count is not known */
  hasNextPage?: boolean;

  /** The sizes offered for a page. Given with `onPageSizeChange`, the size is a menu before the position */
  pageSizes?: readonly number[];

  /** The press on an arrow, with the page it asks for. The page shown is the caller's */
  onPageChange: (page: number) => void;

  /** The choice of a size, from `pageSizes` */
  onPageSizeChange?: (size: number) => void;

  /** The rows are loading: the arrows and the menu wait, the position stays. Defaults to `false` */
  busy?: boolean;

  /** The size of the controls. Defaults to `sm`, the size of a control under a table */
  size?: ControlSize;

  /** Every text the navigation shows or announces */
  labels: PaginationLabels;

  className?: string;
}

/**
 * A count known or a next page said: without either, the navigation could not tell whether the next
 * arrow leads anywhere
 */
export type PaginationCountProps =
  | { total: number; hasNextPage?: never }
  | { total?: never; hasNextPage: boolean };

/**
 * The sizes, their handler and their words together: a menu of sizes that changes nothing, a handler with
 * nothing to choose, or a menu with no name, is a mistake
 */
export type PaginationSizeProps =
  | { pageSizes?: never; onPageSizeChange?: never }
  | { pageSizes: readonly number[]; onPageSizeChange: (size: number) => void; labels: PaginationSizeLabels };

export type PaginationProps = StrictPaginationProps
  & PaginationCountProps
  & PaginationSizeProps
  & Omit<React.ComponentProps<'nav'>, keyof StrictPaginationProps>;


/* --------
 * Glyphs
 * -------- */

/** The four arrows, turned in a document written right to left */
const ARROW_PATHS = {
  first   : [ 'm11 17-5-5 5-5', 'm18 17-5-5 5-5' ],
  previous: [ 'm15 18-6-6 6-6' ],
  next    : [ 'm9 18 6-6-6-6' ],
  last    : [ 'm6 17 5-5-5-5', 'm13 17 5-5-5-5' ]
} as const;

function ArrowGlyph(props: { arrow: keyof typeof ARROW_PATHS }): React.ReactNode {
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
      className={'rtl:-scale-x-100'}
    >
      {ARROW_PATHS[props.arrow].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}

function ChevronDownGlyph(): React.ReactNode {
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
    >
      <path d={'m6 9 6 6 6-6'} />
    </svg>
  );
}


/* --------
 * Helpers
 * -------- */

/** The rows of the page shown, `0` to `0` for an empty list */
export function paginationRange(page: number, pageSize: number, total?: number): PaginationRange {
  if (total === 0) {
    return { from: 0, to: 0, total };
  }

  const from = (page - 1) * pageSize + 1;
  const to = total === undefined ? page * pageSize : Math.min(page * pageSize, total);

  return total === undefined ? { from, to } : { from, to, total };
}


/* --------
 * Component Definition
 * -------- */

/**
 * The navigation between the pages of a list: the size of a page when it can change, the position, and
 * four arrows, at the end of the whole width it is given. Controlled: it shows the page it is given and
 * reports the press, the rows of the page are the caller's.
 *
 * ```tsx
 * <Pagination
 *   page={page}
 *   pageSize={25}
 *   total={287}
 *   onPageChange={setPage}
 *   labels={labels}
 * />
 * ```
 *
 * With `total`, the last page can be reached and the position says the count. Without it (a list read by
 * a cursor) `hasNextPage` says whether the next arrow leads anywhere, and there is no last arrow. The
 * position is announced when it changes (`aria-live`), so a screen reader hears where the press led.
 * `busy` keeps the arrows waiting while a page loads, the position of the page asked for already shown.
 *
 * Parts with a slot: `pagination` (with `data-size`, `data-busy`), `pagination-size`,
 * `pagination-range`, `pagination-arrows`, and `pagination-first`, `-previous`, `-next`, `-last` on the
 * arrows. No text ships: every word is in `labels`.
 */
export function Pagination(props: PaginationProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    busy = false,
    className,
    hasNextPage,
    labels,
    onPageChange,
    onPageSizeChange,
    page,
    pageSize,
    pageSizes,
    size = 'sm',
    total,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const pageCount = total === undefined ? undefined : Math.max(1, Math.ceil(total / pageSize));
  const atStart = page <= 1;
  const atEnd = pageCount === undefined ? !hasNextPage : page >= pageCount;
  const range = paginationRange(page, pageSize, total);
  /** The menu of the sizes: the type gives the sizes, their handler and their words together */
  const sizes = pageSizes !== undefined && pageSizes.length > 0;

  /** The words of a size, the number alone when the labels give none (a size that cannot change shows none) */
  const sizeText = (option: number): string => labels.pageSize?.(option) ?? String(option);


  // ----
  // Component Render
  // ----
  return (
    <Stack
      as={'nav'}
      data-slot={'pagination'}
      data-size={size}
      data-busy={busy || undefined}
      aria-label={labels.navigation}
      direction={'horizontal'}
      align={'center'}
      justify={'end'}
      gap={'md'}
      className={cn('w-full text-sm text-muted-foreground', baseClasses, className)}
      {...rest}
    >
      {sizes && (
        <Menu
          aria-label={labels.pageSizeMenu ?? String(pageSize)}
          align={'start'}
          trigger={(
            <Button
              data-slot={'pagination-size'}
              size={size}
              fill={'subtle'}
              tone={'muted'}
              disabled={busy}
              trailing={<ChevronDownGlyph />}
            >
              {sizeText(pageSize)}
            </Button>
          )}
        >
          <Menu.RadioGroup value={String(pageSize)} onValueChange={(value) => onPageSizeChange?.(Number(value))}>
            {pageSizes.map((option) => (
              <Menu.RadioItem key={option} value={String(option)}>
                {sizeText(option)}
              </Menu.RadioItem>
            ))}
          </Menu.RadioGroup>
        </Menu>
      )}

      <span data-slot={'pagination-range'} aria-live={'polite'} className={'tabular-nums whitespace-nowrap'}>
        {labels.range(range)}
      </span>

      <Stack data-slot={'pagination-arrows'} direction={'horizontal'} align={'center'} gap={0.5}>
        <IconButton
          data-slot={'pagination-first'}
          size={size}
          label={labels.first}
          icon={<ArrowGlyph arrow={'first'} />}
          disabled={busy || atStart}
          onClick={() => onPageChange(1)}
        />
        <IconButton
          data-slot={'pagination-previous'}
          size={size}
          label={labels.previous}
          icon={<ArrowGlyph arrow={'previous'} />}
          disabled={busy || atStart}
          onClick={() => onPageChange(page - 1)}
        />
        <IconButton
          data-slot={'pagination-next'}
          size={size}
          label={labels.next}
          icon={<ArrowGlyph arrow={'next'} />}
          disabled={busy || atEnd}
          onClick={() => onPageChange(page + 1)}
        />
        {pageCount !== undefined && (
          <IconButton
            data-slot={'pagination-last'}
            size={size}
            label={labels.last}
            icon={<ArrowGlyph arrow={'last'} />}
            disabled={busy || atEnd}
            onClick={() => onPageChange(pageCount)}
          />
        )}
      </Stack>
    </Stack>
  );

}

Pagination.displayName = 'Pagination';
