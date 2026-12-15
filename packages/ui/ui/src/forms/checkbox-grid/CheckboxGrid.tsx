'use client';

import * as React from 'react';

import { Checkbox as CheckboxPrimitive } from '@base-ui/react/checkbox';

import { useAnnouncer } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { CheckGlyph, DashGlyph } from '../../internal/glyphs';

import { Accordion } from '../../actions/accordion/Accordion';
import { Tooltip } from '../../actions/tooltip/Tooltip';

import { CHECKBOX_BOX } from '../choice/choice';


import type { BaseProps } from '../../core/base';

import type { AccordionHeadingLevel } from '../../actions/accordion/Accordion';


/* --------
 * Types Definition
 * -------- */

/** One choice, a column: a permission, a flag */
export interface CheckboxGridColumn {
  readonly id: string;
  readonly label: React.ReactNode;
}

/** One row of a group */
export interface CheckboxGridItem {
  readonly id: string;
  readonly label: React.ReactNode;

  /** The columns decided by the system: shown as they are in the value, never changed from here */
  readonly locked?: readonly string[];
}

export interface CheckboxGridGroup {
  readonly id: string;
  readonly label: React.ReactNode;
  readonly items: readonly CheckboxGridItem[];
}

/** Item id → the ids of its checked columns */
export type CheckboxGridValue = Readonly<Record<string, readonly string[]>>;

export interface CheckboxGridGroupArgs {
  readonly group: CheckboxGridGroup;
}

export interface CheckboxGridMetaArgs extends CheckboxGridGroupArgs {
  /** The items with at least one box ticked by hand: locked boxes never count */
  readonly selected: number;

  /** Every item of the group */
  readonly total: number;
}

export interface CheckboxGridMixedArgs extends CheckboxGridGroupArgs {
  readonly column: CheckboxGridColumn;
  readonly checked: number;

  /** The editable items of the column */
  readonly total: number;
}

export interface CheckboxGridBulkArgs extends CheckboxGridGroupArgs {
  readonly column: CheckboxGridColumn;
  readonly checked: boolean;

  /** The items the parent box changed */
  readonly count: number;

  /** The items whose other columns the rules changed too: "Read added to 12" */
  readonly cascaded: number;
}

export interface CheckboxGridItemBoxArgs extends CheckboxGridGroupArgs {
  readonly item: CheckboxGridItem;

  /** The box at the head of the item, over its editable columns: all of them, some, none */
  readonly state: 'checked' | 'mixed' | 'unchecked';
}

export interface CheckboxGridItemBoxToggledArgs extends CheckboxGridGroupArgs {
  readonly item: CheckboxGridItem;
  readonly checked: boolean;

  /** The editable columns the box granted or took away */
  readonly columns: readonly CheckboxGridColumn[];
}

export interface CheckboxGridToggledArgs {
  readonly item: CheckboxGridItem;
  readonly column: CheckboxGridColumn;
  readonly checked: boolean;

  /** The other columns of the same item the rules ticked or cleared with it */
  readonly alsoChecked: readonly CheckboxGridColumn[];
  readonly alsoUnchecked: readonly CheckboxGridColumn[];
}

/** Every text of service the grid shows. The package writes none */
export interface CheckboxGridLabels {
  /** The header of the first column ("Area and entity"). Only with two columns or more */
  itemsHeader?: React.ReactNode;

  /** The name of the first row of an open group, the one with the parent boxes: "Whole area" */
  allItems: React.ReactNode;

  /** The summary of a group, always with its unit: "2 of 6 entities with permissions" */
  groupMeta: (args: CheckboxGridMetaArgs) => React.ReactNode;

  /** The accessible name of the grid of an open group: "Permissions of the area Fleet" */
  groupGrid: (args: CheckboxGridGroupArgs) => string;

  /** After the name of a group that differs from `savedValue` */
  modified: React.ReactNode;

  /** The description of a box that differs from `savedValue`: "modified" */
  changed?: string;

  /** The tooltip and description of a partial parent box: "Create granted to 4 of 20 editable entities" */
  mixed: (args: CheckboxGridMixedArgs) => string;

  /** Announced after a parent box changed a whole group: "Read granted to 20 entities of Fleet" */
  bulk: (args: CheckboxGridBulkArgs) => string;

  /** Announced after a box changed, with what the rules changed with it: "Create and Read granted to Report" */
  toggled?: (args: CheckboxGridToggledArgs) => string;

