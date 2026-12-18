'use client';

import * as React from 'react';

import { contextBuilder, useEnhancedEffect, useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';
import { responsiveClasses } from '../../core/responsive';

import { Cluster } from '../../layout/Cluster';
import { Stack } from '../../layout/Stack';

import { ClearGlyph, CornerGlyph, ResizeGlyph } from '../../internal/glyphs';

import { IconButton } from '../../actions/button/IconButton';
import { Menu } from '../../actions/menu/Menu';
import { moveItem, useSortable } from '../../actions/sortable/sortable';

import type { BaseProps } from '../../core/base';
import type { Responsive, SpacingValue } from '../../core/responsive';

import type { Sortable, SortableLabels, SortableMove } from '../../actions/sortable/sortable';


/* --------
 * Types Definition
 * -------- */

/** The columns of a grid of tiles: two at least, so a tile two columns wide always has its two */
export type TileGridColumns = 2 | 3 | 4 | 5 | 6;

/** How many columns a size spans: a count, or the whole row. Wider than the grid, it takes the whole row */
export type TileGridSpan = 1 | 2 | 3 | 4 | 5 | 6 | 'full';

/** How many rows a size spans */
export type TileGridRows = 1 | 2 | 3 | 4;

/** One size of the catalogue of a grid */
export interface TileGridSize {
  /** The name of the size, in the menu of a tile and in the announcement: "Wide" */
  readonly label: string;

  readonly columns: TileGridSpan;

  readonly rows: TileGridRows;
}

/** The sizes a grid offers, by name: `{ small: { label: 'Small', columns: 1, rows: 1 }, banner: … }` */
export type TileGridSizes = Readonly<Record<string, TileGridSize>>;

export type TileGridMove = SortableMove;

/** A tile given another size, by its name in the catalogue */
export interface TileGridResize {
  readonly key: string;
  readonly size: string;
}

export interface TileGridLabels extends SortableLabels {
  /** The menu of the sizes of a tile, given its `label`: "Size of Open reports" */
  readonly size: (tile: string) => string;

  /** The button that removes a tile, given its `label`: "Remove Open reports" */
  readonly remove: (tile: string) => string;

  /** A tile given another size, with the label of the size: "Size: Wide" */
  readonly resized: (size: string) => string;
}

export interface StrictTileGridProps extends BaseProps {
  /** The sizes the tiles take, by name: each tile names its own and the ones it accepts */
  sizes: TileGridSizes;

  /** The tiles can be moved, resized and removed: the edit mode of a dashboard. Defaults to `false` */
  editing?: boolean;

  /** Told once, on the drop, with the move: apply it to the tiles (`moveItem`) and the grid follows */
  onReorder?: (move: TileGridMove) => void;

  /**
   * Told when a tile takes another of its sizes, from its menu or its corner. Without it no tile shows
   * the menu or the corner
   */
  onResize?: (resize: TileGridResize) => void;

  /** Told when a tile is removed, with its key. Without it no tile shows the button that removes it */
  onRemove?: (key: string) => void;

  /** The columns, per breakpoint. Defaults to `{ base: 2, md: 4 }` */
  columns?: Responsive<TileGridColumns>;

  /** The room between the tiles. Defaults to the gap of a `Stack`, `md`, moved by the theme with `--stack-gap` */
  gap?: SpacingValue;

  labels: TileGridLabels;

  /** The tiles: `TileGrid.Tile`, as direct children */
  children: React.ReactNode;

  className?: string;
}

export type TileGridProps = StrictTileGridProps & Omit<
  React.ComponentProps<'ul'>,
  keyof StrictTileGridProps | 'color'
>;

export interface StrictTileGridTileProps extends BaseProps {
  /** The key of the tile, the one the events report */
  id: string;

  /** The name of the tile: the name of the tile being moved, whose content is out of reach while editing */
  label: string;

  /** Its size, a name of the catalogue of the grid. An unknown name is one column by one row */
  size: string;

  /** The sizes the tile can take while editing, names of the catalogue. Defaults to its `size` alone: no menu, no corner */
  sizes?: readonly string[];

  /** It can be removed while editing, when the grid takes `onRemove`. Defaults to `true` */
  removable?: boolean;

  children: React.ReactNode;

  className?: string;
}

export type TileGridTileProps = StrictTileGridTileProps & Omit<
  React.ComponentProps<'li'>,
  keyof StrictTileGridTileProps | 'color'
>;

interface ResizePreview {
  readonly key: string;
  readonly size: string;
}

/** The corner of a tile pressed, with its size and the sizes it accepts */
type StartResize = (key: string, event: React.PointerEvent<HTMLElement>, size: string, offered: readonly string[]) => void;

interface GridState extends Sortable {
  readonly editing: boolean;
  readonly labels: TileGridLabels;
  readonly sizes: TileGridSizes;
  readonly preview: ResizePreview | null;
  readonly resize: ((key: string, size: string) => void) | null;
  readonly startResize: StartResize | null;
  readonly remove: ((key: string) => void) | null;
}

/** What the tile writes for its size: the spans as custom properties, read by `tile-span` */
type SpanStyle = React.CSSProperties & Record<'--tile-columns' | '--tile-rows', string>;


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_COLUMNS: Responsive<TileGridColumns> = { base: 2, md: 4 };

const ONE_CELL: TileGridSize = { label: '', columns: 1, rows: 1 };

/** How long a tile let go by its corner takes to settle into its cells */
const SETTLE_MS = 150;


/* --------
 * Helpers
 * -------- */

/** The spans of a size, as the custom properties `tile-span` reads: the whole row is the count of the grid */
function spanStyle(size: TileGridSize): SpanStyle {
  return {
    '--tile-columns': size.columns === 'full' ? 'var(--tile-grid-columns)' : String(size.columns),
    '--tile-rows'   : String(size.rows)
  };
}

/**
 * The size, among those a tile accepts, nearest to the box the pointer draws: in cells, the columns
 * counted as the grid shows them, so a size wider than the grid is the whole row
 */
function nearestSize(
  sizes: TileGridSizes,
  offered: readonly string[],
  columns: number,
  wantColumns: number,
  wantRows: number
): string | null {
  let best: { name: string; distance: number } | null = null;

  for (const name of offered) {
    const size = sizes[name];

    if (size) {
      const span = size.columns === 'full' ? columns : Math.min(size.columns, columns);
      const distance = (span - wantColumns) ** 2 + (size.rows - wantRows) ** 2;

      if (!best || distance < best.distance) {
        best = { name, distance };
      }
    }
  }

  return best?.name ?? null;
}


/* --------
 * Context Definition
 * -------- */

/** A tile outside a grid is a mistake: the hook throws with the name of the provider */
const [ TileGridContext, useTileGridContext ] = contextBuilder<GridState>('TileGrid');


/* --------
 * Parts
 * -------- */

/**
 * One tile, an `<li>` around what the caller draws in it, a `Surface` most often, stretched to the
 * cells of its size. While the grid is edited its content is out of reach (`inert`), the tile is
 * dragged from anywhere, a bar at its corner offers its sizes and its removal, and its other corner
 * resizes it to the size the pointer draws.
 */
function TileGridTile(props: TileGridTileProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    'aria-describedby': describedBy,
    'aria-label': ariaLabel,
    children,
    className,
    id,
    label,
    onBlur,
    onDragStart,
    onKeyDown,
    onPointerDown,
    ref,
    removable = true,
    size,
    sizes,
    style,
    tabIndex,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const grid = useTileGridContext();

  const { register } = grid;
  const ownRef = (element: HTMLLIElement | null): void => register(id, element);
  const handleRef = useForkRef<HTMLLIElement>(ownRef, ref);


  // ----
  // Derived State
  // ----
  const { editing, labels, remove, resize, startResize } = grid;
  const active = grid.activeKey === id;
  const moving = grid.activeKey !== null;
  const dropTarget = moving && !active;
  const resizing = grid.preview?.key === id;
  const shown = resizing && grid.preview ? grid.preview.size : size;
  const offered = (sizes ?? [ size ]).filter((name) => grid.sizes[name] !== undefined);

  /* While a tile moves or another is pulled the bars step aside: they would float over that tile */
  const busy = moving || (grid.preview !== null && !resizing);
  const canResize = editing && !busy && resize !== null && offered.length > 1;
  const canRemove = editing && !busy && remove !== null && removable;


  // ----
  // Component Render
  // ----
  return (
    <Stack
      {...rest}
      as={'li'}
      ref={handleRef}
      gap={0}
      style={{ ...style, ...spanStyle(grid.sizes[shown] ?? ONE_CELL) }}
      data-slot={'tile-grid-tile'}
      data-size={shown}
      data-editing={editing || undefined}
      data-dragging={active || undefined}
      data-drop-target={dropTarget || undefined}
      data-resizing={resizing || undefined}
      tabIndex={editing ? 0 : tabIndex}
      aria-label={editing ? label : ariaLabel}
      aria-describedby={editing ? cn(describedBy, grid.instructionsId) : describedBy}
      onPointerDown={(event: React.PointerEvent<HTMLLIElement>) => {
        onPointerDown?.(event);

        if (editing) {
          grid.pointerDown(id, event, 'item');
        }
      }}
      onKeyDown={(event: React.KeyboardEvent<HTMLLIElement>) => {
        onKeyDown?.(event);

        if (editing) {
          grid.keyDown(id, event);
        }
      }}
      onBlur={(event: React.FocusEvent<HTMLLIElement>) => {
        onBlur?.(event);

        if (editing) {
          grid.blur(id);
        }
      }}
      onDragStart={(event: React.DragEvent<HTMLLIElement>) => {
        onDragStart?.(event);
        event.preventDefault();
      }}
      className={cn(
        'tile-span relative min-w-0 min-h-0 rounded-surface outline-none',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring',
        'data-editing:cursor-grab data-editing:select-none',
        'data-dragging:z-10 data-dragging:shadow-lg',
        /* While a tile moves, every place it can take is dotted: the other tiles, and the slot it will land in */
        'data-drop-target:outline-2 data-drop-target:outline-dotted data-drop-target:outline-offset-4',
        'data-drop-target:outline-tile-grid-drop',
        'data-dragging:before:absolute data-dragging:before:inset-0 data-dragging:before:-z-10 data-dragging:before:rounded-surface',
        'data-dragging:before:border-2 data-dragging:before:border-dotted data-dragging:before:border-tile-grid-drop',
        'data-dragging:before:translate-x-(--sortable-back-x) data-dragging:before:translate-y-(--sortable-back-y)',
        /* A tile pulled by its corner follows the pointer, over the dotted cells it will take */
        'data-resizing:z-10 data-resizing:w-(--tile-resize-width) data-resizing:h-(--tile-resize-height) data-resizing:shadow-lg',
        'data-resizing:before:absolute data-resizing:before:start-0 data-resizing:before:top-0 data-resizing:before:-z-10',
        'data-resizing:before:w-(--tile-slot-width) data-resizing:before:h-(--tile-slot-height) data-resizing:before:rounded-surface',
        'data-resizing:before:border-2 data-resizing:before:border-dotted data-resizing:before:border-tile-grid-drop',
        baseClasses,
        className
      )}
    >
      <Stack
        gap={0}
        data-slot={'tile-grid-tile-content'}
        inert={editing || undefined}
        className={'min-h-0 flex-1 *:min-h-0 *:flex-1'}
      >
        {children}
      </Stack>

      {(canResize || canRemove) && (
        <Cluster
          gap={0.5}
          data-slot={'tile-grid-tile-toolbar'}
          className={'absolute -end-2 -top-2 z-10 rounded-full border border-border bg-card p-0.5 shadow-sm'}
        >
          {canResize && (
            <Menu
              aria-label={labels.size(label)}
              trigger={<IconButton label={labels.size(label)} icon={<ResizeGlyph />} fill={'ghost'} size={'sm'} />}
            >
              <Menu.RadioGroup value={size} onValueChange={(value) => resize?.(id, value)}>
                {offered.map((name) => (
                  <Menu.RadioItem key={name} value={name}>{grid.sizes[name]?.label}</Menu.RadioItem>
                ))}
              </Menu.RadioGroup>
            </Menu>
          )}
          {canRemove && (
            <IconButton
              label={labels.remove(label)}
              icon={<ClearGlyph />}
              fill={'ghost'}
              size={'sm'}
              onClick={() => remove?.(id)}
            />
          )}
        </Cluster>
      )}

      {/* The corner, for a pointer: the menu is the way from the keyboard and for a screen reader */}
      {canResize && (
        <Stack
          gap={0}
          align={'center'}
          justify={'center'}
          aria-hidden={'true'}
          data-slot={'tile-grid-tile-resize'}
          data-sortable-ignore={''}
          onPointerDown={(event: React.PointerEvent<HTMLDivElement>) => startResize?.(id, event, size, offered)}
          className={cn(
            'absolute -end-1 -bottom-1 z-10 size-6 rounded-full border border-border bg-card text-muted-foreground shadow-sm',
            'cursor-nwse-resize touch-none select-none rtl:cursor-nesw-resize [&_svg]:size-3.5 rtl:[&_svg]:-scale-x-100'
          )}
        >
          <CornerGlyph />
        </Stack>
      )}
    </Stack>
  );

}

TileGridTile.displayName = 'TileGrid.Tile';


/* --------
 * Helpers
 * -------- */

function isTile(child: React.ReactNode): child is React.ReactElement<TileGridTileProps> {
  return React.isValidElement<TileGridTileProps>(child) && child.type === TileGridTile;
}


/* --------
 * Component Definition
 * -------- */

function TileGridBase(props: TileGridProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    columns = DEFAULT_COLUMNS,
    editing = false,
    gap,
    labels,
    onRemove,
    onReorder,
    onResize,
    ref,
    sizes,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Memoized Data
  // ----
  /* The tiles are read from the children while rendering, so the first render already has every key */
  const tiles = React.Children.toArray(children).filter(isTile);
  const keys = tiles.map((tile) => tile.props.id);
  const byKey = new Map(tiles.map((tile) => [ tile.props.id, tile ]));


  // ----
  // Internal State
  // ----
  const [ preview, setPreview ] = React.useState<ResizePreview | null>(null);


  // ----
  // Internal Hooks
  // ----
  const sortable = useSortable({ keys, onReorder, disabled: !editing, labels, layout: 'grid' });

  const gridRef = React.useRef<HTMLUListElement | null>(null);
  const handleRef = useForkRef<HTMLUListElement>(gridRef, ref);

  /** The tile that takes the focus once the one removed is gone */
  const focusAfterRef = React.useRef<{ readonly removed: string; readonly next: string | null } | null>(null);

  /** The listeners of a resize by the corner, taken off when it ends */
  const resizeDetachRef = React.useRef<(() => void) | null>(null);

  /** The box a tile had under the pointer when its resize ended, to settle from it into its cells */
  const settleRef = React.useRef<{ readonly key: string; readonly width: number; readonly height: number } | null>(null);


  // ----
  // Handlers
  // ----
  /** A new size: the others glide to their places, the tile being pulled settles on its own */
  const commitResize = (key: string, size: string, except?: string): void => {
    sortable.animateLayout(except);
    setPreview(null);
    onResize?.({ key, size });
    sortable.announce(labels.resized(sizes[size]?.label ?? size));
  };

  const resize = onResize ? (key: string, size: string): void => commitResize(key, size) : null;

  const remove = onRemove
    ? (key: string): void => {
      const index = sortable.order.indexOf(key);

      focusAfterRef.current = { removed: key, next: sortable.order[index + 1] ?? sortable.order[index - 1] ?? null };
      sortable.animateLayout();
      onRemove(key);
    }
    : null;

  /**
   * The corner pressed: the box the pointer draws is measured in cells of the grid, and the tile shows the
   * nearest of its sizes while it moves. One `onResize` on the release, none if the size is the same
   */
  const startResize = resize
    ? (key: string, event: React.PointerEvent<HTMLElement>, current: string, offered: readonly string[]): void => {
      const list = gridRef.current;
      const tile = sortable.element(key);

      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0) || !list || !tile) {
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      resizeDetachRef.current?.();

      const style = window.getComputedStyle(list);
      const count = style.gridTemplateColumns.split(' ').length;
      const columnGap = parseFloat(style.columnGap) || 0;
      const rowGap = parseFloat(style.rowGap) || 0;
      const rowHeight = parseFloat(style.gridAutoRows) || 1;
      const columnWidth = (list.clientWidth - columnGap * (count - 1)) / count;
      const rtl = style.direction === 'rtl';
      const start = tile.getBoundingClientRect();
      const { pointerId } = event;

      /* Where the pointer took the corner, so the edge of the tile stays under it */
      const grabX = rtl ? event.clientX - start.left : start.right - event.clientX;
      const grabY = start.bottom - event.clientY;
      const maxHeight = rowHeight * 4 + rowGap * 3;
      let chosen = current;

      /** The cells a size takes here, drawn dotted under the tile while it is pulled */
      const showSlot = (name: string): void => {
        const size = sizes[name] ?? ONE_CELL;
        const span = size.columns === 'full' ? count : Math.min(size.columns, count);

        tile.style.setProperty('--tile-slot-width', `${span * columnWidth + (span - 1) * columnGap}px`);
        tile.style.setProperty('--tile-slot-height', `${size.rows * rowHeight + (size.rows - 1) * rowGap}px`);
      };

      const handleMove = (moveEvent: PointerEvent): void => {
        if (moveEvent.pointerId !== pointerId) {
          return;
        }

        moveEvent.preventDefault();

        /* The box follows the pointer from the corner of the tile where it stands now, which a new size may move */
        const box = tile.getBoundingClientRect();
        const bounds = list.getBoundingClientRect();
        const room = rtl ? box.right - bounds.left : bounds.right - box.left;
        const pulled = rtl ? box.right - moveEvent.clientX + grabX : moveEvent.clientX - box.left + grabX;
        const width = Math.max(columnWidth, Math.min(room, pulled));
        const height = Math.max(rowHeight, Math.min(maxHeight, moveEvent.clientY - box.top + grabY));

        tile.style.setProperty('--tile-resize-width', `${width}px`);
        tile.style.setProperty('--tile-resize-height', `${height}px`);

        const next = nearestSize(
          sizes,
          offered,
          count,
          (width + columnGap) / (columnWidth + columnGap),
          (height + rowGap) / (rowHeight + rowGap)
        );

        if (next !== null && next !== chosen) {
          chosen = next;
          showSlot(next);
          sortable.animateLayout(key);
          setPreview({ key, size: next });
        }
      };

      const end = (commit: boolean): void => {
        const box = tile.getBoundingClientRect();

        resizeDetachRef.current?.();
        resizeDetachRef.current = null;
        settleRef.current = { key, width: box.width, height: box.height };

        for (const name of [ '--tile-resize-width', '--tile-resize-height', '--tile-slot-width', '--tile-slot-height' ]) {
          tile.style.removeProperty(name);
        }

        if (commit && chosen !== current) {
          commitResize(key, chosen, key);
          return;
        }

        if (chosen !== current) {
          sortable.animateLayout(key);
        }

        setPreview(null);
      };

      const handleUp = (upEvent: PointerEvent): void => {
        if (upEvent.pointerId === pointerId) {
          end(true);
        }
      };

      const handleCancel = (cancelEvent: PointerEvent): void => {
        if (cancelEvent.pointerId === pointerId) {
          end(false);
        }
      };

      const handleKey = (keyEvent: KeyboardEvent): void => {
        if (keyEvent.key === 'Escape') {
          keyEvent.preventDefault();
          keyEvent.stopPropagation();
          end(false);
        }
      };

      /* The tile takes the box of its own size at once, and its cells are drawn under it */
      tile.style.setProperty('--tile-resize-width', `${start.width}px`);
      tile.style.setProperty('--tile-resize-height', `${start.height}px`);
      showSlot(current);
      setPreview({ key, size: current });

      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
      window.addEventListener('keydown', handleKey, { capture: true });

      resizeDetachRef.current = () => {
        window.removeEventListener('pointermove', handleMove);
        window.removeEventListener('pointerup', handleUp);
        window.removeEventListener('pointercancel', handleCancel);
        window.removeEventListener('keydown', handleKey, { capture: true });
      };
    }
    : null;


  // ----
  // Lifecycle Events
  // ----
  const { element: elementOf } = sortable;
  const keyList = keys.join('\n');

  /* Once the tile is gone: a caller may ask a confirmation first, and keep it */
  useEnhancedEffect(() => {
    const pending = focusAfterRef.current;

    if (pending && !keyList.split('\n').includes(pending.removed)) {
      focusAfterRef.current = null;

      if (pending.next !== null) {
        elementOf(pending.next)?.focus();
      }
    }
  }, [ keyList, elementOf ]);

  /* A tile let go by its corner settles from the box the pointer drew into its cells */
  useEnhancedEffect(() => {
    const settle = settleRef.current;
    const element = settle && preview === null ? elementOf(settle.key) : undefined;

    if (!settle || preview !== null) {
      return;
    }

    settleRef.current = null;

    const after = element?.getBoundingClientRect();
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (element && after && !still && (after.width !== settle.width || after.height !== settle.height)) {
      element.animate(
        [ { width: `${settle.width}px`, height: `${settle.height}px` }, { width: `${after.width}px`, height: `${after.height}px` } ],
        { duration: SETTLE_MS, easing: 'ease-out' }
      );
    }
  }, [ preview, elementOf ]);

  /* A grid that goes away in the middle of a resize leaves no listener behind */
  React.useEffect(() => () => resizeDetachRef.current?.(), []);


  // ----
  // Component Render
  // ----
  const state: GridState = { ...sortable, editing, labels, sizes, preview, resize, startResize, remove };

  return (
    <TileGridContext.Provider value={state}>
      <Stack
        {...rest}
        as={'ul'}
        ref={handleRef}
        columns={columns}
        gap={gap}
        data-slot={'tile-grid'}
        data-editing={editing || undefined}
        data-dragging={sortable.activeKey !== null || undefined}
        data-resizing={preview !== null || undefined}
        className={cn(
          'tile-grid-flow',
          responsiveClasses(columns, (value) => `tile-grid-columns-${value}`),
          'data-resizing:select-none',
          baseClasses,
          className
        )}
      >
        {sortable.order.map((key) => byKey.get(key))}
      </Stack>

      <span id={sortable.instructionsId} data-slot={'tile-grid-instructions'} hidden>{labels.instructions}</span>
      <span data-slot={'tile-grid-status'} role={'status'} className={'sr-only'}>{sortable.announcement}</span>
    </TileGridContext.Provider>
  );

}

