'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Spacer } from '../../layout/Spacer';
import { Stack } from '../../layout/Stack';

import { IconButton } from '../../actions/button/IconButton';

import { Select } from '../../forms/select/Select';

import type { BaseProps } from '../../core/base';


/* --------
 * Types Definition
 * -------- */

/** Every text of the pagination */
export interface PaginationLabels {
  /** The name of the size of the page, and the text before it: "Rows per page" */
  readonly rowsPerPage: string;

  readonly firstPage: string;
  readonly previousPage: string;
  readonly nextPage: string;
  readonly lastPage: string;

  /** The position: "1–50 of 312" */
  readonly range: (from: number, to: number, total: number) => string;
}

export interface StrictPaginationProps extends BaseProps {
  /** The page shown, from 0 */
  pageIndex: number;
  pageSize: number;

  /** How many rows the result has */
  rowCount: number;

  /** How many rows the page shows, when fewer than its size arrived. Defaults to what fits in the page */
  shown?: number;

  /** The sizes offered. Left out, the size cannot be changed and its select is not drawn */
  pageSizeOptions?: readonly number[];

  onPageChange: (pageIndex: number) => void;
  onPageSizeChange?: (pageSize: number) => void;

  /** A message between the size and the position: the page that did not arrive, with its "Retry" */
  children?: React.ReactNode;

  labels: PaginationLabels;
}

/** The native props of a `<div>` reach the root */
export type PaginationProps = StrictPaginationProps & Omit<React.ComponentProps<'div'>, keyof StrictPaginationProps>;

type PageGlyphName = 'first' | 'previous' | 'next' | 'last';


/* --------
 * Constants Definition
 * -------- */

/**
 * The Select needs the texts of its search and of its clear button: a list of page sizes has neither,
 * because it is under the search threshold and required.
 */
const NO_SELECT_TEXTS = { search: '', noResults: '', clear: '' };

const PAGE_PATHS: Readonly<Record<PageGlyphName, readonly string[]>> = {
  first   : [ 'm11 17-5-5 5-5', 'm18 17-5-5 5-5' ],
  previous: [ 'm15 18-6-6 6-6' ],
  next    : [ 'm9 18 6-6-6-6' ],
  last    : [ 'm6 17 5-5-5-5', 'm13 17 5-5-5-5' ]
};


/* --------
 * Helpers
 * -------- */

/** The last page there is: page 0 of an empty result */
function lastPageOf(rowCount: number, pageSize: number): number {
  return Math.max(0, Math.ceil(rowCount / pageSize) - 1);
}

/** An arrow, mirrored in a right-to-left page */
function PageGlyph(props: { name: PageGlyphName }): React.ReactNode {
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
      className={'rtl:rotate-180'}
    >
      {PAGE_PATHS[props.name].map((path) => <path key={path} d={path} />)}
    </svg>
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * The pages of a list: the size of the page, the position, four arrows. No jump to a page by number:
 * a long list is narrowed with filters and search, not leafed through. At the first and the last page
 * the arrows are off but stay in the Tab order, so their tooltip still says what they are.
 *
 * Controlled and nothing else: the page and its size are the caller's, the engine of a table (the one
 * of `@proedis/data-views`) or the state of a list.
 *
 * ```tsx
 * <Pagination
 *   pageIndex={page}
 *   pageSize={size}
 *   rowCount={total}
 *   pageSizeOptions={[ 25, 50, 100 ]}
 *   onPageChange={setPage}
 *   onPageSizeChange={setSize}
 *   labels={paginationLabels}
 * />
 * ```
 *
 * Parts with a slot: `pagination` (with `data-first`, `data-last`), `pagination-size`,
 * `pagination-message`, `pagination-range`, `pagination-arrows`.
 */
export function Pagination(props: PaginationProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    labels,
    onPageChange,
    onPageSizeChange,
    pageIndex,
    pageSize,
    pageSizeOptions,
    rowCount,
    shown,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const sizeId = React.useId();


  // ----
  // Layout Computation
  // ----
  const last = lastPageOf(rowCount, pageSize);
  const from = rowCount === 0 ? 0 : pageIndex * pageSize + 1;
  const to = Math.min(rowCount, pageIndex * pageSize + (shown ?? pageSize));
  const atStart = pageIndex <= 0;
  const atEnd = pageIndex >= last;
  const sizes = pageSizeOptions && pageSizeOptions.length > 1 && onPageSizeChange ? pageSizeOptions : undefined;


  // ----
  // Component Render
  // ----
  return (
    <Stack
      direction={'horizontal'}
      align={'center'}
      gap={'sm'}
      {...rest}
      data-slot={'pagination'}
      data-first={atStart || undefined}
      data-last={atEnd || undefined}
      className={cn('min-h-11 min-w-0 text-xs text-muted-foreground tabular-nums', baseClasses, className)}
    >
      {sizes && (
        <Stack as={'span'} data-slot={'pagination-size'} direction={'horizontal'} align={'center'} gap={'sm'} className={'shrink-0'}>
          <span id={sizeId}>{labels.rowsPerPage}</span>
          <Select
            size={'sm'}
            required
            options={sizes.map((option) => ({ value: String(option), label: String(option) }))}
            value={String(pageSize)}
            onValueChange={(value) => {
              if (value) {
                onPageSizeChange?.(Number(value));
              }
            }}
            aria-labelledby={sizeId}
            labels={NO_SELECT_TEXTS}
            className={'w-18 shrink-0'}
          />
        </Stack>
      )}

      <Spacer />

      {children !== undefined && children !== null && children !== false && (
        <Stack as={'span'} data-slot={'pagination-message'} direction={'horizontal'} align={'center'} gap={'xs'} className={'min-w-0'}>
          {children}
        </Stack>
      )}

      <span data-slot={'pagination-range'} className={'shrink-0 text-foreground'}>{labels.range(from, to, rowCount)}</span>

      <Stack as={'span'} data-slot={'pagination-arrows'} inline direction={'horizontal'} gap={'xs'} className={'shrink-0'}>
        <IconButton label={labels.firstPage} icon={<PageGlyph name={'first'} />} size={'sm'} tone={'muted'} disabled={atStart} onClick={() => onPageChange(0)} />
        <IconButton label={labels.previousPage} icon={<PageGlyph name={'previous'} />} size={'sm'} tone={'muted'} disabled={atStart} onClick={() => onPageChange(pageIndex - 1)} />
        <IconButton label={labels.nextPage} icon={<PageGlyph name={'next'} />} size={'sm'} tone={'muted'} disabled={atEnd} onClick={() => onPageChange(pageIndex + 1)} />
        <IconButton label={labels.lastPage} icon={<PageGlyph name={'last'} />} size={'sm'} tone={'muted'} disabled={atEnd} onClick={() => onPageChange(last)} />
      </Stack>
    </Stack>
  );

}

Pagination.displayName = 'Pagination';
