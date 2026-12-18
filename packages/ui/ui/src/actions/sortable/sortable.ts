'use client';

import * as React from 'react';

import { useEnhancedEffect, useSyncedRef } from '@proedis/react';


/*
 * The engine of a list the user reorders: by dragging, with a mouse, a pen or a finger, and from the
 * keyboard. Private to the package: `data/sortable-list` and `data/tile-grid` read it. It knows no layout,
 * so any list the user reorders could read it too, the tags of `forms/tags-input` one day, if they ask.
 *
 * It knows nothing of the layout. The order is a list of keys, and while an item is dragged the list is
 * drawn in a draft order: hovering another item moves the dragged one to its place, and the browser lays
 * the items out again, in a column, a grid or a row that wraps. The items that move are animated from
 * where they were (a functional animation, off under reduced motion); the dragged one follows the pointer
 * through an inline transform, a measure no class can hold. The draft is committed on the drop, one move
 * `{ key, from, to }`, and dropped with Esc or a cancelled pointer.
 *
 * ⚠️ An event is taken only when its target is inside the item in the DOM. React bubbles the events of a
 * portal through the tree of the components, so a key or a press in a dialog opened from a row reached
 * the row and picked it up behind the dialog (the bug of Orbit.Web): the DOM says where the event was.
 */


/* --------
 * Types Definition
 * -------- */

/** One move, as an API that reorders a record at a time takes it */
export interface SortableMove {
  /** The key of the item moved */
  readonly key: string;

  /** Its position before, from 0 */
  readonly from: number;

  /** Its position after, from 0 */
  readonly to: number;
}

export interface SortableLabels {
  /** How to move an item from the keyboard, the description of every item or handle */
  readonly instructions: string;

  /** An item picked up: "Picked up, position 2 of 8" */
  readonly grabbed: (position: number, count: number) => string;

  /** An item moved from the keyboard: "Position 3 of 8" */
  readonly moved: (position: number, count: number) => string;

  /** An item dropped: "Dropped at position 3 of 8" */
  readonly dropped: (position: number, count: number) => string;

  /** A move given up: "Move cancelled, back to position 2 of 8" */
  readonly cancelled: (position: number, count: number) => string;
}

export type SortableGrip = 'item' | 'handle';

/** How the arrows move an item: one place along a list, or to the item above and below in a grid */
export type SortableLayout = 'list' | 'grid';

export interface SortableOptions {
  /** The keys of the items, in their order */
  readonly keys: readonly string[];

  readonly onReorder?: (move: SortableMove) => void;

  readonly disabled: boolean;

  readonly labels: SortableLabels;

  /** Defaults to `list` */
  readonly layout?: SortableLayout;
}

export interface Sortable {
  /** The keys in the order to draw: the draft while an item is moved, `keys` otherwise */
  readonly order: readonly string[];

  /** The key of the item being moved */
  readonly activeKey: string | null;

  /** How it is being moved */
  readonly mode: 'pointer' | 'keyboard' | null;

  /** The text of the status region */
  readonly announcement: string;

  /** The id of the instructions, for `aria-describedby` */
  readonly instructionsId: string;

  /** The ref of an item */
  readonly register: (key: string, element: HTMLElement | null) => void;

  /** A press on an item, or on its handle */
  readonly pointerDown: (key: string, event: React.PointerEvent<HTMLElement>, grip: SortableGrip) => void;

  /** A key on an item, or on its handle */
  readonly keyDown: (key: string, event: React.KeyboardEvent<HTMLElement>) => void;

  /** The focus leaving an item, or its handle */
  readonly blur: (key: string) => void;

  /**
   * Called just before the items change place for another reason (an item resized, removed, added), in
   * the same event: once the change is drawn, the items glide from where they were
   */
  readonly animateLayout: (except?: string) => void;

  /** Says something in the status region: a change the engine does not make itself (a size) */
  readonly announce: (message: string) => void;

  /** The element of an item, to move the focus to it */
  readonly element: (key: string) => HTMLElement | undefined;
}

