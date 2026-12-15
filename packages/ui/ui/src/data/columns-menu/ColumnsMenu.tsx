'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';
import { Menu } from '../../actions/menu/Menu';

import { Badge } from '../../display/badge/Badge';

import { Checkbox } from '../../forms/checkbox/Checkbox';

import { Popover } from '../../overlays/popover/Popover';

import type { BaseProps } from '../../core/base';
import type { ControlSize } from '../../core/control';


/* --------
 * Types Definition
 * -------- */

/** A column as the panel shows it: its name, whether it is on screen, where it is pinned, what it allows */
export interface ColumnsMenuColumn {
  /** What identifies the column: the `name` of its `Table.Column` */
  readonly key: string;

  /** What the column is called in the panel: its header, as a person reads it */
  readonly label: string;

  /** The column is on screen */
  readonly visible: boolean;

  /** Whether the column is on screen when nobody chose. Defaults to `true`: what `Reset` brings back */
  readonly defaultVisible?: boolean;

  /** Whether the column can leave: the code of a record, the boxes and the actions cannot. Defaults to `true` */
  readonly hideable?: boolean;

  /**
   * Whether the column can be on screen now: a table too narrow for it leaves it out, whatever was
   * chosen. Out of reach in the panel, with `labels.unavailable` under it. Defaults to `true`
   */
  readonly available?: boolean;

  /** The side the column is pinned to, if any */
  readonly pinned?: 'start' | 'end';

  /** Whether the column can move, with `onMove`. Defaults to `true` */
  readonly movable?: boolean;

  /** Whether the column can be pinned, with `onPin`. Defaults to `true` */
  readonly pinnable?: boolean;
}

export interface ColumnsMenuLabels {
  /** The text of the button that opens the panel, `Columns` */
  readonly trigger: string;

  /** The title of the panel, and its name for assistive technology */
  readonly menu: string;

  /** The name and tooltip of the x that closes the panel */
  readonly close: string;

  /** The button that brings every column back to its default, with `onReset` */
  readonly reset?: string;

  /** The reason under a column the table is too narrow for, `Not enough room` */
  readonly unavailable?: string;

  /** What the count on the button says to assistive technology, after the text of the button: `2 changed` */
  readonly changed: (count: number) => string;

  /** The name of the handle that moves a column, given its name: `Move Driver` */
  readonly move?: (name: string) => string;

  /** What is read once a column moved, given its name, its place from 1 and the count: `Driver, 3 of 6` */
  readonly moved?: (name: string, position: number, total: number) => string;

  /** The name of the button that pins a column, given its name: `Pin Driver` */
  readonly pin?: (name: string) => string;

  /** The three choices of a pin: no side, the start, the end */
  readonly pinNone?: string;
  readonly pinStart?: string;
  readonly pinEnd?: string;
}

export interface StrictColumnsMenuProps extends BaseProps {
  /** Every column of the table, those off screen included, in the order of the table */
  columns: readonly ColumnsMenuColumn[];

  /** A column put on screen or taken off. Which ones are on screen is the caller's */
  onVisibilityChange: (key: string, visible: boolean) => void;

  /**
   * A column moved to a place, `index` counted in `columns`. Given, every column has a handle: dragged
   * with the pointer, or moved with Alt and the arrows
   */
  onMove?: (key: string, index: number) => void;

  /** A column pinned to a side, or freed with `undefined`. Given, every column has a button that pins it */
  onPin?: (key: string, side: 'start' | 'end' | undefined) => void;

  /** Every column back to its default. Given, the panel ends with the button that does it */
  onReset?: () => void;

  /** The table holds other choices a reset undoes (the order, the pins, the widths): the reset is in reach */
  modified?: boolean;

  /** The size of the button. Defaults to `sm`, the size of a control over a table */
  size?: ControlSize;

  /** Every text the panel shows or announces */
  labels: ColumnsMenuLabels;

  className?: string;
}

/** The labels of a panel that can reset its columns: the words of that button */
export type ColumnsMenuResetLabels = ColumnsMenuLabels & Required<Pick<ColumnsMenuLabels, 'reset'>>;

/** The handler of the reset and its words together: a button with no words, or words that do nothing, is a mistake */
export type ColumnsMenuResetProps =
  | { onReset?: never }
  | { onReset: () => void; labels: ColumnsMenuResetLabels };

/** The labels of a panel whose columns move: the name of a handle, and what is read after a move */
export type ColumnsMenuMoveLabels = ColumnsMenuLabels & Required<Pick<ColumnsMenuLabels, 'move' | 'moved'>>;

/** A column that moves has a handle with a name, and its move is read out */
export type ColumnsMenuMoveProps =
  | { onMove?: never }
  | { onMove: (key: string, index: number) => void; labels: ColumnsMenuMoveLabels };

