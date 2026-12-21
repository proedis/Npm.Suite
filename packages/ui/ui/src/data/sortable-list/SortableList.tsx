'use client';

import * as React from 'react';

import { contextBuilder, useEnhancedEffect, useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { moveItem, useSortable } from '../../actions/sortable/sortable';

import type { BaseProps } from '../../core/base';
import type { SpacingValue } from '../../core/responsive';

import type { Sortable, SortableLabels, SortableMove } from '../../actions/sortable/sortable';


/* --------
 * Types Definition
 * -------- */

export type SortableListLabels = SortableLabels;

export type SortableListMove = SortableMove;

export interface StrictSortableListProps extends BaseProps {
  /**
   * Told once, on the drop, with the move: the key, its position before and after. The list keeps no
   * order of its own: apply the move to the items (`moveItem`) and the list follows
   */
  onReorder?: (move: SortableListMove) => void;

  /** The items stay where they are and nothing can be picked up: while an order is being saved. Defaults to `false` */
  disabled?: boolean;

  /** A hairline between the items, as on a list of records in a card. Defaults to `false` */
  divided?: boolean;

  /** The room between the items. Defaults to `0` */
  gap?: SpacingValue;

  labels: SortableListLabels;

  /** The items: `SortableList.Item`, as direct children */
  children: React.ReactNode;

  className?: string;
}

export type SortableListProps = StrictSortableListProps & Omit<
  React.ComponentProps<'ul'>,
  keyof StrictSortableListProps | 'color'
>;

export interface StrictSortableListItemProps extends BaseProps {
  /** The key of the item, the one the move reports */
  id: string;

  children: React.ReactNode;

  className?: string;
}

export type SortableListItemProps = StrictSortableListItemProps & Omit<
  React.ComponentProps<'li'>,
  keyof StrictSortableListItemProps | 'color'
>;

export interface StrictSortableListHandleProps {
  /**
   * The element the item is dragged by: any component that spreads its props onto its element, an
   * `IconButton` with a grip. With a handle, the item is dragged from it alone
   */
  children: React.ReactElement;
}

export type SortableListHandleProps = StrictSortableListHandleProps;

interface ItemState {
  readonly id: string;
  readonly setHandled: (handled: boolean) => void;
}

/** What the handle adds to the element it wraps */
interface HandleChildProps {
  readonly className?: string;
  readonly onPointerDown?: (event: React.PointerEvent<HTMLElement>) => void;
  readonly onKeyDown?: (event: React.KeyboardEvent<HTMLElement>) => void;
  readonly onBlur?: (event: React.FocusEvent<HTMLElement>) => void;
  readonly 'aria-describedby'?: string;
}


/* --------
 * Context Definition
 * -------- */

interface ListState extends Sortable {
  readonly disabled: boolean;
}

/** An item outside a list, or a handle outside an item, is a mistake: the hooks throw with the name of the provider */
const [ SortableListContext, useSortableListContext ] = contextBuilder<ListState>('SortableList');

const [ SortableItemContext, useSortableItemContext ] = contextBuilder<ItemState>('SortableList.Item');


/* --------
 * Parts
 * -------- */

/**
 * One item of the list, an `<li>` around what the caller draws in it, an `Item` most often. Dragged
 * from anywhere but its controls (a button, a link, a field, a menu keep their press), or from its
 * `SortableList.Handle` alone when it has one.
 */
function SortableListItem(props: SortableListItemProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    'aria-describedby': describedBy,
    children,
    className,
    id,
    onBlur,
    onKeyDown,
    onPointerDown,
    ref,
    tabIndex,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const list = useSortableListContext();
  const [ handled, setHandled ] = React.useState(false);

  const { register } = list;
  const ownRef = (element: HTMLLIElement | null): void => register(id, element);
  const handleRef = useForkRef<HTMLLIElement>(ownRef, ref);


  // ----
  // Derived State
  // ----
  const active = list.activeKey === id;
  const grip = !handled && !list.disabled;
  const item: ItemState = { id, setHandled };


  // ----
  // Component Render
  // ----
  return (
    <SortableItemContext.Provider value={item}>
      <Stack
        {...rest}
        as={'li'}
        ref={handleRef}
        gap={0}
        data-slot={'sortable-list-item'}
        data-dragging={active || undefined}
        data-handle={handled || undefined}
        tabIndex={grip ? 0 : tabIndex}
        aria-describedby={grip ? cn(describedBy, list.instructionsId) : describedBy}
        onPointerDown={(event: React.PointerEvent<HTMLLIElement>) => {
          onPointerDown?.(event);

          if (grip) {
            list.pointerDown(id, event, 'item');
          }
        }}
        onKeyDown={(event: React.KeyboardEvent<HTMLLIElement>) => {
          onKeyDown?.(event);

          if (grip) {
            list.keyDown(id, event);
          }
        }}
        onBlur={(event: React.FocusEvent<HTMLLIElement>) => {
          onBlur?.(event);

          if (grip) {
            list.blur(id);
          }
        }}
        onDragStart={(event: React.DragEvent<HTMLElement>) => event.preventDefault()}
        /*
         * The corner is the dragged row's alone, lifted as a card: in a `divided` list the line between two rows is
         * the bottom border of the upper one, and a corner at rest bent it up at both ends
         */
        className={cn(
          'relative min-w-0 outline-none',
          'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring',
          grip && 'cursor-grab',
          'data-dragging:z-10 data-dragging:rounded-md data-dragging:bg-card data-dragging:shadow-lg',
          baseClasses,
          className
        )}
      >
        {children}
      </Stack>
    </SortableItemContext.Provider>
  );

}

SortableListItem.displayName = 'SortableList.Item';


/**
 * The element an item is dragged by, when the row is not dragged whole: any component, which receives
 * the press, the keys and the description of the instructions. It keeps its own look and name; the
 * page cannot scroll from it under a finger, so the drag starts at once.
 */
function SortableListHandle(props: SortableListHandleProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { children } = props;


  // ----
  // Internal Hooks
  // ----
  const list = useSortableListContext();
  const item = useSortableItemContext();

  const { id, setHandled } = item;


  // ----
  // Lifecycle Events
  // ----
  /* With a handle the item is dragged from it alone */
  useEnhancedEffect(() => {
    setHandled(true);

    return () => setHandled(false);
  }, [ setHandled ]);


  // ----
  // Component Render
  // ----
  const child = children as React.ReactElement<HandleChildProps>;
  const own = child.props;

  if (list.disabled) {
    return child;
  }

  return React.cloneElement(child, {
    'aria-describedby': cn(own['aria-describedby'], list.instructionsId),
    className         : cn('touch-none cursor-grab', own.className),
    onPointerDown     : (event: React.PointerEvent<HTMLElement>) => {
      own.onPointerDown?.(event);
      list.pointerDown(id, event, 'handle');
    },
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      own.onKeyDown?.(event);
      list.keyDown(id, event);
    },
    onBlur: (event: React.FocusEvent<HTMLElement>) => {
      own.onBlur?.(event);
      list.blur(id);
    }
  } as HandleChildProps & Record<string, unknown>);

}