  /** Why a locked box cannot change: "Read always granted, not editable" */
  locked: string;

  /** With `itemBoxes`, the accessible name and the tooltip of the box at the head of an item: "Every permission of Vehicles" */
  itemBox?: (args: CheckboxGridItemBoxArgs) => string;

  /** With `itemBoxes`, announced after that box changed its item: "Every permission granted to Vehicles" */
  itemBoxToggled?: (args: CheckboxGridItemBoxToggledArgs) => string;

  /** In read only, the checked columns of an item as text, an empty list included */
  readOnlyValue?: (item: CheckboxGridItem, checked: readonly CheckboxGridColumn[]) => React.ReactNode;
}

export interface StrictCheckboxGridProps extends BaseProps {
  readonly groups: readonly CheckboxGridGroup[];
  readonly columns: readonly CheckboxGridColumn[];

  value?: CheckboxGridValue;
  defaultValue?: CheckboxGridValue;
  onValueChange?: (value: CheckboxGridValue) => void;

  /**
   * The value as it is saved. Every box that differs from it carries a dot, and its group is marked
   * with `labels.modified`; a box brought back as it was loses both. Absent: no marks
   */
  savedValue?: CheckboxGridValue;

  /**
   * The rules between the columns, which the grid does not know: it receives the value a click
   * proposes and returns the one to keep. For the permissions of a profile, a grant of create, update
   * or delete brings read with it
   */
  resolve?: (next: CheckboxGridValue, previous: CheckboxGridValue) => CheckboxGridValue;

  /** The ids of the open groups, controlled. All closed by default, and not remembered */
  openGroups?: readonly string[];
  defaultOpenGroups?: readonly string[];
  onOpenGroupsChange?: (openGroups: readonly string[]) => void;

  /**
   * A search is on: only these items are shown, with their groups open; a group that shows only part
   * of its items has no parent boxes (they would act on rows that are not seen). The matching is the
   * caller's, who knows the text of the labels; a group that matches by its name passes all its items.
   * `null` or absent: no search
   */
  visibleItems?: ReadonlySet<string> | null;

  /** Consultation: no boxes, the checked columns of each item as text */
  readOnly?: boolean;

  /** The level of the headings of the groups. Defaults to 3 */
  headingLevel?: AccordionHeadingLevel;

  labels: CheckboxGridLabels;
}
/**
 * A box at the head of every item, full, partial or empty over its editable columns: a click on an
 * empty or partial one grants them all, on a full one takes them away, through `resolve` and around the
 * locked ones; a click on the name of the item does the same. Its two texts are required with it: the
 * name and tooltip of the box, and what is announced once it changed an item.
 */
export type CheckboxGridItemBoxesProps =
  | { itemBoxes?: false }
  | { itemBoxes: true; labels: CheckboxGridLabels & Required<Pick<CheckboxGridLabels, 'itemBox' | 'itemBoxToggled'>> };

export type CheckboxGridProps = StrictCheckboxGridProps & CheckboxGridItemBoxesProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictCheckboxGridProps | 'itemBoxes' | 'defaultValue' | 'onChange'
>;


interface RowModel {
  readonly key: string;
  readonly item: CheckboxGridItem | null;
}


/* --------
 * Constants Definition
 * -------- */

const NO_GROUPS: readonly string[] = [];

const NO_VALUE: CheckboxGridValue = {};

/** The width of a column of boxes */
const COLUMN_WIDTH = '6rem';

/** In read only, the width of the column with the checked columns as text */
const TEXT_WIDTH = '24rem';

/** With `itemBoxes`, the track of the box at the head of an item: the indent of the names, which it fills */
const ITEM_BOX_WIDTH = '3rem';

/** The column of the box at the head of an item, before the first column of choices */
const ITEM_BOX_COLUMN = -1;

/*
 * A row and the header of the columns are grids whose tracks come from the data, as an inline
 * `grid-template-columns` (`template`): there is no column count for Stack to state, and Grid would
 * impose an auto-fill template and a gap of its own.
 */
// eslint-disable-next-line no-restricted-syntax -- tracks from the data, an inline template: no column count to give
const ROW_TRACKS = 'grid min-h-8';

// eslint-disable-next-line no-restricted-syntax -- tracks from the data, an inline template: no column count to give
const HEADER_TRACKS = 'sticky top-0 z-2 grid h-8 items-center border-y border-border bg-card text-xs font-semibold text-muted-foreground';

