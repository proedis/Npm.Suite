'use client';

import * as React from 'react';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

import { useAnnouncer, useDelayedBusy } from '@proedis/react';

import { splitBaseProps } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { LoadingBar } from '@proedis/ui/primitives';

import { ClearGlyph, EllipsisGlyph, SharedMenu, SharedMenuTrigger, createSharedMenuHandle } from '@proedis/ui/kit';

import { Button } from '@proedis/ui/actions/button';
import { IconButton } from '@proedis/ui/actions/button';
import { Menu } from '@proedis/ui/actions/menu';
import { Tooltip } from '@proedis/ui/actions/tooltip';

import { EmptyState } from '@proedis/ui/feedback/empty-state';

import { Checkbox } from '@proedis/ui/forms/checkbox';

import { ColumnsMenu } from '@proedis/ui/data/columns-menu';
import { Pagination } from '@proedis/ui/data/pagination';
import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table, tableTrack } from '@proedis/ui/data/table';

import type { BaseProps } from '@proedis/ui/core';
import type { MenuAnchor } from '@proedis/ui/kit';
import type { TableBorders, TableDensity } from '@proedis/ui/data/table';
import { CellContent, cellText, columnAlign, readCellValue } from './dataTableCells';
import { DataTableGlyph } from './dataTableGlyphs';
import { isColumnLocked, isColumnVisible, rowActionLayout, rowActionSlots } from './dataTableState';
import { TruncationTooltip } from './dataTableTooltip';
import { DataTableFilter, DebouncedSearch } from './DataTableFilter';
import { useDataTable } from './useDataTable';
import { useDataTableGrid } from './useDataTableGrid';

import type { UseDataTableOptions } from './useDataTable';
import type {
  DataTableColumn,
  DataTableEmpty,
  DataTableLabels,
  DataTableRowActions,
  DataTableRowModifiers,
  DataTableSelectionAction
} from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

export interface StrictDataTableProps<TData extends object> extends BaseProps, Omit<UseDataTableOptions<TData>, 'selectable' | 'status'> {
  /** The name of the list for screen readers. Required */
  caption: string;

  /** The row above, on the left: the filters of the page */
  toolbar?: React.ReactNode;

  /** A search in the toolbar over every visible column: applied by a client table, reported by a server one */
  searchable?: boolean;

  /** Whether the page's own search has text: the empty table offers "Clear filters and search" */
  searchActive?: boolean;

  /** Clears the page's own filters and search from the empty table, after the table's own */
  onClearFilters?: () => void;

  /** The actions of the selection bar. Without, no checkboxes */
  selectionActions?: readonly DataTableSelectionAction[];

  /** Up to two of them as buttons in the bar */
  inlineSelectionActions?: readonly string[];

  /** The actions of each row, as data. `null` for a row without actions: no ⋯, and the browser's own right click menu */
  rowActions?: (row: TData) => DataTableRowActions | null;

  /** How a row stands apart: a soft tone, the eye drawn to it, not acted on */
  rowModifiers?: (row: TData) => DataTableRowModifiers | undefined;

  /** `fetching` only when the request changes; a refresh in the background does not show. Defaults to `ready` */
  status?: UseDataTableOptions<TData>['status'];

  /** With `status="error"`: whether to offer "Retry" or, for a request refused, the invalid view */
  error?: { retryable: boolean };
  onRetry?: () => void;

  /** The empty table at first use */
  empty?: DataTableEmpty;

  /** Back from a detail: the row whose code takes the focus, scrolled into view */
  focusRowId?: string;

  /** Defaults to `regular` */
  density?: TableDensity;

  /** Defaults to `rows` */
  borders?: TableBorders;

  /** A fill on every other row */
  striped?: boolean;

  labels: DataTableLabels<TData>;
  className?: string;
}

