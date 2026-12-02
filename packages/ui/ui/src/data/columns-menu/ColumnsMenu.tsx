'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';

import { BadgeCounter } from '../../display/badge-counter/BadgeCounter';

import { Checkbox } from '../../forms/checkbox/Checkbox';

import { Popover } from '../../overlays/popover/Popover';

import type { BaseProps } from '../../core/base';


/* --------
 * Types Definition
 * -------- */

/** A column as the menu shows it */
export interface ColumnsMenuColumn {
  readonly id: string;
  readonly label: string;
  readonly visible: boolean;

  /** It cannot be hidden: its box stays checked and read only */
  readonly locked?: boolean;

  /** Under the name: why a locked column cannot be hidden */
  readonly description?: React.ReactNode;
}

/** Every text of the menu */
export interface ColumnsMenuLabels {
  /** Name and tooltip of the button, and title of its panel: "Columns" */
  readonly columns: string;

  /** "Reset", in the footer */
  readonly reset: string;

  /** The close button of the panel */
  readonly close: string;

  /** The description of the button when some columns differ from the default ones: "2 changed" */
  readonly changed: (count: number) => string;
}

export interface StrictColumnsMenuProps extends BaseProps {
  /** Every column the user can see, in their order */
  columns: readonly ColumnsMenuColumn[];

  /** A box checked or cleared: the choice applies at once */
  onVisibleChange: (id: string, visible: boolean) => void;

  /** The press on "Reset": the columns go back to the default ones */
  onReset: () => void;

  /** How many columns differ from the default ones: a counter on the button, read through its description */
  changed?: number;

  labels: ColumnsMenuLabels;
}

/** The native props of a `<span>` reach the root, around the button and its counter */
export type ColumnsMenuProps = StrictColumnsMenuProps & Omit<React.ComponentProps<'span'>, keyof StrictColumnsMenuProps | 'children'>;


/* --------
 * Helpers
 * -------- */

/** Three columns in a frame */
function ColumnsGlyph(): React.ReactNode {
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
      <path d={'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z'} />
      <path d={'M9 3v18'} />
      <path d={'M15 3v18'} />
    </svg>
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * "Columns": a button opening a panel with a box per column, every choice valid at once, "Reset" in
 * the footer. A locked column stays, read only, with its reason under it. When the columns are not
 * the default ones the button carries a counter, read through its description: its name never changes.
 *
 * Controlled and nothing else: which columns are in view is the caller's.
 *
 * ```tsx
 * <ColumnsMenu
 *   columns={columns.map((column) => ({ id: column.id, label: column.header, visible: isVisible(column) }))}
 *   onVisibleChange={setVisible}
 *   onReset={reset}
 *   changed={changedCount}
 *   labels={columnsMenuLabels}
 * />
 * ```
 *
 * Parts with a slot: `columns-menu` (with `data-changed`), `columns-menu-list`.
 */
export function ColumnsMenu(props: ColumnsMenuProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { changed = 0, className, columns, labels, onReset, onVisibleChange, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const countId = React.useId();


  // ----
  // Component Render
  // ----
  return (
    <Stack
      as={'span'}
      gap={0}
      inline
      direction={'horizontal'}
      {...rest}
      data-slot={'columns-menu'}
      data-changed={changed > 0 || undefined}
      className={cn('relative shrink-0', baseClasses, className)}
    >
      <Popover
        trigger={(
          <IconButton
            label={labels.columns}
            icon={<ColumnsGlyph />}
            size={'sm'}
            tone={'muted'}
            aria-describedby={changed > 0 ? countId : undefined}
          />
        )}
        title={labels.columns}
        labels={{ close: labels.close }}
        footer={<Button size={'sm'} fill={'plain'} tone={'secondary'} onClick={onReset} className={'me-auto'}>{labels.reset}</Button>}
      >
        <Stack data-slot={'columns-menu-list'} gap={'sm'}>
          {columns.map((column) => (
            <Checkbox
              key={column.id}
              checked={column.visible}
              readOnly={column.locked}
              description={column.description}
              onCheckedChange={(checked) => onVisibleChange(column.id, checked)}
            >
              {column.label}
            </Checkbox>
          ))}
        </Stack>
      </Popover>

      <BadgeCounter count={changed} tone={'info'} />
      {changed > 0 && <span id={countId} hidden>{labels.changed(changed)}</span>}
    </Stack>
  );

}

ColumnsMenu.displayName = 'ColumnsMenu';