const CELL_FOCUS = 'has-focus-visible:outline-2 has-focus-visible:outline-solid has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring';

/** The header of an open group stays put under the header of the columns */
const STICKY_HEADER = 'data-open:[&>[data-slot=accordion-header]]:sticky '
  + 'data-open:[&>[data-slot=accordion-header]]:z-1 '
  + '[&>[data-slot=accordion-header]]:bg-card';


/* --------
 * Helpers
 * -------- */

function isChecked(value: CheckboxGridValue, itemId: string, columnId: string): boolean {
  return value[itemId]?.includes(columnId) ?? false;
}


function isLocked(item: CheckboxGridItem, columnId: string): boolean {
  return item.locked?.includes(columnId) ?? false;
}


/** The state of a parent box, from the editable items of its group only */
function parentState(group: CheckboxGridGroup, columnId: string, value: CheckboxGridValue): {
  checked: boolean;
  mixed: boolean;
  locked: boolean;
  count: number;
  total: number;
} {
  const editable = group.items.filter((item) => !isLocked(item, columnId));

  if (!editable.length) {
    const all = group.items.every((item) => isChecked(value, item.id, columnId));

    return { checked: all, mixed: false, locked: true, count: 0, total: 0 };
  }

  const count = editable.filter((item) => isChecked(value, item.id, columnId)).length;

  return {
    checked: count === editable.length,
    mixed  : count > 0 && count < editable.length,
    locked : false,
    count,
    total  : editable.length
  };
}


/** The state of the box at the head of an item, from its editable columns only */
function itemBoxState(item: CheckboxGridItem, columns: readonly CheckboxGridColumn[], value: CheckboxGridValue): {
  checked: boolean;
  mixed: boolean;
  locked: boolean;
  editable: readonly CheckboxGridColumn[];
} {
  const editable = columns.filter((column) => !isLocked(item, column.id));
  const count = editable.filter((column) => isChecked(value, item.id, column.id)).length;

  return {
    checked: editable.length > 0 && count === editable.length,
    mixed  : count > 0 && count < editable.length,
    locked : editable.length === 0,
    editable
  };
}


/** The items with at least one box ticked by hand */
function selectedCount(group: CheckboxGridGroup, columns: readonly CheckboxGridColumn[], value: CheckboxGridValue): number {
  return group.items
    .filter((item) => columns.some((column) => !isLocked(item, column.id) && isChecked(value, item.id, column.id)))
    .length;
}


function withColumn(value: CheckboxGridValue, itemIds: readonly string[], columnId: string, checked: boolean): CheckboxGridValue {
  const next: Record<string, readonly string[]> = { ...value };

  itemIds.forEach((itemId) => {
    const current = next[itemId] ?? [];

    next[itemId] = checked
      ? (current.includes(columnId) ? current : [ ...current, columnId ])
      : current.filter((id) => id !== columnId);
  });

  return next;
}


/* --------
 * Component Definition
 * -------- */

/**
 * Boxes divided in sections that open and close: rows of items, columns of choices. The groups are an
 * `Accordion` (`inset`), each summary saying the state of its group; open, its first row carries the
 * parent boxes, then the items. It is the value of a form: saved with the button.
 *
 * ```tsx
 * <CheckboxGrid
 *   groups={areas}
 *   columns={[ { id: 'read', label: 'Read' }, { id: 'create', label: 'Create' } ]}
 *   value={permissions}
 *   savedValue={saved}
 *   onValueChange={setPermissions}
 *   resolve={grantReadWithOthers}
 *   labels={gridLabels}
 * />
 * ```
 *
 * Tab goes from one header to the next; in an open group it enters its grid with one stop, the first
 * time on the first parent box, then on the last box visited. In the grid the arrows move between the
 * boxes, Space ticks, Home and End go along the row, Ctrl + Home and Ctrl + End to the first and last
 * row. Base UI has no grid, so the moving tab index is written here, on the boxes themselves.
 *
 * A parent box is full, partial or empty over the editable items of its group only, and read only when
 * every item of its column is locked. A click on an empty or partial one grants the column to every
 * editable item, on a full one takes it away. Every change, the ones the rules make included, is
 * announced in the `status` region with `labels.bulk` and `labels.toggled`. Two levels, group and item:
 * no box in the header of the columns. A closed group has no parent boxes: to act on it, open it.
 *
 * `itemBoxes` adds a box at the head of every item, the same over the columns of one item: full,
 * partial or empty over its editable columns, a click (or a click on the name) granting them all or
 * taking them away, announced with `labels.itemBoxToggled`. It is the first column of the grid for the
 * keyboard: Home goes to it, and from the row of the parent boxes, which has none, the arrows land on
 * the first parent box.
 *
 * The header of the columns and the header of an open group stay put while the grid scrolls, inside
 * the nearest scrolling ancestor.
 *
 * Slots: `checkbox-grid` (with `data-read-only`, `data-searching`, `data-item-boxes`), `checkbox-grid-header`,
 * `checkbox-grid-column-header`, `checkbox-grid-groups` (the `Accordion`), each group an `accordion-item`
 * (with `data-modified`),
 * `checkbox-grid-modified`, `checkbox-grid-body`, `checkbox-grid-all`, `checkbox-grid-item`,
 * `checkbox-grid-item-name`, `checkbox-grid-cell` (with `data-parent`, `data-item-box`, `data-locked`, `data-changed`),
 * `checkbox-grid-box`, `checkbox-grid-indicator`, `checkbox-grid-changed`, `checkbox-grid-text`, `checkbox-grid-status`.
 */