/** The native props of a `<div>` reach the root, around the toolbar, the table and the pagination */
export type DataTableProps<TData extends object> = StrictDataTableProps<TData> & Omit<
  React.ComponentProps<'div'>,
  keyof StrictDataTableProps<TData> | 'ref' | 'children'
>;

type MenuPayload = { scope: 'row'; id: string } | { scope: 'selection'; id: string };


/* --------
 * Constants Definition
 * -------- */

const SKELETON_ROWS = 8;

const NO_ACTIONS: readonly DataTableSelectionAction[] = [];

const NO_IDS: readonly string[] = [];

/** The cell of a pinned code column starts after the column of the boxes, when there is one */
const AFTER_CHECKBOX: React.CSSProperties = { insetInlineStart: tableTrack.checkbox() };


/* --------
 * Helpers
 * -------- */

/** The point of a right click, as the anchor of the menu */
function pointAnchor(x: number, y: number): MenuAnchor {
  return { getBoundingClientRect: () => DOMRect.fromRect({ x, y, width: 0, height: 0 }) };
}

/** The track of a column of data */
function columnTrack<TData>(column: DataTableColumn<TData>): string {
  return column.width === 'fill' ? tableTrack.fill() : tableTrack.width(column.width ?? 'md');
}


/* --------
 * Component Definition
 * -------- */

/**
 * The table of every list: the page declares columns, rows and state, the table draws cells, order,
 * filters, pages, selection and states. Above it the toolbar with the filters of the page, below it
 * the pages.
 *
 * ```tsx
 * <DataTable
 *   caption={t('SIGNALS.LIST')}
 *   columns={signalColumns}
 *   data={page.rows}
 *   rowCount={page.total}
 *   getRowId={(signal) => signal.id}
 *   state={view}
 *   onStateChange={setView}
 *   defaultSorting={[ { id: 'openedAt', desc: true } ]}
 *   status={status}
 *   rowActions={(signal) => ({ actions: signalActions(signal), inline: [ 'preview', 'edit' ] })}
 *   labels={tableLabels}
 * />
 * ```
 *
 * Drawn with the parts of `@proedis/ui/data/table` as a grid, every row on the tracks of its columns,
 * and run by `useDataTable`. A real HTML table with the role of a grid: one stop in the Tab order,
 * arrows inside. Sorting on up to two columns (Shift adds the second), never empty. The row of filters
 * appears with the first column that has one. The boxes and a code column first stay pinned at the
 * start when the table scrolls sideways, the actions at the end. A right click on a row opens the menu
 * of its ⋯, Shift F10 too; on a chosen row the menu of the selection.
 *
 * Parts with a slot: `data-table` (with `data-mode`, `data-status`), `data-table-toolbar`,
 * `data-table-toolbar-content`, `data-table-search`, `data-table-count`, `data-table-card`,
 * `data-table-sort-position`, `data-table-select-all`, `data-table-filters`, `data-table-select-cell`,
 * `data-table-select-blocked`, `data-table-state`, and the slots of the parts of the table, of the
 * pagination, of the selection bar and of the columns menu.
 */
