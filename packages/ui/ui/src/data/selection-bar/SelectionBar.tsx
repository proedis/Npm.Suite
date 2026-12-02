'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { EllipsisGlyph } from '../../internal/glyphs';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';
import { Menu } from '../../actions/menu/Menu';

import type { BaseProps } from '../../core/base';


/* --------
 * Types Definition
 * -------- */

/** An action on the chosen rows, as data */
export interface SelectionBarAction {
  readonly id: string;
  readonly label: string;

  /** A Lucide icon at 16px: shown beside the label on the bar, in the menu as every other item does */
  readonly icon?: React.ReactNode;

  /** The destructive ones go last in the menu, after a separator */
  readonly tone?: 'default' | 'destructive';

  /** Reachable and not run: `description` says why, in the menu */
  readonly disabled?: boolean;
  readonly description?: React.ReactNode;

  readonly onSelect: () => void;
}

/** Every text of the bar */
export interface SelectionBarLabels {
  /** "Deselect", at the end of the bar */
  readonly deselect: string;

  /** Name and tooltip of the ⋯: "More actions" */
  readonly moreActions: string;

  /** The name of its menu: "Actions on the 3 selected" */
  readonly menu: string;
}

export interface StrictSelectionBarProps extends BaseProps {
  /** What is chosen: "3 reports selected", announced at every change */
  text: string;

  /** After the count: "Select all 312", or "Clear selection" */
  extra?: React.ReactNode;

  /** The actions on the chosen rows */
  actions?: readonly SelectionBarAction[];

  /** Up to two ids of `actions`, as buttons with label and icon on the bar; the rest in the ⋯ */
  inline?: readonly string[];

  /** The press on "Deselect" */
  onClear: () => void;

  labels: SelectionBarLabels;
}

/** The native props of a `<div>` reach the root */
export type SelectionBarProps = StrictSelectionBarProps & Omit<React.ComponentProps<'div'>, keyof StrictSelectionBarProps | 'children'>;


/* --------
 * Constants Definition
 * -------- */

const NO_ACTIONS: readonly SelectionBarAction[] = [];

const NO_IDS: readonly string[] = [];


/* --------
 * Component Definition
 * -------- */

/**
 * The bar of the chosen rows of a list or a table, in place of the row above it and as tall, so
 * nothing moves at the first checkbox: the count on the left, up to two actions with label and icon,
 * the others in the ⋯, "Deselect" at the end.
 *
 * Controlled and nothing else: the selection and what the actions do with it are the caller's.
 *
 * ```tsx
 * <SelectionBar
 *   text={`${count} reports selected`}
 *   actions={[ { id: 'export', label: 'Export', icon: <Download />, onSelect: exportChosen } ]}
 *   inline={[ 'export' ]}
 *   onClear={clear}
 *   labels={selectionBarLabels}
 * />
 * ```
 *
 * Parts with a slot: `selection-bar`, `selection-bar-text`, `selection-bar-actions`.
 */
export function SelectionBar(props: SelectionBarProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    actions = NO_ACTIONS,
    className,
    extra,
    inline = NO_IDS,
    labels,
    onClear,
    text,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Layout Computation
  // ----
  const shown = inline
    .map((id) => actions.find((action) => action.id === id))
    .filter((action) => action !== undefined)
    .slice(0, 2);
  const inMenu = actions.filter((action) => !shown.includes(action));


  // ----
  // Component Render
  // ----
  return (
    <Stack
      direction={'horizontal'}
      align={'center'}
      gap={'sm'}
      {...rest}
      data-slot={'selection-bar'}
      className={cn('h-7 min-w-0 rounded-md bg-primary-soft ps-3 pe-1 text-primary-soft-foreground', baseClasses, className)}
    >
      <span data-slot={'selection-bar-text'} aria-live={'polite'} className={'shrink-0 text-xs font-semibold tabular-nums'}>{text}</span>
      {extra}

      <Stack as={'span'} data-slot={'selection-bar-actions'} direction={'horizontal'} align={'center'} gap={'xs'} className={'min-w-0'}>
        {shown.length > 0 && <span aria-hidden className={'mx-1 h-4 w-px shrink-0 bg-primary-soft-foreground/20'} />}

        {shown.map((action) => (
          <Button
            key={action.id}
            size={'sm'}
            fill={'plain'}
            tone={action.tone === 'destructive' ? 'destructive' : 'primary'}
            leading={action.icon}
            disabled={action.disabled}
            onClick={action.onSelect}
          >
            {action.label}
          </Button>
        ))}

        {inMenu.length > 0 && (
          <Menu
            trigger={<IconButton label={labels.moreActions} icon={<EllipsisGlyph />} size={'sm'} tone={'primary'} />}
            aria-label={labels.menu}
            align={'start'}
          >
            {inMenu.map((action, index) => {
              const previous = inMenu[index - 1];
              const separate = action.tone === 'destructive' && previous !== undefined && previous.tone !== 'destructive';

              return (
                <React.Fragment key={action.id}>
                  {separate && <Menu.Separator />}
                  <Menu.Item
                    icon={action.icon}
                    tone={action.tone}
                    disabled={action.disabled}
                    description={action.disabled ? action.description : undefined}
                    onSelect={action.onSelect}
                  >
                    {action.label}
                  </Menu.Item>
                </React.Fragment>
              );
            })}
          </Menu>
        )}
      </Stack>

      <Button size={'sm'} fill={'plain'} tone={'primary'} onClick={onClear} className={'ms-auto shrink-0'}>{labels.deselect}</Button>
    </Stack>
  );

}

SelectionBar.displayName = 'SelectionBar';
