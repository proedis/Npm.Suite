'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { Button } from '../../actions/button/Button';
import { Menu } from '../../actions/menu/Menu';

import { Badge } from '../../display/badge/Badge';

import type { BaseProps } from '../../core/base';
import type { ControlSize } from '../../core/control';


/* --------
 * Types Definition
 * -------- */

/** A column as the menu shows it: its name, whether it is on screen, and whether it may leave */
export interface ColumnsMenuColumn {
  /** What identifies the column: the `name` of its `Table.Column` */
  readonly key: string;

  /** What the column is called in the menu: its header, as a person reads it */
  readonly label: string;

  /** The column is on screen */
  readonly visible: boolean;

  /** Whether the column is on screen when nobody chose. Defaults to `true`: what `Reset` brings back */
  readonly defaultVisible?: boolean;

  /** Whether the column can leave: the code of a record, the boxes and the actions cannot. Defaults to `true` */
  readonly hideable?: boolean;

  /**
   * Whether the column can be on screen now: a table too narrow for it leaves it out, whatever was
   * chosen. Out of reach in the menu, with `labels.unavailable` under it. Defaults to `true`
   */
  readonly available?: boolean;
}

export interface ColumnsMenuLabels {
  /** The text of the button that opens the menu, `Columns` */
  readonly trigger: string;

  /** The name of the menu, for assistive technology */
  readonly menu: string;

  /** The item that brings every column back to its default, with `onReset` */
  readonly reset?: string;

  /** The reason under a column the table is too narrow for, `Not enough room` */
  readonly unavailable?: string;

  /** What the count on the button says to assistive technology, after the text of the button: `2 changed` */
  readonly changed: (count: number) => string;
}

export interface StrictColumnsMenuProps extends BaseProps {
  /** Every column of the table, those off screen included, in the order of the table */
  columns: readonly ColumnsMenuColumn[];

  /** A column put on screen or taken off. Which ones are on screen is the caller's */
  onVisibilityChange: (key: string, visible: boolean) => void;

  /** Every column back to its default. Given, the menu ends with the item that does it */
  onReset?: () => void;

  /** The size of the button. Defaults to `sm`, the size of a control over a table */
  size?: ControlSize;

  /** Every text the menu shows or announces */
  labels: ColumnsMenuLabels;

  className?: string;
}

/** The labels of a menu that can reset its columns: the words of that item */
export type ColumnsMenuResetLabels = ColumnsMenuLabels & Required<Pick<ColumnsMenuLabels, 'reset'>>;

/** The handler of the reset and its words together: an item with no words, or words that do nothing, is a mistake */
export type ColumnsMenuResetProps =
  | { onReset?: never }
  | { onReset: () => void; labels: ColumnsMenuResetLabels };

export type ColumnsMenuProps = StrictColumnsMenuProps
  & ColumnsMenuResetProps
  & Omit<React.ComponentProps<'button'>, keyof StrictColumnsMenuProps | 'children'>;


/* --------
 * Glyphs
 * -------- */

/** Three columns side by side */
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
      <rect x={3} y={3} width={18} height={18} rx={2} />
      <path d={'M9 3v18'} />
      <path d={'M15 3v18'} />
    </svg>
  );
}


/* --------
 * Helpers
 * -------- */

/** How many columns differ from their default: on screen when they were not, or off screen when they were */
export function changedColumns(columns: readonly ColumnsMenuColumn[]): number {
  return columns.filter((column) => column.visible !== (column.defaultVisible ?? true)).length;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The choice of the columns of a table: a button that opens a menu of every column, each with its box, and
 * an item that brings them back to their default. Controlled: which columns are on screen is the caller's.
 *
 * ```tsx
 * <ColumnsMenu
 *   columns={columns}
 *   onVisibilityChange={(key, visible) => setVisible(key, visible)}
 *   onReset={reset}
 *   labels={labels}
 * />
 * ```
 *
 * The menu stays open while boxes are ticked, so several columns change in one visit. A column that cannot
 * leave (`hideable: false`) is in the list, ticked and out of reach, so the list is the whole table; the
 * last column on screen cannot leave either, or the table would show nothing. A column the table is
 * too narrow for (`available: false`) is out of reach, its box as chosen, with `labels.unavailable`
 * under it. The button counts the columns that differ from their default, and `Reset` brings them back,
 * out of reach when none does.
 *
 * Parts with a slot: `columns-menu` (the button, with `data-size` and `data-changed`),
 * `columns-menu-count`, and the parts of `Menu` inside. No text ships: every word is in `labels`.
 */
export function ColumnsMenu(props: ColumnsMenuProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    columns,
    labels,
    onReset,
    onVisibilityChange,
    size = 'sm',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const changed = changedColumns(columns);
  const visibleCount = columns.filter((column) => column.visible && column.available !== false).length;


  // ----
  // Component Render
  // ----
  return (
    <Menu
      aria-label={labels.menu}
      align={'end'}
      trigger={(
        <Button
          data-slot={'columns-menu'}
          data-size={size}
          data-changed={changed > 0 || undefined}
          size={size}
          fill={'subtle'}
          tone={'muted'}
          leading={<ColumnsGlyph />}
          trailing={changed > 0
            ? (
              <React.Fragment>
                <Badge data-slot={'columns-menu-count'} size={'sm'} tone={'primary'} aria-hidden={'true'}>{changed}</Badge>
                <VisuallyHidden>{labels.changed(changed)}</VisuallyHidden>
              </React.Fragment>
            )
            : undefined}
          className={cn(baseClasses, className)}
          {...rest}
        >
          {labels.trigger}
        </Button>
      )}
    >
      {columns.map((column) => {
        const fixed = column.hideable === false;
        const unavailable = column.available === false;
        const last = column.visible && !unavailable && visibleCount === 1;

        return (
          <Menu.CheckboxItem
            key={column.key}
            checked={column.visible}
            disabled={fixed || unavailable || last}
            description={unavailable ? labels.unavailable : undefined}
            onCheckedChange={(visible) => onVisibilityChange(column.key, visible)}
          >
            {column.label}
          </Menu.CheckboxItem>
        );
      })}

      {onReset && (
        <React.Fragment>
          <Menu.Separator />
          <Menu.Item disabled={changed === 0} onSelect={onReset}>{labels.reset}</Menu.Item>
        </React.Fragment>
      )}
    </Menu>
  );

}

ColumnsMenu.displayName = 'ColumnsMenu';