interface PointerSession {
  readonly key: string;
  readonly pointerId: number;
  readonly touch: boolean;
  readonly grip: SortableGrip;
  readonly startX: number;
  readonly startY: number;
  x: number;
  y: number;
  active: boolean;
  grabX: number;
  grabY: number;
  shiftX: number;
  shiftY: number;
  blockedKey: string | null;
  timer: number;
  frame: number;
}


/* --------
 * Constants Definition
 * -------- */

/** What a press on a whole item leaves to the element pressed: a control inside the row keeps its press */
const INTERACTIVE = [
  'button',
  'a[href]',
  'input',
  'textarea',
  'select',
  'label',
  '[contenteditable=""]',
  '[contenteditable="true"]',
  '[role="button"]',
  '[role="menuitem"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="slider"]',
  '[data-sortable-ignore]'
].join(', ');

/** The pointer travels this far before a press becomes a drag: a click stays a click */
const DRAG_DISTANCE = 4;

/** A finger on a whole item holds this long before it picks it up; moving first scrolls the page */
const TOUCH_DELAY_MS = 250;

const TOUCH_TOLERANCE = 8;

/** The band at the edges of the scrolling container where a drag scrolls it, and the fastest step */
const SCROLL_EDGE = 48;

const SCROLL_STEP = 16;

const MOVE_MS = 150;


/* --------
 * Helpers
 * -------- */

/**
 * Moves one entry of a list to another position, the way a reorder is applied:
 * `setStates((current) => moveItem(current, move.from, move.to))`.
 */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [ ...items ];
  const [ moved ] = next.splice(from, 1);

  if (moved !== undefined) {
    next.splice(Math.max(0, Math.min(to, next.length)), 0, moved);
  }

  return next;
}

/** Read at the moment of the move: `usePrefersReducedMotion` answers `true` on the server, a hook for rendering */
function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** The element that scrolls around a node: the nearest with an overflow that scrolls, or the page */
function scrollParent(node: HTMLElement | null): HTMLElement {
  for (let current = node?.parentElement ?? null; current; current = current.parentElement) {
    const { overflowY, overflowX } = window.getComputedStyle(current);

    if (/auto|scroll/.test(`${overflowY}${overflowX}`) && (current.scrollHeight > current.clientHeight || current.scrollWidth > current.clientWidth)) {
      return current;
    }
  }

  return (document.scrollingElement ?? document.documentElement) as HTMLElement;
}

/** How fast to scroll towards an edge the pointer is near, in pixels per frame */
function edgeSpeed(position: number, start: number, end: number): number {
  if (position < start + SCROLL_EDGE) {
    return -Math.ceil(SCROLL_STEP * (1 - Math.max(0, position - start) / SCROLL_EDGE));
  }

  if (position > end - SCROLL_EDGE) {
    return Math.ceil(SCROLL_STEP * (1 - Math.max(0, end - position) / SCROLL_EDGE));
  }

  return 0;
}

/**
 * The item above or below another in a grid, as the eye finds it: the nearest row on that side, and in
 * it the item whose middle is closest to the middle of the one moved. `null` at the edge
 */
function verticalNeighbour(
  keys: readonly string[],
  elements: ReadonlyMap<string, HTMLElement>,
  key: string,
  direction: -1 | 1
): string | null {
  const from = elements.get(key)?.getBoundingClientRect();

  if (!from) {
    return null;
  }

  const middle = from.left + from.width / 2;
  let best: { key: string; row: number; across: number } | null = null;

  for (const other of keys) {
    const rect = other === key ? null : elements.get(other)?.getBoundingClientRect();

    if (!rect) {
      continue;
    }

    /* Wholly on that side: a tall item beside the moved one is not above it */
    const row = direction < 0 ? from.top - rect.bottom : rect.top - from.bottom;

    if (row < -1) {
      continue;
    }

    const across = Math.abs(rect.left + rect.width / 2 - middle);

    if (!best || row < best.row - 1 || (Math.abs(row - best.row) <= 1 && across < best.across)) {
      best = { key: other, row, across };
    }
  }

  return best?.key ?? null;
}