/** The labels of a panel whose columns are pinned: the button and its three choices */
export type ColumnsMenuPinLabels = ColumnsMenuLabels & Required<Pick<ColumnsMenuLabels, 'pin' | 'pinNone' | 'pinStart' | 'pinEnd'>>;

/** A column that is pinned has a button with a name, and choices that say where */
export type ColumnsMenuPinProps =
  | { onPin?: never }
  | { onPin: (key: string, side: 'start' | 'end' | undefined) => void; labels: ColumnsMenuPinLabels };

export type ColumnsMenuProps = StrictColumnsMenuProps
  & ColumnsMenuResetProps
  & ColumnsMenuMoveProps
  & ColumnsMenuPinProps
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

/** Six dots: what a person drags */
function GripGlyph(): React.ReactNode {
  return (
    <svg viewBox={'0 0 24 24'} fill={'currentColor'} aria-hidden={'true'} focusable={'false'}>
      <circle cx={9} cy={6} r={1.5} />
      <circle cx={15} cy={6} r={1.5} />
      <circle cx={9} cy={12} r={1.5} />
      <circle cx={15} cy={12} r={1.5} />
      <circle cx={9} cy={18} r={1.5} />
      <circle cx={15} cy={18} r={1.5} />
    </svg>
  );
}

/** A pin */
function PinGlyph(): React.ReactNode {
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
      <path d={'M12 17v5'} />
      <path d={'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z'} />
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

/** The columns with one moved to a place: what the panel shows while it is dragged */
function moved(columns: readonly ColumnsMenuColumn[], key: string, index: number): ColumnsMenuColumn[] {
  const column = columns.find((candidate) => candidate.key === key);
  const others = columns.filter((candidate) => candidate.key !== key);

  if (column === undefined) {
    return [ ...columns ];
  }

  others.splice(index, 0, column);

  return others;
}


/* --------
 * Constants Definition
 * -------- */

/** A row being dragged lifts off the others: its own fill and a shade, under reduced motion too */
const DRAGGING = 'data-dragging:rounded-control data-dragging:bg-muted data-dragging:shadow-md';


/* --------
 * Component Definition
 * -------- */

/**
 * The choice of the columns of a table: a button that opens a panel of every column, each with its box, a
 * handle that moves it and a button that pins it, and a button that brings them back to their default.
 * Controlled: which columns are on screen, their order and their pins are the caller's.
 *
 * ```tsx
 * <ColumnsMenu
 *   columns={columns}
 *   onVisibilityChange={(key, visible) => setVisible(key, visible)}
 *   onMove={(key, index) => move(key, index)}
 *   onPin={(key, side) => pin(key, side)}
 *   onReset={reset}
 *   labels={labels}
 * />
 * ```
 *
 * The panel stays open while boxes are ticked, so several columns change in one visit. A column that cannot
 * leave (`hideable: false`) is in the list, ticked and out of reach, so the list is the whole table; the
 * last column on screen cannot leave either, or the table would show nothing. A column the table is
 * too narrow for (`available: false`) is out of reach, its box as chosen, with `labels.unavailable`
 * under it. With `onMove` a column is dragged by its handle, or moved one place with Alt and an arrow on the
 * handle, and every move is read out; with `onPin` its button opens the three sides. The button counts the
 * columns that differ from their default, and `Reset` brings everything back, in reach when there is something
 * to undo.
 *
 * Parts with a slot: `columns-menu` (the button, with `data-size` and `data-changed`),
 * `columns-menu-count`, `columns-menu-list`, `columns-menu-item` (with `data-dragging` and `data-pinned`),
 * `columns-menu-handle`, `columns-menu-pin`, `columns-menu-reset`, and the parts of `Popover` around them.
 * No text ships: every word is in `labels`.
 */
export function ColumnsMenu(props: ColumnsMenuProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    columns,
    labels,
    modified = false,
    onMove,
    onPin,
    onReset,
    onVisibilityChange,
    size = 'sm',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal State
  // ----
  const listRef = React.useRef<HTMLUListElement>(null);

  /** The column dragged, where it started, and the middles of the rows it is measured against */
  const dragRef = React.useRef<{ key: string; from: number; middles: number[] } | null>(null);
  const [ drag, setDrag ] = React.useState<{ key: string; to: number } | null>(null);
  const [ announcement, setAnnouncement ] = React.useState('');

  /** The handle to focus again after a move by the keyboard, once the row is in its new place */
  const [ refocus, setRefocus ] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (refocus !== null) {
      listRef.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(refocus)}"] [data-slot="columns-menu-handle"]`)?.focus();
    }
  }, [ refocus ]);


  // ----
  // Layout Computation
  // ----
  const changed = changedColumns(columns);
  const visibleCount = columns.filter((column) => column.visible && column.available !== false).length;
  const shown = drag === null ? columns : moved(columns, drag.key, drag.to);


  // ----
  // Handlers
  // ----
  const announce = (key: string, index: number): void => {
    const column = columns.find((candidate) => candidate.key === key);

    if (column !== undefined && labels.moved !== undefined) {
      setAnnouncement(labels.moved(column.label, index + 1, columns.length));
    }
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>, key: string, index: number): void => {
    if (onMove === undefined || event.button !== 0 || listRef.current === null) {
      return;
    }

    const middles = [ ...listRef.current.children ].map((item) => {
      const rect = item.getBoundingClientRect();
      return rect.top + rect.height / 2;
    });

    dragRef.current = { key, from: index, middles };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ key, to: index });
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>): void => {
    const { current } = dragRef;

    if (current === null) {
      return;
    }

    /** The place is how many other rows have their middle above the pointer */
    const to = current.middles.filter((middle, index) => index !== current.from && event.clientY > middle).length;

    setDrag((previous) => (previous === null || previous.to === to ? previous : { ...previous, to }));
  };

  const handlePointerUp = (): void => {
    const { current } = dragRef;

    dragRef.current = null;

    if (current !== null && drag !== null && drag.to !== current.from) {
      onMove?.(current.key, drag.to);
      announce(current.key, drag.to);
    }

    setDrag(null);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, key: string, index: number): void => {
    if (onMove === undefined || !event.altKey || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) {
      return;
    }

    event.preventDefault();

    const to = event.key === 'ArrowUp' ? index - 1 : index + 1;

    if (to < 0 || to >= columns.length) {
      return;
    }

    onMove(key, to);
    announce(key, to);
    setRefocus(key);
  };


  // ----
  // Component Render
  // ----
  return (
    <Popover
      title={labels.menu}
      labels={{ close: labels.close }}
      footer={onReset && (
        <Button
          data-slot={'columns-menu-reset'}
          size={'sm'}
          fill={'subtle'}
          tone={'muted'}
          disabled={changed === 0 && !modified}
          onClick={onReset}
        >
          {labels.reset}
        </Button>
      )}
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
      <Stack as={'ul'} ref={listRef} gap={0} data-slot={'columns-menu-list'} className={'-mx-2'}>
        {shown.map((column, index) => {
          const fixed = column.hideable === false;
          const unavailable = column.available === false;
          const last = column.visible && !unavailable && visibleCount === 1;
          const movable = onMove !== undefined && column.movable !== false;
          const pinnable = onPin !== undefined && column.pinnable !== false;

          return (
            <Stack
              as={'li'}
              key={column.key}
              data-key={column.key}
              data-slot={'columns-menu-item'}
              data-dragging={drag?.key === column.key || undefined}
              data-pinned={column.pinned}
              direction={'horizontal'}
              align={'center'}
              gap={'xs'}
              className={cn('px-2 py-0.5', DRAGGING)}
            >
              {movable && labels.move !== undefined && (
                <IconButton
                  data-slot={'columns-menu-handle'}
                  size={'sm'}
                  fill={'ghost'}
                  label={labels.move(column.label)}
                  icon={<GripGlyph />}
                  className={'cursor-grab touch-none active:cursor-grabbing'}
                  onPointerDown={(event) => handlePointerDown(event, column.key, index)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  onKeyDown={(event) => handleKeyDown(event, column.key, index)}
                />
              )}

              <Checkbox
                checked={column.visible}
                disabled={fixed || unavailable || last}
                description={unavailable ? labels.unavailable : undefined}
                onCheckedChange={(visible) => onVisibilityChange(column.key, visible)}
                className={'min-w-0 flex-1 py-1'}
              >
                {column.label}
              </Checkbox>

              {pinnable && labels.pin !== undefined && (
                <Menu
                  aria-label={labels.pin(column.label)}
                  trigger={(
                    <IconButton
                      data-slot={'columns-menu-pin'}
                      size={'sm'}
                      fill={column.pinned === undefined ? 'ghost' : 'soft'}
                      tone={column.pinned === undefined ? 'muted' : 'primary'}
                      label={labels.pin(column.label)}
                      icon={<PinGlyph />}
                    />
                  )}
                >
                  <Menu.RadioGroup
                    value={column.pinned ?? 'none'}
                    onValueChange={(value) => onPin(column.key, value === 'start' || value === 'end' ? value : undefined)}
                  >
                    <Menu.RadioItem value={'none'}>{labels.pinNone}</Menu.RadioItem>
                    <Menu.RadioItem value={'start'}>{labels.pinStart}</Menu.RadioItem>
                    <Menu.RadioItem value={'end'}>{labels.pinEnd}</Menu.RadioItem>
                  </Menu.RadioGroup>
                </Menu>
              )}
            </Stack>
          );
        })}
      </Stack>

      <VisuallyHidden aria-live={'polite'}>{announcement}</VisuallyHidden>
    </Popover>
  );

}

ColumnsMenu.displayName = 'ColumnsMenu';