export function DataTable<TData extends object>(props: DataTableProps<TData>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    borders,
    caption,
    className,
    columns,
    data,
    defaultSelection,
    defaultSorting,
    defaultState,
    density,
    empty,
    enableRowSelection,
    error,
    filterKey = '',
    focusRowId,
    getRowId,
    inlineSelectionActions = NO_IDS,
    labels,
    mode = 'server',
    onClearFilters,
    onRetry,
    onSelectionChange,
    onStateChange,
    pageSizeOptions,
    persistence,
    rowActions,
    rowCount,
    rowModifiers,
    searchActive = false,
    searchable = false,
    selection,
    selectionActions = NO_ACTIONS,
    state,
    status = 'ready',
    striped,
    toolbar,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  const { filters: filterLabels } = labels;
  const filtered = columns.find((column) => column.filter !== undefined);

  if (filtered && !filterLabels) {
    throw new Error(`DataTable: the column "${filtered.id}" has a filter, and labels.filters is missing`);
  }

  if (searchable && !labels.search) {
    throw new Error('DataTable: searchable needs labels.search');
  }


  // ----
  // Internal Hooks
  // ----
  const selectable = selectionActions.length > 0;

  const table = useDataTable({
    columns,
    data,
    defaultSelection,
    defaultSorting,
    defaultState,
    enableRowSelection,
    filterKey,
    getRowId,
    mode,
    onSelectionChange,
    onStateChange,
    pageSizeOptions,
    persistence,
    rowCount,
    selectable,
    selection,
    state,
    status
  });

  const baseId = React.useId();
  const fetching = useDelayedBusy(status === 'fetching').visible;
  const [ announcement, announce ] = useAnnouncer();


  // ----
  // Internal State
  // ----
  const [ menuTarget, setMenuTarget ] = React.useState<{ payload: MenuPayload; anchor?: MenuAnchor } | null>(null);
  const [ menuHandle ] = React.useState(() => createSharedMenuHandle<MenuPayload>());
  const [ tooltipHandle ] = React.useState(() => TooltipPrimitive.createHandle<string>());


  // ----
  // Internal Refs
  // ----
  const gridRef = React.useRef<HTMLTableElement>(null);
  const focusedRowRef = React.useRef<string | undefined>(undefined);


  // ----
  // Layout Computation
  // ----
  const { formats, rows, visibleColumns } = table;
  const view = table.state;
  const rowById = new Map(rows.map((row) => [ row.id, row.original ]));
  const layouts = new Map(rows.map((row) => [ row.id, rowActionLayout(rowActions?.(row.original)) ]));
  const actionSlots = Math.max(0, ...Array.from(layouts.values(), rowActionSlots));
  const hasActions = rowActions !== undefined && (actionSlots > 0 || rows.length === 0);
  const codeFirst = visibleColumns[0]?.kind === 'code';
  const hasFilters = filtered !== undefined && filterLabels !== undefined;

  const tracks = [
    ...(selectable ? [ tableTrack.checkbox() ] : []),
    ...visibleColumns.map(columnTrack),
    ...(hasActions ? [ tableTrack.actions(Math.max(actionSlots, 1), 'sm') ] : [])
  ];

  const { count } = table.selection;
  const chosen = selectable && count > 0;
  const firstLoad = status === 'loading' && rows.length === 0;
  const failedEmpty = status === 'error' && rows.length === 0;
  const failedPage = status === 'error' && rows.length > 0;
  const noRows = status === 'ready' && rows.length === 0;
  const filtersActive = filterKey !== '' || searchActive || table.activeFilters > 0;
  const canClear = table.activeFilters > 0 || (onClearFilters !== undefined && (filterKey !== '' || searchActive));
  const allActionsOnFilter = selectionActions.every((action) => action.supportsAll === true);
  const pageFrom = view.pageIndex * view.pageSize + 1;
  const pageTo = Math.min(table.rowCount, (view.pageIndex + 1) * view.pageSize);
  const showFooter = !firstLoad && !failedEmpty && !noRows && table.rowCount > Math.min(...table.pageSizeOptions);


  // ----
  // Handlers
  // ----
  const sortBy = (column: DataTableColumn<TData>, multi: boolean): void => {
    const sorting = table.sorting.toggle(column.id, multi);

    announce(sorting
      .map((sort) => labels.sortedBy(columns.find((candidate) => candidate.id === sort.id)?.header ?? sort.id, sort.desc ? 'desc' : 'asc'))
      .join('. '));
  };

  const clearFilters = (): void => {
    table.clearFilters();
    onClearFilters?.();
  };

  const clearSelection = (): void => {
    table.selection.clear();
    gridRef.current?.querySelector<HTMLElement>('thead [role="checkbox"]')?.focus();
  };

  const openRowMenu = (id: string, payload: MenuPayload, anchor?: MenuAnchor): void => {
    setMenuTarget({ payload, anchor });
    menuHandle.open(`${baseId}-menu-${id}`);
  };

  const hasMenu = (id: string | undefined): id is string => id !== undefined && (layouts.get(id)?.menu ?? false);

  const grid = useDataTableGrid(gridRef, {
    onSpace: selectable
      ? (row, shift) => {
        if (row.dataset.rowId) {
          table.selection.toggle(row.dataset.rowId, shift);
        }
      }
      : undefined,
    onRowMenu: (row) => {
      const id = row.dataset.rowId;

      if (hasMenu(id)) {
        openRowMenu(id, { scope: 'row', id });
      }
    }
  });

  const handleContextMenu = (event: React.MouseEvent<HTMLTableSectionElement>): void => {
    const target = event.target as Element;

    /* On links, fields and selected text the browser's own menu stays */
    if (target.closest('a[href], input, textarea, select, [contenteditable="true"]') || (window.getSelection()?.toString() ?? '') !== '') {
      return;
    }

    const id = target.closest<HTMLElement>('tr[data-row-id]')?.dataset.rowId;

    if (!hasMenu(id)) {
      return;
    }

    event.preventDefault();

    const onSelection = selectable && table.selection.isSelected(id);

    openRowMenu(id, onSelection ? { scope: 'selection', id } : { scope: 'row', id }, pointAnchor(event.clientX, event.clientY));
  };


  // ----
  // Lifecycle Events
  // ----

  /* Back from a detail: the code of the row it opened */
  React.useEffect(() => {
    if (!focusRowId || focusedRowRef.current === focusRowId || !rowById.has(focusRowId)) {
      return;
    }

    focusedRowRef.current = focusRowId;

    const row = gridRef.current?.querySelector<HTMLElement>(`tr[data-row-id="${CSS.escape(focusRowId)}"]`);

    /*
     * The link inside the code cell first, the cell after: a cell holding a link has no tab index, so
     * the focus would go nowhere. The grid makes the same choice (a link in a cell takes its focus).
     */
    const codeCell = row?.querySelector<HTMLElement>('[data-kind="code"]');
    const target = codeCell?.querySelector<HTMLElement>('[data-grid-target], a[href]') ?? codeCell;

    target?.scrollIntoView({ block: 'center' });
    target?.focus({ preventScroll: true });
  });


  // ----
  // Render Parts
  // ----
  const renderHeader = (column: DataTableColumn<TData>, index: number): React.ReactNode => {
    const direction = table.sorting.direction(column.id);
    const position = table.sorting.position(column.id);
    const pinned = index === 0 && codeFirst;

    return (
      <TooltipPrimitive.Trigger
        key={column.id}
        handle={tooltipHandle}
        payload={column.header}
        render={(
          <Table.HeaderCell
            data-kind={column.kind}
            align={columnAlign(column)}
            pinned={pinned ? 'start' : undefined}
            style={pinned && selectable ? AFTER_CHECKBOX : undefined}
            sort={column.sortable ? direction : undefined}
            onSort={(event) => sortBy(column, event.shiftKey)}
            onKeyDown={(event) => {
              /* The click a key fires carries no Shift: Shift Enter adds the column itself */
              if (column.sortable && event.key === 'Enter' && event.shiftKey) {
                event.preventDefault();
                sortBy(column, true);
              }
            }}
            className={'min-w-0'}
          />
        )}
      >
        <span data-truncate className={'block min-w-0 truncate'}>{column.header}</span>
        {view.sorting.length > 1 && position > 0 && (
          <span aria-hidden data-slot={'data-table-sort-position'} className={'text-xs font-semibold tabular-nums'}>{position}</span>
        )}
        {position > 1 && direction && <span className={'sr-only'}>{`, ${labels.sortPriority(position, direction)}`}</span>}
      </TooltipPrimitive.Trigger>
    );
  };

  const renderCell = (column: DataTableColumn<TData>, row: TData, rowId: string, index: number): React.ReactNode => {
    const pinned = index === 0 && codeFirst;
    const value = readCellValue(column, row);
    const text = cellText(column, value, formats);

    const cell = (
      <Table.Cell
        key={column.id}
        data-kind={column.kind}
        id={column.kind === 'code' ? `${baseId}-code-${rowId}` : undefined}
        align={columnAlign(column)}
        tone={column.cellTone?.(value, row) ?? 'default'}
        pinned={pinned ? 'start' : undefined}
        style={pinned && selectable ? AFTER_CHECKBOX : undefined}
        className={'min-w-0 truncate'}
      />
    );

    const content = <CellContent column={column} row={row} formats={formats} labels={labels} />;

    if (text === null) {
      return React.cloneElement(cell, undefined, content);
    }

    return (
      <TooltipPrimitive.Trigger key={column.id} handle={tooltipHandle} payload={text} render={cell}>
        {content}
      </TooltipPrimitive.Trigger>
    );
  };

  const renderRowActions = (row: TData, rowId: string): React.ReactNode => {
    const spec = rowActions?.(row);
    const layout = layouts.get(rowId) ?? rowActionLayout(spec);
    const codeId = `${baseId}-code-${rowId}`;

    return (
      <Table.ActionsCell pinned={'end'}>
        {layout.buttons.map((action, index) => {
          if (!action) {

            return <span key={`empty-${index}`} aria-hidden className={'size-control-sm shrink-0'} />;
          }

          return (
            <IconButton
              key={action.id}
              label={action.label}
              icon={action.icon}
              size={'sm'}
              tone={action.tone === 'destructive' ? 'destructive' : 'muted'}
              disabled={action.disabled}
              description={action.disabled ? action.description : undefined}
              to={action.to}
              onClick={action.onSelect}
              aria-describedby={codeId}
              data-grid-skip
              tabIndex={-1}
            />
          );
        })}

        {layout.menu && (
          <SharedMenuTrigger
            handle={menuHandle}
            id={`${baseId}-menu-${rowId}`}
            payload={{ scope: 'row', id: rowId }}
            render={(
              <IconButton
                label={labels.rowMenu}
                icon={<EllipsisGlyph />}
                size={'sm'}
                tone={'muted'}
                aria-describedby={codeId}
                data-grid-target
                onClick={() => setMenuTarget(null)}
              />
            )}
          />
        )}
      </Table.ActionsCell>
    );
  };

  const renderSelectionItems = (useMenuLabel: boolean): React.ReactNode => selectionActions.map((action, index) => {
    const previous = selectionActions[index - 1];
    const separate = action.tone === 'destructive' && previous !== undefined && previous.tone !== 'destructive';

    return (
      <React.Fragment key={action.id}>
        {separate && <Menu.Separator />}
        <Menu.Item
          icon={action.icon}
          tone={action.tone}
          disabled={action.disabled}
          description={action.disabled ? action.description : undefined}
          onSelect={() => action.onSelect(table.selection.value)}
        >
          {useMenuLabel && action.menuLabel ? action.menuLabel(count) : action.label}
        </Menu.Item>
      </React.Fragment>
    );
  });

  const renderMenu = (payload: MenuPayload): React.ReactNode => {
    if (payload.scope === 'selection') {
      return renderSelectionItems(true);
    }

    const row = rowById.get(payload.id);
    const spec = row ? rowActions?.(row) : null;

    return spec?.actions.map((action, index) => {
      const previous = spec.actions[index - 1];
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
            to={action.to}
          >
            {action.label}
          </Menu.Item>
        </React.Fragment>
      );
    });
  };

  const renderState = (): React.ReactNode => {
    let content: React.ReactNode = null;

    if (failedEmpty) {
      const invalid = error?.retryable === false;

      content = (
        <EmptyState tone={invalid ? 'muted' : 'destructive'}>
          <EmptyState.Icon><DataTableGlyph name={invalid ? 'funnelX' : 'alert'} /></EmptyState.Icon>
          <EmptyState.Title>{invalid ? labels.invalidView : labels.error}</EmptyState.Title>
          <EmptyState.Description>{invalid ? labels.invalidViewHint : labels.errorHint}</EmptyState.Description>
          {invalid && canClear && (
            <EmptyState.Actions>
              <Button size={'sm'} fill={'plain'} tone={'destructive'} leading={<ClearGlyph />} onClick={clearFilters}>
                {labels.clearFiltersAndSearch}
              </Button>
            </EmptyState.Actions>
          )}
          {!invalid && onRetry && (
            <EmptyState.Actions>
              <Button size={'sm'} tone={'muted'} onClick={onRetry}>{labels.retry}</Button>
            </EmptyState.Actions>
          )}
        </EmptyState>
      );
    }
    else if (noRows && (filtersActive || !empty)) {
      const withSearch = searchActive || view.globalFilter.trim() !== '';

      content = (
        <EmptyState>
          <EmptyState.Icon><DataTableGlyph name={'searchX'} /></EmptyState.Icon>
          <EmptyState.Title>{labels.noResults}</EmptyState.Title>
          <EmptyState.Description>{labels.noResultsHint}</EmptyState.Description>
          {canClear && (
            <EmptyState.Actions>
              <Button size={'sm'} fill={'plain'} tone={'destructive'} leading={<ClearGlyph />} onClick={clearFilters}>
                {withSearch ? labels.clearFiltersAndSearch : labels.clearFilters}
              </Button>
            </EmptyState.Actions>
          )}
        </EmptyState>
      );
    }
    else if (noRows && empty) {
      content = (
        <EmptyState tone={'primary'}>
          <EmptyState.Icon>{empty.icon}</EmptyState.Icon>
          <EmptyState.Title>{empty.title}</EmptyState.Title>
          {empty.description !== undefined && <EmptyState.Description>{empty.description}</EmptyState.Description>}
          {empty.action && (
            <EmptyState.Actions>
              <Button
                size={'sm'}
                fill={'soft'}
                leading={empty.action.icon}
                to={empty.action.target}
                onClick={empty.action.target ? undefined : empty.action.onClick}
              >
                {empty.action.label}
              </Button>
            </EmptyState.Actions>
          )}
        </EmptyState>
      );
    }

    return content && <Table.Empty data-slot={'data-table-state'}>{content}</Table.Empty>;
  };

  let selectionExtra: React.ReactNode = null;

  if (chosen && table.selection.value.all) {
    selectionExtra = <Button size={'sm'} fill={'plain'} tone={'primary'} onClick={clearSelection}>{labels.clearSelection}</Button>;
  }
  else if (chosen && allActionsOnFilter && table.selection.pageState === 'all' && table.rowCount > count) {
    selectionExtra = (
      <Button size={'sm'} fill={'plain'} tone={'primary'} onClick={table.selection.selectAll}>
        {labels.selectAll(table.rowCount)}
      </Button>
    );
  }


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={0}
      {...rest}
      data-slot={'data-table'}
      data-mode={mode}
      data-status={status}
      className={cn('min-h-0', baseClasses, className)}
    >
      <Stack
        data-slot={'data-table-toolbar'}
        direction={'horizontal'}
        align={'center'}
        gap={'sm'}
        className={'mb-3 min-h-7 min-w-0 shrink-0'}
      >
        {chosen
          ? (
            <SelectionBar
              text={table.selection.value.all
                ? labels.allSelected(count, table.selection.value.excludedIds.length)
                : labels.selected(count)}
              extra={selectionExtra}
              actions={selectionActions.map((action) => ({ ...action, onSelect: () => action.onSelect(table.selection.value) }))}
              inline={inlineSelectionActions}
              onClear={clearSelection}
              labels={{ deselect: labels.deselect, moreActions: labels.moreActions, menu: labels.selectionMenuLabel(count) }}
              className={'min-w-0 flex-1'}
            />
          )
          : (
            <React.Fragment>
              <Stack gap={'sm'} data-slot={'data-table-toolbar-content'} direction={'horizontal'} align={'center'} className={'min-w-0 flex-1'}>
                {toolbar}
              </Stack>
              {searchable && labels.search && (
                <DebouncedSearch
                  name={labels.search.label}
                  placeholder={labels.search.placeholder}
                  clear={labels.search.clear}
                  delay={300}
                  value={view.globalFilter}
                  onValueChange={table.setGlobalFilter}
                  className={'w-56 min-w-0 shrink'}
                />
              )}
              <span data-slot={'data-table-count'} aria-live={'polite'} className={'shrink-0 text-xs text-muted-foreground tabular-nums'}>
                {firstLoad || failedEmpty ? '' : labels.count(table.rowCount)}
              </span>
              <ColumnsMenu
                columns={columns.map((column) => ({
                  id         : column.id,
                  label      : column.header,
                  visible    : isColumnVisible(column, view.columnVisibility),
                  locked     : isColumnLocked(column),
                  description: column.kind === 'code' ? labels.columnsLocked : undefined
                }))}
                onVisibleChange={table.setColumnVisible}
                onReset={table.resetColumns}
                changed={table.changedColumns}
                labels={{
                  columns: labels.columns,
                  reset  : labels.columnsReset,
                  close  : labels.close,
                  changed: labels.columnsChanged
                }}
              />
            </React.Fragment>
          )}
      </Stack>

      <Stack gap={0} data-slot={'data-table-card'} className={'relative min-h-0 overflow-hidden rounded-lg bg-card shadow-sm'}>
        {fetching && <LoadingBar className={'absolute inset-x-0 top-0 z-40'} />}

        <Table
          caption={caption}
          columns={tracks}
          density={density}
          borders={borders}
          striped={striped}
          stickyHeader
          className={'min-h-0'}
          tableProps={{
            ref                 : gridRef,
            role                : 'grid',
            'aria-rowcount'       : firstLoad ? -1 : table.rowCount + (hasFilters ? 2 : 1),
            'aria-multiselectable': selectable || undefined,
            'aria-busy'           : fetching || firstLoad || undefined,
            onKeyDown           : grid.onKeyDown,
            onFocus             : grid.onFocus
          }}
        >
          <Table.Head>
            <Table.Row aria-rowindex={1}>
              {selectable && (
                <Table.HeaderCell data-slot={'data-table-select-all'} pinned={'start'}>
                  <Checkbox
                    aria-label={labels.selectPage}
                    checked={table.selection.pageState === 'all'}
                    indeterminate={table.selection.pageState === 'some'}
                    disabled={table.selection.choosableIds.length === 0}
                    onCheckedChange={table.selection.togglePage}
                  />
                </Table.HeaderCell>
              )}
              {visibleColumns.map(renderHeader)}
              {hasActions && <Table.ActionsHeader label={labels.actionsHeader} pinned={'end'} />}
            </Table.Row>

            {hasFilters && filterLabels && (
              <Table.Row data-slot={'data-table-filters'} aria-rowindex={2} aria-label={filterLabels.row}>
                {selectable && <Table.HeaderCell pinned={'start'} aria-hidden />}
                {visibleColumns.map((column, index) => (
                  <Table.HeaderCell
                    key={column.id}
                    pinned={index === 0 && codeFirst ? 'start' : undefined}
                    style={index === 0 && codeFirst && selectable ? AFTER_CHECKBOX : undefined}
                    className={'min-w-0 px-1 font-normal'}
                  >
                    {column.filter && (
                      <DataTableFilter
                        column={column}
                        value={view.columnFilters[column.id]}
                        onValueChange={(value) => table.setColumnFilter(column.id, value)}
                        labels={filterLabels}
                        yes={labels.yes}
                        no={labels.no}
                      />
                    )}
                  </Table.HeaderCell>
                ))}
                {hasActions && <Table.HeaderCell pinned={'end'} aria-hidden />}
              </Table.Row>
            )}
          </Table.Head>

          <Table.Body onContextMenu={handleContextMenu} className={cn(fetching && 'pointer-events-none opacity-70')}>
            {firstLoad && <Table.SkeletonRows rows={SKELETON_ROWS} />}
            {renderState()}
            {!firstLoad && rows.map((row) => {
              const reason = table.selection.reason(row.original);
              const isChosen = table.selection.isSelected(row.id);
              const modifiers = rowModifiers?.(row.original);

              return (
                <Table.Row
                  key={row.id}
                  data-row-id={row.id}
                  data-grid-row
                  tone={modifiers?.tone}
                  highlighted={modifiers?.highlighted}
                  disabled={modifiers?.disabled}
                  selected={isChosen}
                  aria-selected={selectable ? isChosen : undefined}
                  aria-rowindex={row.index + (hasFilters ? 3 : 2)}
                >
                  {selectable && (
                    <Table.Cell
                      data-slot={'data-table-select-cell'}
                      pinned={'start'}
                      onClick={(event) => {
                        /* The click the checkbox fires for Space: the key has already chosen the row */
                        if (event.detail === 0 && (event.target as Element).closest('[role="checkbox"]')) {
                          return;
                        }

                        table.selection.toggle(row.id, event.shiftKey);
                      }}
                    >
                      {reason === true
                        ? (
                          /* Controlled with no handler of its own: the click of the cell carries Shift, the change does not */
                          <Checkbox aria-label={labels.selectRow(row.original)} checked={isChosen} />
                        )
                        : (
                          <Tooltip content={reason}>
                            <Stack gap={0} as={'span'} data-slot={'data-table-select-blocked'} inline direction={'horizontal'}>
                              <Checkbox aria-label={labels.selectRow(row.original)} checked={false} readOnly />
                            </Stack>
                          </Tooltip>
                        )}
                    </Table.Cell>
                  )}

                  {visibleColumns.map((column, index) => renderCell(column, row.original, row.id, index))}

                  {hasActions && renderRowActions(row.original, row.id)}
                </Table.Row>
              );
            })}
          </Table.Body>
        </Table>

        {showFooter && (
          <Pagination
            pageIndex={view.pageIndex}
            pageSize={view.pageSize}
            rowCount={table.rowCount}
            shown={rows.length}
            pageSizeOptions={table.pageSizeOptions}
            onPageChange={table.setPage}
            onPageSizeChange={table.setPageSize}
            labels={labels}
            className={'shrink-0 border-t border-border ps-3 pe-2'}
          >
            {failedPage && (
              <React.Fragment>
                <span className={'truncate text-destructive'}>
                  {labels.rowsError(pageFrom, pageTo)}
                </span>
                {onRetry && <Button size={'sm'} fill={'plain'} tone={'destructive'} onClick={onRetry}>{labels.retry}</Button>}
              </React.Fragment>
            )}
          </Pagination>
        )}
      </Stack>

      <span className={'sr-only'} aria-live={'polite'}>{announcement}</span>

      <SharedMenu<MenuPayload>
        handle={menuHandle}
        anchor={menuTarget?.anchor}
        label={(payload) => {
          const effective = menuTarget?.payload ?? payload;
          const row = rowById.get(effective.id);

          return effective.scope === 'selection' || !row ? labels.selectionMenuLabel(count) : labels.rowMenuLabel(row);
        }}
        onOpenChange={(open) => {
          if (!open) {
            setMenuTarget(null);
          }
        }}
      >
        {(payload) => renderMenu(menuTarget?.payload ?? payload)}
      </SharedMenu>

      <TruncationTooltip handle={tooltipHandle} />
    </Stack>
  );

}

DataTable.displayName = 'DataTable';