SortableListHandle.displayName = 'SortableList.Handle';


/* --------
 * Helpers
 * -------- */

function isItem(child: React.ReactNode): child is React.ReactElement<SortableListItemProps> {
  return React.isValidElement<SortableListItemProps>(child) && child.type === SortableListItem;
}


/* --------
 * Component Definition
 * -------- */

function SortableListBase(props: SortableListProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    disabled = false,
    divided = false,
    gap = 0,
    labels,
    onReorder,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Memoized Data
  // ----
  /* The items are read from the children while rendering, so the first render already has every key */
  const items = React.Children.toArray(children).filter(isItem);
  const keys = items.map((item) => item.props.id);
  const byKey = new Map(items.map((item) => [ item.props.id, item ]));


  // ----
  // Internal Hooks
  // ----
  const sortable = useSortable({ keys, onReorder, disabled, labels });
  const state: ListState = { ...sortable, disabled };


  // ----
  // Component Render
  // ----
  return (
    <SortableListContext.Provider value={state}>
      <Stack
        {...rest}
        as={'ul'}
        gap={gap}
        divided={divided}
        data-slot={'sortable-list'}
        data-divided={divided || undefined}
        data-dragging={sortable.activeKey !== null || undefined}
        data-disabled={disabled || undefined}
        className={cn('data-dragging:select-none', baseClasses, className)}
      >
        {sortable.order.map((key) => byKey.get(key))}
      </Stack>

      <span id={sortable.instructionsId} data-slot={'sortable-list-instructions'} hidden>{labels.instructions}</span>
      <span data-slot={'sortable-list-status'} role={'status'} className={'sr-only'}>{sortable.announcement}</span>
    </SortableListContext.Provider>
  );

}

SortableListBase.displayName = 'SortableList';


/**
 * A list the user puts in order: the states of an entity, the custom fields of a form, any record with
 * a sort order of its own. Dragged with a mouse or a finger, moved from the keyboard, announced.
 *
 * ```tsx
 * <SortableList onReorder={({ from, to }) => reorder(from, to)} divided labels={sortLabels}>
 *   {states.map((state) => (
 *     <SortableList.Item key={state.id} id={state.id}>
 *       <Item inset>…</Item>
 *     </SortableList.Item>
 *   ))}
 * </SortableList>
 * ```
 *
 * The list keeps no order of its own. While an item is dragged the others make room for it, and on the
 * drop `onReorder` is told once with `{ key, from, to }`, the shape of an API that moves a record at a
 * time; apply it to the items, `setStates((current) => moveItem(current, from, to))`, and the list
 * follows. Esc, or a pointer the browser takes back, gives the move up.
 *
 * An item is dragged from anywhere but its controls: a button, a link, a field, a menu keep their
 * press, and a press that does not move stays a click. Under a finger the item is picked up after a
 * hold, so a swipe still scrolls the page. With a `SortableList.Handle` inside it, an item is dragged
 * from the handle alone, at once under a finger too.
 *
 * From the keyboard the item, or its handle, is a stop of Tab: Space or Enter picks it up, the arrows,
 * Home and End move it, Space or Enter drops it, Esc puts it back. Every step is announced through
 * `labels`, and `labels.instructions` describes the item. A press or a key inside a dialog opened from a
 * row never reaches the row behind it.
 *
 * Slots: `sortable-list` (the `<ul>`, with `data-divided`, `data-dragging`, `data-disabled`), `sortable-list-item` (the
 * `<li>`, with `data-dragging` on the one moved and `data-handle` when it has a handle),
 * `sortable-list-instructions`, `sortable-list-status`. The element of a handle keeps its own slot.
 */
export const SortableList = Object.assign(SortableListBase, {
  Item  : SortableListItem,
  Handle: SortableListHandle
});

export { moveItem };