export function CheckboxGrid(props: CheckboxGridProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    columns,
    defaultOpenGroups = NO_GROUPS,
    defaultValue,
    groups,
    headingLevel = 3,
    itemBoxes = false,
    labels,
    onOpenGroupsChange,
    onValueChange,
    openGroups,
    readOnly = false,
    resolve,
    savedValue,
    value,
    visibleItems = null,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const uid = React.useId();


  // ----
  // Internal State
  // ----
  const [ uncontrolledValue, setUncontrolledValue ] = React.useState<CheckboxGridValue>(defaultValue ?? NO_VALUE);
  const [ uncontrolledOpen, setUncontrolledOpen ] = React.useState<readonly string[]>(defaultOpenGroups);
  const [ activeCells, setActiveCells ] = React.useState<Readonly<Record<string, string>>>({});
  const [ announcement, announce ] = useAnnouncer();

  /* The groups closed by hand during a search: forgotten when the search changes */
  const [ searchClosed, setSearchClosed ] = React.useState<{
    for: string | null;
    ids: readonly string[];
  }>({ for: null, ids: NO_GROUPS });

  const rootRef = React.useRef<HTMLDivElement>(null);

  const currentValue = value ?? uncontrolledValue;
  const currentOpen = openGroups ?? uncontrolledOpen;
  const searching = visibleItems !== null;
  /*
   * The search is told apart by what it finds, not by the identity of its set: a caller naturally
   * builds the set while rendering, and compared by identity every render of the page was a new
   * search, which reopened the groups closed by hand.
   */
  const searchKey = visibleItems === null ? null : [ ...visibleItems ].sort().join('\u0000');
  const closedInSearch = searchClosed.for === searchKey ? searchClosed.ids : NO_GROUPS;


  // ----
  // Handlers
  // ----
  const commit = (next: CheckboxGridValue): CheckboxGridValue => {
    const resolved = resolve ? resolve(next, currentValue) : next;

    setUncontrolledValue(resolved);
    onValueChange?.(resolved);

    return resolved;
  };

  const setGroupOpen = (groupId: string, open: boolean): void => {
    if (searching) {
      const ids = open ? closedInSearch.filter((id) => id !== groupId) : [ ...closedInSearch, groupId ];

      setSearchClosed({ for: searchKey, ids });

      return;
    }

    const next = open
      ? (currentOpen.includes(groupId) ? currentOpen : [ ...currentOpen, groupId ])
      : currentOpen.filter((id) => id !== groupId);

    setUncontrolledOpen(next);
    onOpenGroupsChange?.(next);
  };

  const toggleItem = (item: CheckboxGridItem, column: CheckboxGridColumn, checked: boolean): void => {
    const resolved = commit(withColumn(currentValue, [ item.id ], column.id, checked));
    const otherColumns = columns.filter((entry) => entry.id !== column.id);
    const before = (entry: CheckboxGridColumn): boolean => isChecked(currentValue, item.id, entry.id);
    const after = (entry: CheckboxGridColumn): boolean => isChecked(resolved, item.id, entry.id);

    announce(labels.toggled?.({
      item,
      column,
      checked,
      alsoChecked  : otherColumns.filter((entry) => !before(entry) && after(entry)),
      alsoUnchecked: otherColumns.filter((entry) => before(entry) && !after(entry))
    }));
  };

  const toggleItemBox = (group: CheckboxGridGroup, item: CheckboxGridItem): void => {
    const state = itemBoxState(item, columns, currentValue);

    if (state.locked) {
      return;
    }

    const checked = !state.checked;
    const next = state.editable.reduce((current, column) => withColumn(current, [ item.id ], column.id, checked), currentValue);

    commit(next);
    announce(labels.itemBoxToggled?.({ group, item, checked, columns: state.editable }));
  };

  const toggleParent = (group: CheckboxGridGroup, column: CheckboxGridColumn): void => {
    const state = parentState(group, column.id, currentValue);
    const checked = !state.checked;
    const editable = group.items.filter((item) => !isLocked(item, column.id)).map((item) => item.id);
    const resolved = commit(withColumn(currentValue, editable, column.id, checked));
    const otherColumns = columns.filter((entry) => entry.id !== column.id);
    const cascaded = group.items.filter((item) => otherColumns.some((entry) => (
      isChecked(currentValue, item.id, entry.id) !== isChecked(resolved, item.id, entry.id)
    ))).length;

    announce(labels.bulk({ column, group, checked, count: editable.length, cascaded }));
  };


  // ----
  // Memoized Data
  // ----
  const shownGroups = groups
    .map((group) => {
      const items = searching ? group.items.filter((item) => visibleItems.has(item.id)) : group.items;

      return {
        group,
        items,
        open    : searching ? !closedInSearch.includes(group.id) : currentOpen.includes(group.id),
        complete: items.length === group.items.length
      };
    })
    .filter((entry) => !searching || entry.items.length > 0);

  const hasHeader = columns.length > 1 && !readOnly;
  const withItemBoxes = itemBoxes && !readOnly;
  const template = {
    gridTemplateColumns: readOnly
      ? `minmax(0, 1fr) ${TEXT_WIDTH}`
      : `${withItemBoxes ? `${ITEM_BOX_WIDTH} ` : ''}minmax(0, 1fr) repeat(${columns.length}, ${COLUMN_WIDTH})`
  };

  /** The names are indented under the title of their group; with the item boxes, their track is the indent */
  const nameIndent = withItemBoxes ? 'ps-0' : 'ps-12';

  const changed = (itemId: string, columnId: string): boolean => (
    savedValue !== undefined && isChecked(currentValue, itemId, columnId) !== isChecked(savedValue, itemId, columnId)
  );

  const groupChanged = (group: CheckboxGridGroup): boolean => (
    group.items.some((item) => columns.some((column) => changed(item.id, column.id)))
  );


  // ----
  // Keyboard
  // ----
  const cellKey = (groupId: string, rowKey: string, column: number): string => `${groupId}|${rowKey}|${column}`;

  const focusCell = (key: string): void => {
    const [ groupId ] = key.split('|');

    setActiveCells((current) => ({ ...current, [groupId]: key }));
    rootRef.current?.querySelector<HTMLElement>(`[data-grid-cell="${CSS.escape(key)}"]`)?.focus();
  };

  const handleGridKeyDown = (groupId: string, rows: readonly RowModel[]): React.KeyboardEventHandler<HTMLDivElement> => (
    (event) => {
      const key = (event.target as HTMLElement).closest<HTMLElement>('[data-grid-cell]')?.dataset.gridCell;

      if (!key) {
        return;
      }

      const [ , rowKey, columnText ] = key.split('|');
      const column = Number(columnText);
      const rowIndex = rows.findIndex((row) => row.key === rowKey);
      const first = withItemBoxes ? ITEM_BOX_COLUMN : 0;
      const last = columns.length - 1;
      let target: string | null = null;

      /* The row of the parent boxes has no box at its head: a move into that column lands on its first box */
      const at = (row: string, to: number): string => (
        cellKey(groupId, row, to === ITEM_BOX_COLUMN && row === 'all' ? 0 : to)
      );

      switch (event.key) {
        case 'ArrowDown':
          target = rows[rowIndex + 1] ? at(rows[rowIndex + 1].key, column) : key;
          break;

        case 'ArrowUp':
          target = rows[rowIndex - 1] ? at(rows[rowIndex - 1].key, column) : key;
          break;

        case 'ArrowRight':
          target = at(rowKey, Math.min(column + 1, last));
          break;

        case 'ArrowLeft':
          target = at(rowKey, Math.max(column - 1, first));
          break;

        case 'Home':
          target = event.ctrlKey ? at(rows[0].key, column) : at(rowKey, first);
          break;

        case 'End':
          target = event.ctrlKey ? at(rows[rows.length - 1].key, column) : at(rowKey, last);
          break;

        case 'Enter':
          /* A box ticks with Space only, as in a grid */
          event.preventDefault();
          break;

        default:
          break;
      }

      if (target) {
        event.preventDefault();
        event.stopPropagation();
        focusCell(target);
      }
    }
  );


  // ----
  // Render Helpers
  // ----
  const lockedId = `${uid}-locked`;
  const changedId = `${uid}-changed`;
  const columnHeaderId = (groupId: string, column: CheckboxGridColumn): string => `${uid}-${groupId}-column-${column.id}`;
  const nameId = (groupId: string, rowKey: string): string => `${uid}-${groupId}-name-${rowKey}`;

  const renderBox = (options: {
    cell: string;
    tabbable: boolean;
    labelledBy?: string;
    label?: string;
    checked: boolean;
    mixed?: boolean;
    locked: boolean;
    describedBy?: string;
    onChange: (checked: boolean) => void;
  }): React.ReactElement => (
    <CheckboxPrimitive.Root
      data-grid-cell={options.cell}
      tabIndex={options.tabbable ? 0 : -1}
      onFocus={() => setActiveCells((current) => ({ ...current, [options.cell.split('|')[0]]: options.cell }))}
      checked={options.checked}
      indeterminate={options.mixed ?? false}
      readOnly={options.locked}
      onCheckedChange={options.onChange}
      aria-labelledby={options.labelledBy}
      aria-label={options.label}
      aria-describedby={options.describedBy}
      data-slot={'checkbox-grid-box'}
      render={<Stack gap={0} as={'span'} inline direction={'horizontal'} align={'center'} justify={'center'} />}
      className={cn(CHECKBOX_BOX, 'outline-none')}
    >
      <CheckboxPrimitive.Indicator
        data-slot={'checkbox-grid-indicator'}
        render={<Stack gap={0} as={'span'} direction={'horizontal'} align={'center'} justify={'center'} />}
      >
        {options.mixed ? <DashGlyph /> : <CheckGlyph />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  const renderReadOnly = (group: CheckboxGridGroup, items: readonly CheckboxGridItem[]): React.ReactNode => (
    <ul data-slot={'checkbox-grid-body'} className={'m-0 list-none p-0 pb-3'}>
      {items.map((item) => (
        <li
          key={item.id}
          data-slot={'checkbox-grid-item'}
          style={template}
          className={cn(ROW_TRACKS, 'border-t border-border')}
        >
          <Stack gap={0} as={'span'} data-slot={'checkbox-grid-item-name'} direction={'horizontal'} align={'center'} className={'min-w-0 py-1.5 ps-12 pe-2'}>
            {item.label}
          </Stack>
          <Stack gap={0} as={'span'} data-slot={'checkbox-grid-text'} direction={'horizontal'} align={'center'} className={'py-1.5 pe-6'}>
            {labels.readOnlyValue?.(item, columns.filter((column) => isChecked(currentValue, item.id, column.id)))}
          </Stack>
        </li>
      ))}
    </ul>
  );

  const renderGrid = (group: CheckboxGridGroup, items: readonly CheckboxGridItem[], complete: boolean): React.ReactNode => {
    const rows: RowModel[] = [
      ...(complete ? [ { key: 'all', item: null } ] : []),
      ...items.map((item) => ({ key: `i:${item.id}`, item }))
    ];
    const known = new Set(rows.flatMap((row) => [
      ...(withItemBoxes && row.item ? [ cellKey(group.id, row.key, ITEM_BOX_COLUMN) ] : []),
      ...columns.map((_, column) => cellKey(group.id, row.key, column))
    ]));
    const remembered = activeCells[group.id];
    const tabbable = remembered && known.has(remembered) ? remembered : cellKey(group.id, rows[0].key, 0);

    /* The box at the head of an item; the row of the parent boxes keeps the cell, empty, so the tracks line up */
    const renderItemBoxCell = (row: RowModel): React.ReactNode => {
      const { item } = row;

      if (!item) {
        return <span role={'gridcell'} data-slot={'checkbox-grid-cell'} data-item-box={''} />;
      }

      const cell = cellKey(group.id, row.key, ITEM_BOX_COLUMN);
      const state = itemBoxState(item, columns, currentValue);
      const name = labels.itemBox?.({
        group,
        item,
        state: state.checked ? 'checked' : (state.mixed ? 'mixed' : 'unchecked')
      });
      const box = renderBox({
        cell,
        tabbable   : cell === tabbable,
        label      : name,
        checked    : state.checked,
        mixed      : state.mixed,
        locked     : state.locked,
        describedBy: state.locked ? lockedId : undefined,
        onChange   : () => toggleItemBox(group, item)
      });
      const tip = state.locked ? labels.locked : name;

      return (
        <Stack
          gap={0}
          as={'span'}
          role={'gridcell'}
          data-slot={'checkbox-grid-cell'}
          data-item-box={''}
          data-locked={state.locked || undefined}
          direction={'horizontal'}
          align={'center'}
          justify={'end'}
          className={cn('group/choice relative pe-2', CELL_FOCUS)}
        >
          {tip ? <Tooltip content={tip}>{box}</Tooltip> : box}
        </Stack>
      );
    };

    const renderRow = (row: RowModel): React.ReactNode => {
      const { item } = row;
      const rowName = nameId(group.id, row.key);
      const nameToggles = withItemBoxes && item !== null && !itemBoxState(item, columns, currentValue).locked;

      return (
        <div
          key={row.key}
          role={'row'}
          data-slot={item ? 'checkbox-grid-item' : 'checkbox-grid-all'}
          style={template}
          className={cn(
            ROW_TRACKS,
            item
              ? 'border-t border-border hover:bg-accent focus-within:bg-accent [[data-slot=checkbox-grid-all]+&]:border-t-0'
              : 'border-b border-input font-medium text-muted-foreground'
          )}
        >
          {withItemBoxes && renderItemBoxCell(row)}

          <Stack
            gap={0}
            as={'span'}
            role={'rowheader'}
            id={rowName}
            data-slot={'checkbox-grid-item-name'}
            direction={'horizontal'}
            align={'center'}
            onClick={nameToggles ? () => {
              toggleItemBox(group, item);
              focusCell(cellKey(group.id, row.key, ITEM_BOX_COLUMN));
            } : undefined}
            className={cn('min-w-0 py-1.5 pe-2', nameIndent, nameToggles && 'cursor-pointer select-none')}
          >
            {item ? item.label : labels.allItems}
          </Stack>

          {columns.map((column, columnIndex) => {
            const cell = cellKey(group.id, row.key, columnIndex);
            const labelledBy = hasHeader ? `${columnHeaderId(group.id, column)} ${rowName}` : rowName;

            if (!item) {
              const state = parentState(group, column.id, currentValue);
              const mixedText = state.mixed
                ? labels.mixed({ column, group, checked: state.count, total: state.total })
                : null;
              const mixedId = `${uid}-${group.id}-mixed-${column.id}`;
              const box = renderBox({
                cell,
                tabbable   : cell === tabbable,
                labelledBy,
                checked    : state.checked,
                mixed      : state.mixed,
                locked     : state.locked,
                describedBy: state.locked ? lockedId : (mixedText ? mixedId : undefined),
                onChange   : () => toggleParent(group, column)
              });
              const tip = mixedText ?? (state.locked ? labels.locked : null);

              return (
                <Stack
                  gap={0}
                  as={'span'}
                  key={column.id}
                  role={'gridcell'}
                  data-slot={'checkbox-grid-cell'}
                  data-parent={''}
                  data-locked={state.locked || undefined}
                  direction={'horizontal'}
                  align={'center'}
                  justify={'center'}
                  className={cn('group/choice relative', CELL_FOCUS)}
                >
                  {tip ? <Tooltip content={tip}>{box}</Tooltip> : box}
                  {mixedText && <span id={mixedId} hidden>{mixedText}</span>}
                </Stack>
              );
            }

            const locked = isLocked(item, column.id);
            const isChanged = changed(item.id, column.id);
            const describedBy = [ locked && lockedId, isChanged && labels.changed && changedId ].filter(Boolean).join(' ');
            const box = renderBox({
              cell,
              tabbable   : cell === tabbable,
              labelledBy,
              checked    : isChecked(currentValue, item.id, column.id),
              locked,
              describedBy: describedBy || undefined,
              onChange   : (checked) => toggleItem(item, column, checked)
            });

            return (
              <Stack
                gap={0}
                as={'span'}
                key={column.id}
                role={'gridcell'}
                data-slot={'checkbox-grid-cell'}
                data-locked={locked || undefined}
                data-changed={isChanged || undefined}
                direction={'horizontal'}
                align={'center'}
                justify={'center'}
                className={cn('group/choice relative', CELL_FOCUS)}
              >
                {locked ? <Tooltip content={labels.locked}>{box}</Tooltip> : box}
                {isChanged && (
                  <span
                    aria-hidden={'true'}
                    data-slot={'checkbox-grid-changed'}
                    className={'absolute top-1.5 start-1/2 ms-2 size-1.5 rounded-full bg-primary'}
                  />
                )}
              </Stack>
            );
          })}
        </div>
      );
    };

    return (
      <div
        role={'grid'}
        aria-label={labels.groupGrid({ group })}
        data-slot={'checkbox-grid-body'}
        className={'pb-3'}
        onKeyDown={handleGridKeyDown(group.id, rows)}
      >
        <div role={'row'} className={'sr-only'}>
          {withItemBoxes && <span role={'columnheader'} />}
          <span role={'columnheader'}>{labels.itemsHeader}</span>
          {columns.map((column) => (
            <span key={column.id} role={'columnheader'} id={columnHeaderId(group.id, column)}>{column.label}</span>
          ))}
        </div>
        {rows.map(renderRow)}
      </div>
    );
  };


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={0}
      {...rest}
      ref={rootRef}
      data-slot={'checkbox-grid'}
      data-read-only={readOnly || undefined}
      data-searching={searching || undefined}
      data-item-boxes={withItemBoxes || undefined}
      className={cn('relative text-sm text-foreground', baseClasses, className)}
    >
      {hasHeader && (
        <div
          aria-hidden={'true'}
          data-slot={'checkbox-grid-header'}
          style={template}
          className={HEADER_TRACKS}
        >
          {withItemBoxes && <span data-slot={'checkbox-grid-column-header'} data-item-box={''} />}
          <span data-slot={'checkbox-grid-column-header'} className={nameIndent}>{labels.itemsHeader}</span>
          {columns.map((column) => (
            <span key={column.id} data-slot={'checkbox-grid-column-header'} className={'text-center'}>
              {column.label}
            </span>
          ))}
        </div>
      )}

      <Accordion
        inset
        headingLevel={headingLevel}
        value={shownGroups.filter((entry) => entry.open).map((entry) => entry.group.id)}
        onValueChange={(next) => {
          /* The accordion reports the whole set: one group moves at a time, the one whose state differs */
          const moved = shownGroups.find((entry) => next.includes(entry.group.id) !== entry.open);

          if (moved) {
            setGroupOpen(moved.group.id, !moved.open);
          }
        }}
        data-slot={'checkbox-grid-groups'}
        className={'*:last:border-b *:last:border-border'}
      >
        {shownGroups.map(({ group, items, complete }) => {
          const isModified = !readOnly && groupChanged(group);

          return (
            <Accordion.Item
              key={group.id}
              value={group.id}
              title={group.label}
              status={isModified && (
                <Stack as={'span'} data-slot={'checkbox-grid-modified'} direction={'horizontal'} align={'center'} gap={1.5}>
                  <span aria-hidden={'true'} className={'size-1.5 rounded-full bg-primary'} />
                  {labels.modified}
                </Stack>
              )}
              meta={labels.groupMeta({ group, selected: selectedCount(group, columns, currentValue), total: group.items.length })}
              data-modified={isModified || undefined}
              className={cn(STICKY_HEADER, hasHeader ? '[&>[data-slot=accordion-header]]:top-8' : '[&>[data-slot=accordion-header]]:top-0')}
            >
              {readOnly ? renderReadOnly(group, items) : renderGrid(group, items, complete)}
            </Accordion.Item>
          );
        })}
      </Accordion>

      <span id={lockedId} hidden>{labels.locked}</span>
      {labels.changed && <span id={changedId} hidden>{labels.changed}</span>}
      <span data-slot={'checkbox-grid-status'} role={'status'} className={'sr-only'}>{announcement}</span>
    </Stack>
  );

}

CheckboxGrid.displayName = 'CheckboxGrid';
