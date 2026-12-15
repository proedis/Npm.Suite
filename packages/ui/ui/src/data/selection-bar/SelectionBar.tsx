'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Box } from '../../layout/Box';
import { Stack } from '../../layout/Stack';

import { Divider } from '../../primitives/Divider';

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

  /**
   * A destructive action is red in the menu; on the bar it takes the ink of the bar, which red would not
   * read on. Defaults to `default`
   */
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
  /** How many rows are chosen. At `0` the bar is gone, and its line of no height stays */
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

/**
 * The controls write in the ink of the bar, whatever surface a theme gives it: a quiet button whose layer
 * under the pointer is its own ink, light on a dark bar. A destructive action too: red on a bar of a
 * colour does not read (measured on a blue primary), so its red is the menu's, on a light panel
 */
const INK = 'text-inherit';

/** The lines between the groups run from edge to edge of the bar, in its own ink, faint */
const DIVIDER = 'mx-1 -my-1 border-current/20';

/** How many actions stand as buttons before the menu takes the others */
const SHOWN_ACTIONS = 2;

/*
 * The anchor holds no room: a line of no height where the caller puts the bar, under the table, that sticks
 * to the bottom of the view while the table runs past it. The bar floats over it, so the table never moves
 * when the choice starts or ends.
 */
const ANCHOR = 'sticky bottom-0 z-selection-bar h-0 w-full';

/*
 * The bar is a layer over the page, on the inverted surface of the theme (the one of a tooltip) so it stands
 * apart from the rows it floats over: `--selection-bar-background` and `--selection-bar-foreground` take
 * another, the primary of a brand for one. The corner of the panel of a menu, a deep shade. It rises into
 * view when it appears, a change the eye has to follow, and does not under reduced motion.
 */
const BAR = [
  'absolute inset-x-0 bottom-md mx-auto w-fit max-w-full',
  'rounded-list-panel bg-selection-bar p-1 ps-3 text-sm text-selection-bar-foreground shadow-lg',
  'transition duration-150 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none'
].join(' ');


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
 * The bar of the rows chosen, floating at the bottom of the view: how many, the button that chooses every
 * row when some are not, the actions on them (the first two as buttons, the others in a menu) and the x
 * that empties the choice. Controlled: the choice and what the actions do are the caller's.
 *
 * ```tsx
 * <Surface>
 *   <Table caption={'Rounds'}>{…}</Table>
 * </Surface>
 * <SelectionBar
 *   count={chosen.size}
 *   onClear={() => setChosen(new Set())}
 *   actions={[ { key: 'archive', label: 'Archive', onSelect: archive } ]}
 *   labels={labels}
 * />
 * ```
 *
 * Put it after the table: it holds no room of its own, a line of no height that sticks to the bottom of
 * the view, and the bar floats over the rows above it, so the table never moves when the choice starts or
 * ends. ⚠️ An ancestor that clips its overflow (a `Surface` with `overflow-hidden`) clips the bar and stops
 * it sticking: put it outside, after the card. At `0` the bar is gone and the line stays.
 *
 * It is drawn as the other floating layers, the panel of a menu, and rises into view when it appears. The
 * count is announced when it changes (`aria-live`). With `total` and `onSelectAll`, a button chooses every
 * row while some are not; every row chosen, it is gone and the bar reports `data-all`.
 *
 * Parts with a slot: `selection-bar-anchor` (the line, with the shared props), `selection-bar` (with
 * `data-size`, `data-all`, `className` and the native props), `selection-bar-count`,
 * `selection-bar-select-all`, `selection-bar-actions`, `selection-bar-action` (with `data-action`),
 * `selection-bar-more`, `selection-bar-clear`. No text ships: every word is in `labels`.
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


  // ----
  // Component Render
  // ----
  return (
    <Box data-slot={'selection-bar-anchor'} className={cn(ANCHOR, baseClasses)}>
      {count > 0 && (
        <Stack
          role={'group'}
          aria-label={labels.selection}
          data-slot={'selection-bar'}
          data-size={size}
          data-all={all || undefined}
          direction={'horizontal'}
          align={'center'}
          gap={'xs'}
          className={cn(BAR, className)}
          {...rest}
        >
          <span data-slot={'selection-bar-count'} aria-live={'polite'} className={'me-1 font-medium tabular-nums whitespace-nowrap'}>
            {labels.count(count)}
          </span>

          {total !== undefined && onSelectAll && !all && (
            <Button data-slot={'selection-bar-select-all'} size={size} fill={'subtle'} tone={'secondary'} className={INK} onClick={onSelectAll}>
              {labels.selectAll?.(total)}
            </Button>
          )}

          {actions.length > 0 && <Divider orientation={'vertical'} className={DIVIDER} />}

          {actions.length > 0 && (
            <Stack data-slot={'selection-bar-actions'} direction={'horizontal'} align={'center'} gap={'xs'} className={'shrink-0'}>
              {shown.map((action) => (
                <Button
                  key={action.key}
                  data-slot={'selection-bar-action'}
                  data-action={action.key}
                  size={size}
                  fill={'subtle'}
                  tone={action.tone === 'destructive' ? 'destructive' : 'secondary'}
                  className={INK}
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
                  side={'top'}
                  trigger={(
                    <IconButton
                      data-slot={'selection-bar-more'}
                      size={size}
                      fill={'subtle'}
                      tone={'secondary'}
                      className={INK}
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

          <Divider orientation={'vertical'} className={DIVIDER} />
          <IconButton
            data-slot={'selection-bar-clear'}
            size={size}
            fill={'subtle'}
            tone={'secondary'}
            className={INK}
            label={labels.clear}
            icon={<ClearGlyph />}
            onClick={onClear}
          />
        </Stack>
      )}
    </Box>
  );

}

SelectionBar.displayName = 'SelectionBar';