/** A click right after a drop is the end of the drag, not a press on what was under the pointer */
function swallowNextClick(): void {
  const stop = (event: MouseEvent): void => {
    event.stopPropagation();
    event.preventDefault();
  };

  window.addEventListener('click', stop, { capture: true, once: true });
  window.setTimeout(() => window.removeEventListener('click', stop, { capture: true }), 0);
}

function preventScroll(event: TouchEvent): void {
  event.preventDefault();
}

/** A press on a row that may become a drag selects no text: dragging past a title would select it */
function preventSelection(event: Event): void {
  event.preventDefault();
}


/* --------
 * Hook
 * -------- */

export function useSortable(options: SortableOptions): Sortable {

  // ----
  // Internal State
  // ----
  const [ draft, setDraft ] = React.useState<readonly string[] | null>(null);
  const [ activeKey, setActiveKey ] = React.useState<string | null>(null);
  const [ mode, setMode ] = React.useState<'pointer' | 'keyboard' | null>(null);
  const [ announcement, setAnnouncement ] = React.useState({ message: '', count: 0 });
  const [ layoutTick, setLayoutTick ] = React.useState(0);

  const instructionsId = React.useId();


  // ----
  // Internal Refs
  // ----
  /** What the handlers attached to the window read: the props of the last render */
  const latestRef = useSyncedRef(options);
  const elementsRef = React.useRef(new Map<string, HTMLElement>());
  const draftRef = React.useRef<string[] | null>(null);
  const sessionRef = React.useRef<PointerSession | null>(null);
  const flipRef = React.useRef<Map<string, DOMRect> | null>(null);
  const focusRef = React.useRef<HTMLElement | null>(null);
  const movingRef = React.useRef(false);
  const detachRef = React.useRef<(() => void) | null>(null);


  // ----
  // Handlers
  // ----
  const announce = (message: string): void => {
    setAnnouncement((current) => ({ message, count: current.count + 1 }));
  };

  const register = (key: string, element: HTMLElement | null): void => {
    if (element) {
      elementsRef.current.set(key, element);
    }
    else {
      elementsRef.current.delete(key);
    }
  };

  /** Where every item but the one moved stands now, for the animation from there to the next place */
  const snapshot = (except: string | null): void => {
    const rects = new Map<string, DOMRect>();

    for (const [ key, element ] of elementsRef.current) {
      if (key !== except) {
        rects.set(key, element.getBoundingClientRect());
      }
    }

    flipRef.current = rects;
  };

  /** Moves the item in the draft, to an index of the draft */
  const moveTo = (key: string, index: number): void => {
    const { current } = draftRef;

    if (!current) {
      return;
    }

    const from = current.indexOf(key);
    const to = Math.max(0, Math.min(index, current.length - 1));

    if (from === -1 || from === to) {
      return;
    }

    snapshot(key);
    movingRef.current = true;
    draftRef.current = moveItem(current, from, to);
    setDraft(draftRef.current);
  };

  /** The dragged item under the pointer, keeping the point of it the pointer took */
  const follow = (): void => {
    const session = sessionRef.current;
    const element = session ? elementsRef.current.get(session.key) : undefined;

    if (!session?.active || !element) {
      return;
    }

    const rect = element.getBoundingClientRect();
    const left = rect.left - session.shiftX;
    const top = rect.top - session.shiftY;

    session.shiftX = session.x - session.grabX - left;
    session.shiftY = session.y - session.grabY - top;
    element.style.transform = `translate(${session.shiftX}px, ${session.shiftY}px)`;

    /* The way back to its place, for a part that marks where it will land (the slot of a tile) */
    element.style.setProperty('--sortable-back-x', `${-session.shiftX}px`);
    element.style.setProperty('--sortable-back-y', `${-session.shiftY}px`);
  };

  /** The item under the pointer takes the dragged one to its place, once until the pointer leaves it */
  const hitTest = (): void => {
    const session = sessionRef.current;
    const { current } = draftRef;

    if (!session?.active || !current) {
      return;
    }

    let over: string | null = null;

    for (const key of current) {
      const element = elementsRef.current.get(key);
      const rect = key === session.key ? null : element?.getBoundingClientRect();

      if (rect && session.x >= rect.left && session.x <= rect.right && session.y >= rect.top && session.y <= rect.bottom) {
        over = key;
        break;
      }
    }

    if (over === null || over !== session.blockedKey) {
      session.blockedKey = null;
    }

    if (over !== null && over !== session.blockedKey) {
      session.blockedKey = over;
      moveTo(session.key, current.indexOf(over));
    }
  };

  /** Near an edge of the scrolling container the drag scrolls it, frame after frame */
  const scrollFrame = (): void => {
    const session = sessionRef.current;
    const element = session ? elementsRef.current.get(session.key) : undefined;

    if (!session?.active || !element) {
      return;
    }

    const parent = scrollParent(element);
    const page = parent === document.scrollingElement || parent === document.documentElement;
    const box = page ? { top: 0, bottom: window.innerHeight, left: 0, right: window.innerWidth } : parent.getBoundingClientRect();
    const dy = edgeSpeed(session.y, box.top, box.bottom);
    const dx = edgeSpeed(session.x, box.left, box.right);

    if (dx !== 0 || dy !== 0) {
      parent.scrollBy(dx, dy);
      follow();
      hitTest();
    }

    session.frame = window.requestAnimationFrame(scrollFrame);
  };

  /** Ends a move: the draft is committed or given up, and the dragged item settles in its place */
  const finish = (commit: boolean): void => {
    const session = sessionRef.current;
    const key = session?.key ?? null;
    const { current } = draftRef;
    const { keys, labels, onReorder } = latestRef.current;

    detachRef.current?.();
    detachRef.current = null;

    if (session) {
      window.clearTimeout(session.timer);
      window.cancelAnimationFrame(session.frame);
    }

    const element = key ? elementsRef.current.get(key) : undefined;

    if (element && session?.active) {
      element.style.transform = '';
      element.style.removeProperty('--sortable-back-x');
      element.style.removeProperty('--sortable-back-y');

      if (!reducedMotion() && (session.shiftX !== 0 || session.shiftY !== 0)) {
        element.animate(
          [ { transform: `translate(${session.shiftX}px, ${session.shiftY}px)` }, { transform: 'translate(0, 0)' } ],
          { duration: MOVE_MS, easing: 'ease-out' }
        );
      }
    }

    sessionRef.current = null;

    if (key && current) {
      const from = keys.indexOf(key);
      const to = current.indexOf(key);

      if (!commit && from !== to) {
        snapshot(key);
      }

      if (commit && from !== -1 && from !== to) {
        onReorder?.({ key, from, to });
      }

      announce(commit ? labels.dropped(to + 1, keys.length) : labels.cancelled(from + 1, keys.length));
    }

    draftRef.current = null;
    setDraft(null);
    setActiveKey(null);
    setMode(null);
  };

  /** The press became a drag: the item is picked up where the pointer took it */
  const activate = (): void => {
    const session = sessionRef.current;
    const element = session ? elementsRef.current.get(session.key) : undefined;
    const { keys, labels } = latestRef.current;

    if (!session || !element) {
      return;
    }

    const rect = element.getBoundingClientRect();

    focusRef.current = null;
    window.getSelection()?.removeAllRanges();
    session.active = true;
    session.grabX = session.startX - rect.left;
    session.grabY = session.startY - rect.top;
    draftRef.current = [ ...keys ];
    setDraft(draftRef.current);
    setActiveKey(session.key);
    setMode('pointer');
    announce(labels.grabbed(keys.indexOf(session.key) + 1, keys.length));

    window.addEventListener('touchmove', preventScroll, { passive: false });
    session.frame = window.requestAnimationFrame(scrollFrame);
    follow();
  };

  const pointerDown = (key: string, event: React.PointerEvent<HTMLElement>, grip: SortableGrip): void => {
    const element = event.currentTarget;
    const { target } = event;
    const { disabled } = latestRef.current;

    /* Only a press inside the item in the DOM: one in a portal opened from the row bubbles here through React */
    if (
      disabled
      || sessionRef.current
      || !event.isPrimary
      || (event.pointerType === 'mouse' && event.button !== 0)
      || !(target instanceof Element)
      || !element.contains(target)
      || element.closest('[inert]')
    ) {
      return;
    }

    /* On a whole item, a control inside it keeps its press */
    if (grip === 'item') {
      const control = target.closest(INTERACTIVE);

      if (control && control !== element && element.contains(control)) {
        return;
      }
    }

    const touch = event.pointerType === 'touch';

    const session: PointerSession = {
      key,
      pointerId: event.pointerId,
      touch,
      grip,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      active: false,
      grabX: 0,
      grabY: 0,
      shiftX: 0,
      shiftY: 0,
      blockedKey: null,
      timer: 0,
      frame: 0
    };

    sessionRef.current = session;

    const handleMove = (moveEvent: PointerEvent): void => {
      if (moveEvent.pointerId !== session.pointerId) {
        return;
      }

      session.x = moveEvent.clientX;
      session.y = moveEvent.clientY;

      const distance = Math.hypot(session.x - session.startX, session.y - session.startY);

      if (!session.active) {
        if (touch && grip === 'item') {
          /* A finger that moves before the hold is scrolling the page */
          if (distance > TOUCH_TOLERANCE) {
            finish(false);
          }

          return;
        }

        if (distance <= DRAG_DISTANCE) {
          return;
        }

        /* The press that becomes a drag is already a move: a quick drag ends on its target */
        activate();
      }

      moveEvent.preventDefault();
      follow();
      hitTest();
    };

    const handleUp = (upEvent: PointerEvent): void => {
      if (upEvent.pointerId !== session.pointerId) {
        return;
      }

      if (session.active) {
        swallowNextClick();
        finish(true);
        return;
      }

      finish(false);
    };

    const handleCancel = (cancelEvent: PointerEvent): void => {
      if (cancelEvent.pointerId === session.pointerId) {
        finish(false);
      }
    };

    const handleKey = (keyEvent: KeyboardEvent): void => {
      if (keyEvent.key === 'Escape' && session.active) {
        keyEvent.preventDefault();
        keyEvent.stopPropagation();
        finish(false);
      }
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleCancel);
    window.addEventListener('keydown', handleKey, { capture: true });
    document.addEventListener('selectstart', preventSelection);

    detachRef.current = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
      window.removeEventListener('keydown', handleKey, { capture: true });
      window.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('selectstart', preventSelection);
    };

    /* A finger on a whole item picks it up after a hold, so a swipe still scrolls the page */
    if (touch && grip === 'item') {
      session.timer = window.setTimeout(activate, TOUCH_DELAY_MS);
    }
  };

  /** The keyboard has no session: the key in focus is the one moved */
  const finishKeyboard = (key: string, commit: boolean): void => {
    const { current } = draftRef;
    const { keys, labels, onReorder } = latestRef.current;

    if (current) {
      const from = keys.indexOf(key);
      const to = current.indexOf(key);

      if (!commit && from !== to) {
        snapshot(key);
        movingRef.current = true;
      }

      if (commit && from !== -1 && from !== to) {
        onReorder?.({ key, from, to });
      }

      announce(commit ? labels.dropped(to + 1, keys.length) : labels.cancelled(from + 1, keys.length));
    }

    draftRef.current = null;
    setDraft(null);
    setActiveKey(null);
    setMode(null);
  };

  const keyDown = (key: string, event: React.KeyboardEvent<HTMLElement>): void => {
    const element = event.currentTarget;
    const { disabled, keys, labels } = latestRef.current;

    /* The grip itself, not a control inside the row, nor a key in a portal bubbling through React */
    if (disabled || event.target !== element || event.altKey || event.ctrlKey || event.metaKey || element.closest('[inert]')) {
      return;
    }

    const grabbed = mode === 'keyboard' && activeKey === key;

    if (!grabbed) {
      if ((event.key === ' ' || event.key === 'Enter') && !sessionRef.current) {
        event.preventDefault();
        focusRef.current = element;
        draftRef.current = [ ...keys ];
        setDraft(draftRef.current);
        setActiveKey(key);
        setMode('keyboard');
        announce(labels.grabbed(keys.indexOf(key) + 1, keys.length));
      }

      return;
    }

    const current = draftRef.current ?? [ ...keys ];
    const index = current.indexOf(key);
    const grid = latestRef.current.layout === 'grid';
    const above = grid && event.key === 'ArrowUp' ? verticalNeighbour(current, elementsRef.current, key, -1) : null;
    const below = grid && event.key === 'ArrowDown' ? verticalNeighbour(current, elementsRef.current, key, 1) : null;
    const steps: Record<string, number> = {
      ArrowUp   : grid ? (above === null ? -1 : current.indexOf(above)) : index - 1,
      ArrowLeft : index - 1,
      ArrowDown : grid ? (below === null ? -1 : current.indexOf(below)) : index + 1,
      ArrowRight: index + 1,
      Home      : 0,
      End       : current.length - 1
    };

    const target = steps[event.key];

    if (target !== undefined) {
      event.preventDefault();

      if (target >= 0 && target < current.length && target !== index) {
        moveTo(key, target);
        announce(labels.moved(target + 1, current.length));
      }

      return;
    }

    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      sessionRef.current = null;
      focusRef.current = element;
      finishKeyboard(key, true);
      return;
    }

    if (event.key === 'Escape') {
      /* The container (a dialog) does not close: Esc gives up the move */
      event.preventDefault();
      event.stopPropagation();
      finishKeyboard(key, false);
    }
  };

  const animateLayout = (except?: string): void => {
    snapshot(except ?? null);
    setLayoutTick((tick) => tick + 1);
  };

  /* Leaving the item while it is held gives the move up; the blur of an item moved in the DOM does not */
  const blur = (key: string): void => {
    if (mode === 'keyboard' && activeKey === key && !movingRef.current) {
      finishKeyboard(key, false);
    }
  };


  // ----
  // Lifecycle Events
  // ----
  /* After the items moved: the others glide from where they were, the dragged one stays under the pointer */
  useEnhancedEffect(() => {
    const rects = flipRef.current;

    flipRef.current = null;

    if (rects && !reducedMotion()) {
      for (const [ key, before ] of rects) {
        const element = elementsRef.current.get(key);
        const after = element?.getBoundingClientRect();
        const dx = after ? before.left - after.left : 0;
        const dy = after ? before.top - after.top : 0;

        if (element && (dx !== 0 || dy !== 0)) {
          element.animate(
            [ { transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' } ],
            { duration: MOVE_MS, easing: 'ease-out' }
          );
        }
      }
    }

    follow();

    /* The item moved in the DOM keeps the focus of the keyboard */
    const focus = focusRef.current;

    if (movingRef.current && focus && document.activeElement !== focus && focus.isConnected) {
      focus.focus({ preventScroll: false });
    }

    movingRef.current = false;
  }, [ draft, layoutTick ]);

  /* A list that goes away in the middle of a drag leaves no listener behind */
  React.useEffect(() => () => {
    detachRef.current?.();

    const session = sessionRef.current;

    if (session) {
      window.clearTimeout(session.timer);
      window.cancelAnimationFrame(session.frame);
    }
  }, []);


  // ----
  // Return
  // ----
  return {
    order       : draft ?? options.keys,
    activeKey,
    mode,
    announcement: announcement.message === '' ? '' : `${announcement.message}${announcement.count % 2 === 0 ? ' ' : ''}`,
    instructionsId,
    register,
    pointerDown,
    keyDown,
    blur,
    animateLayout,
    announce,
    element: (key: string) => elementsRef.current.get(key)
  };

}
