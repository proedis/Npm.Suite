'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { ClearGlyph } from '../../internal/glyphs';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';
import { Menu } from '../../actions/menu/Menu';

import type { BaseProps } from '../../core/base';
import type { ControlSize } from '../../core/control';


/* --------
 * Types Definition
 * -------- */

/** An action on the rows chosen */
export interface SelectionBarAction {
  /** What identifies the action among the others */
  readonly key: string;

  /** What the action is called, on its button or in the menu */
  readonly label: string;

  /** An icon before the label, as a node: the package imports no icon library */
  readonly icon?: React.ReactNode;

  /** A destructive action is red, on its button and in the menu. Defaults to `default` */
  readonly tone?: 'default' | 'destructive';

  /** Out of reach for this choice of rows */
  readonly disabled?: boolean;

  /** The press: the rows it acts on are the caller's */
  readonly onSelect: () => void;
}

export interface SelectionBarLabels {
  /** The name of the bar, for assistive technology */
  readonly selection: string;

  /** How many rows are chosen, `3 selected`: the number and its words are the application's */
  readonly count: (count: number) => string;

  /** Name and tooltip of the button that empties the choice */
  readonly clear: string;

  /** Name and tooltip of the button that opens the actions past the first two */
  readonly more: string;

  /** The words of the button that chooses every row, `Select all 287`, when the choice can reach them */
  readonly selectAll?: (total: number) => string;
}

/** The labels of a bar that can choose every row: the words of that button */
export type SelectionBarAllLabels = SelectionBarLabels & Required<Pick<SelectionBarLabels, 'selectAll'>>;

export interface StrictSelectionBarProps extends BaseProps {
  /** How many rows are chosen. At `0` the bar renders nothing */
  count: number;

  /**
   * The actions on the rows chosen: the first two as buttons, the others in a menu. Defaults to none,
   * a bar that says the count and empties it
   */
  actions?: readonly SelectionBarAction[];

  /** The press on the x, which empties the choice */
  onClear: () => void;

  /** How many rows there are in all, for the button that chooses every one of them */
  total?: number;

  /** The press on the button that chooses every row, shown while some are not chosen */
  onSelectAll?: () => void;

  /** The size of the controls. Defaults to `sm` */
  size?: ControlSize;

  /** Every text the bar shows or announces */
  labels: SelectionBarLabels;

  className?: string;
}

/**
 * The count of every row, its handler and its words together: a button that chooses every row has to
 * know how many there are and say it
 */
export type SelectionBarAllProps =
  | { total?: never; onSelectAll?: never }
  | { total: number; onSelectAll: () => void; labels: SelectionBarAllLabels };

export type SelectionBarProps = StrictSelectionBarProps
  & SelectionBarAllProps
  & Omit<React.ComponentProps<'div'>, keyof StrictSelectionBarProps>;


/* --------
 * Constants Definition
 * -------- */

/** How many actions stand as buttons before the menu takes the others */
const SHOWN_ACTIONS = 2;

/** The choice is a state of the rows, drawn in their colour: the soft primary of the selection of a table */
const BAR = 'w-full rounded-control bg-primary-soft text-primary-soft-foreground text-sm py-1 ps-1 pe-1.5';


/* --------
 * Glyphs
 * -------- */

function MoreGlyph(): React.ReactNode {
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
      <circle cx={5} cy={12} r={1} />
      <circle cx={12} cy={12} r={1} />
      <circle cx={19} cy={12} r={1} />
    </svg>
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * The bar of the rows chosen: how many, the x that empties the choice, the button that chooses every row
 * when some are not, and the actions on them, the first two as buttons and the others in a menu.
 * Controlled: the choice and what the actions do are the caller's.
 *
 * ```tsx
 * <SelectionBar
 *   count={chosen.size}
 *   onClear={() => setChosen(new Set())}
 *   actions={[ { key: 'archive', label: 'Archive', onSelect: archive } ]}
 *   labels={labels}
 * />
 * ```
 *
 * At `0` it renders nothing: where it appears is the caller's (over a table, in place of its toolbar).
 * It is drawn in the soft primary, the colour of the rows chosen, and the count is announced when it
 * changes (`aria-live`). With `total` and `onSelectAll`, a button chooses every row while some are not;
 * every row chosen, it is gone and the bar reports `data-all`.
 *
 * Parts with a slot: `selection-bar` (with `data-size`, `data-all`), `selection-bar-summary` (the x, the
 * count and the button of every row), `selection-bar-clear`, `selection-bar-count`,
 * `selection-bar-select-all`, `selection-bar-actions`, `selection-bar-action`
 * (with `data-action`), `selection-bar-more`. No text ships: every word is in `labels`.
 */
export function SelectionBar(props: SelectionBarProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    actions = [],
    className,
    count,
    labels,
    onClear,
    onSelectAll,
    size = 'sm',
    total,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const all = total !== undefined && count >= total;
  const shown = actions.slice(0, SHOWN_ACTIONS);
  const hidden = actions.slice(SHOWN_ACTIONS);

  if (count <= 0) {
    return null;
  }


  // ----
  // Component Render
  // ----
  return (
    <Stack
      role={'group'}
      aria-label={labels.selection}
      data-slot={'selection-bar'}
      data-size={size}
      data-all={all || undefined}
      direction={'horizontal'}
      align={'center'}
      justify={'between'}
      gap={'md'}
      className={cn(BAR, baseClasses, className)}
      {...rest}
    >
      <Stack data-slot={'selection-bar-summary'} direction={'horizontal'} align={'center'} gap={'xs'} className={'min-w-0'}>
        <IconButton
          data-slot={'selection-bar-clear'}
          size={size}
          fill={'ghost'}
          tone={'primary'}
          label={labels.clear}
          icon={<ClearGlyph />}
          onClick={onClear}
        />
        <span data-slot={'selection-bar-count'} aria-live={'polite'} className={'font-medium tabular-nums whitespace-nowrap'}>
          {labels.count(count)}
        </span>
        {total !== undefined && onSelectAll && !all && (
          <Button data-slot={'selection-bar-select-all'} size={size} fill={'subtle'} tone={'primary'} onClick={onSelectAll}>
            {labels.selectAll?.(total)}
          </Button>
        )}
      </Stack>

      {actions.length > 0 && (
        <Stack data-slot={'selection-bar-actions'} direction={'horizontal'} align={'center'} gap={'xs'} className={'shrink-0'}>
          {shown.map((action) => (
            <Button
              key={action.key}
              data-slot={'selection-bar-action'}
              data-action={action.key}
              size={size}
              fill={'subtle'}
              tone={action.tone === 'destructive' ? 'destructive' : 'primary'}
              leading={action.icon}
              disabled={action.disabled}
              onClick={action.onSelect}
            >
              {action.label}
            </Button>
          ))}
          {hidden.length > 0 && (
            <Menu
              aria-label={labels.more}
              align={'end'}
              trigger={(
                <IconButton
                  data-slot={'selection-bar-more'}
                  size={size}
                  fill={'ghost'}
                  tone={'primary'}
                  label={labels.more}
                  icon={<MoreGlyph />}
                />
              )}
            >
              {hidden.map((action) => (
                <Menu.Item
                  key={action.key}
                  icon={action.icon}
                  tone={action.tone}
                  disabled={action.disabled}
                  onSelect={action.onSelect}
                >
                  {action.label}
                </Menu.Item>
              ))}
            </Menu>
          )}
        </Stack>
      )}
    </Stack>
  );

}

SelectionBar.displayName = 'SelectionBar';