TileGridBase.displayName = 'TileGrid';


/**
 * A grid of tiles, each of a size from a catalogue the caller gives, which the user moves, resizes and
 * removes: the home of an application made of widgets, a tile per widget.
 *
 * ```tsx
 * const sizes = {
 *   small : { label: 'Small', columns: 1, rows: 1 },
 *   wide  : { label: 'Wide', columns: 2, rows: 1 },
 *   banner: { label: 'Banner', columns: 'full', rows: 1 }
 * } satisfies TileGridSizes;
 *
 * <TileGrid sizes={sizes} editing={editing} onReorder={reorder} onResize={resize} onRemove={remove} labels={tileLabels}>
 *   {widgets.map((widget) => (
 *     <TileGrid.Tile key={widget.id} id={widget.id} label={widget.title} size={widget.size} sizes={widget.sizes}>
 *       <Surface>…</Surface>
 *     </TileGrid.Tile>
 *   ))}
 * </TileGrid>
 * ```
 *
 * It is a list, not a canvas. The tiles are in an order and each has a size, a name of `sizes`: 1 to 6
 * columns or the whole row, by 1 to 4 rows. The grid lays them out row by row and fills a hole with a
 * tile after it (`grid-auto-flow: dense`), so the eye may read a small tile before a large one that comes
 * first. A size wider than the grid at a breakpoint takes the whole row. Every row is
 * `--tile-grid-row-height` tall, 10rem by default, and `columns` sets the count per breakpoint, two at
 * least.
 *
 * Outside `editing` it is a plain grid, and the tiles are pressed as their content says. While editing,
 * the content of every tile is out of reach, so a press opens nothing: a tile is dragged from anywhere,
 * after a hold under a finger; a bar at its corner offers the sizes it accepts (a menu) and its removal,
 * and the opposite corner, pulled, stretches it under the pointer while the grid makes room for the accepted
 * size nearest to that box, dotted under it; on the release the tile settles into that size. The grid
 * keeps nothing: `onReorder({ key, from, to })` on the drop, `onResize({ key, size })`, `onRemove(key)`;
 * the tiles, their catalogue and where they are saved are the caller's.
 *
 * From the keyboard, while editing, a tile is a stop of Tab named by its `label`: Space or Enter picks it
 * up, Left and Right move it one place in the order, Up and Down to the place of the tile above or below,
 * Home and End to the first or the last, Space or Enter drops it, Esc puts it back. The sizes are in the
 * menu of the bar, the corner being for a pointer. Every step is announced through `labels`; a removed
 * tile hands the focus to the next one.
 *
 * While a tile moves, every place it can take is dotted in `--tile-grid-drop-color` (the quiet ink at 40%
 * by default, the alpha in the colour, so a theme can choose full strength): the other tiles, and the slot
 * it will land in, under the tile that follows the pointer. The corners of a tile and of its slots are the
 * corner of a `Surface`, `--surface-radius`, the content a tile holds most often.
 *
 * Slots: `tile-grid` (the `<ul>`, with `data-editing`, `data-dragging`, `data-resizing`), `tile-grid-tile`
 * (the `<li>`, with `data-size`, `data-editing`, `data-dragging`, `data-resizing`, and `data-drop-target`
 * on the others while one moves), `tile-grid-tile-content`, `tile-grid-tile-toolbar`,
 * `tile-grid-tile-resize`, `tile-grid-instructions`, `tile-grid-status`.
 */
export const TileGrid = Object.assign(TileGridBase, {
  Tile: TileGridTile
});

export { moveItem };
