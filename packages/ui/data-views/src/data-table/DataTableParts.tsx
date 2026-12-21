'use client';

import * as React from 'react';

import { Stack } from '@proedis/ui/layout';

import { Menu } from '@proedis/ui/actions/menu';

import { SearchInput } from '@proedis/ui/forms/search-input';

import { Table } from '@proedis/ui/data/table';

import type { LinkTarget } from '@proedis/ui/core';
import type { ButtonFill } from '@proedis/ui/actions/button';
import type { createSharedMenuHandle } from '@proedis/ui/kit';
import { SharedMenu, SharedMenuTrigger } from '@proedis/ui/kit';

import { isCellContent, rowActionLayout, valueText } from './dataTableState';
import { useVirtualRows } from './useVirtualRows';

import type { DataTableColumn, DataTableRowAction } from './dataTableTypes';


/* --------
 * Types Definition
 * -------- */

/** What the menu of a row is opened with: the name of the row and the actions past the first two */
export interface RowActionsPayload {
  readonly name: string;
  readonly actions: readonly DataTableRowAction[];
}

export type RowActionsHandle = ReturnType<typeof createSharedMenuHandle<RowActionsPayload>>;


/* --------
 * Constants Definition
 * -------- */

/** How long the field waits after the last key before the search reaches the state, and a server */
const SEARCH_DELAY = 300;

/** The field takes the room left up to a ceiling, so the count and the controls stay on its line */
const SEARCH_WIDTH = 'w-full max-w-xs';


/* --------
 * Glyphs
 * -------- */

/** Three dots in a row: the actions of a row past the first two */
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
 * Cell
 * -------- */

/**
 * A cell of a row: its value as text, the node its column draws, or an item from the content it gives.
 * With `onOpen` or `to`, the first value of the row is the trigger that opens it: a button, or a link.
 */
export function DataTableCell<Row>(props: {
  column: DataTableColumn<Row>;
  row: Row;
  onOpen?: () => void;
  to?: LinkTarget;
}): React.ReactNode {
  const { column, onOpen, row, to } = props;

  const drawn = column.cell === undefined ? valueText(column.value?.(row)) : column.cell(row);
  const open = (node: React.ReactNode): React.ReactNode => {
    if (to !== undefined) {
      return <Table.RowTrigger to={to}>{node}</Table.RowTrigger>;
    }

    return onOpen === undefined ? node : <Table.RowTrigger onClick={onOpen}>{node}</Table.RowTrigger>;
  };

  if (isCellContent(drawn)) {
    return <Table.Cell {...drawn} title={open(drawn.title)} />;
  }

  return <Table.Cell>{open(drawn)}</Table.Cell>;
}

DataTableCell.displayName = 'DataTableCell';


/* --------
 * Actions
 * -------- */

/**
 * The actions of a row: up to three buttons, each named by its tooltip, or the first two and a button that
 * opens the menu every row shares with the others. Each takes its own fill and tone, or the fill of the table
 * (`ghost` undeclared) and the quiet ink of the row; the button of the menu takes the fill of the table.
 */
export function RowActions(props: {
  actions: readonly DataTableRowAction[];
  fill: ButtonFill;
  handle: RowActionsHandle;
  id: string;
  moreLabel: string;
  name: string;
}): React.ReactNode {
  const { actions, fill, handle, id, moreLabel, name } = props;

  const { more, shown } = rowActionLayout(actions);

  return (
    <React.Fragment>
      {shown.map((action) => (
        <Table.ActionIconButton
          key={action.key}
          size={'sm'}
          label={action.label}
          icon={action.icon}
          fill={action.fill ?? fill}
          tone={action.tone === 'default' ? undefined : action.tone}
          disabled={action.disabled}
          onClick={action.onSelect}
        />
      ))}
      {more.length > 0 && (
        <SharedMenuTrigger
          handle={handle}
          id={id}
          payload={{ name, actions: more }}
          render={<Table.ActionIconButton size={'sm'} fill={fill} label={moreLabel} icon={<MoreGlyph />} />}
        />
      )}
    </React.Fragment>
  );
}

RowActions.displayName = 'RowActions';

/** The one menu of the actions of every row of a table, opened by the trigger of a row with its actions */
export function RowActionsMenu(props: { handle: RowActionsHandle; label: (name: string) => string }): React.ReactNode {
  const { handle, label } = props;

  return (
    <SharedMenu handle={handle} label={(payload) => label(payload.name)}>
      {(payload) => payload.actions.map((action) => (
        <Menu.Item
          key={action.key}
          icon={action.icon}
          tone={action.tone === 'destructive' ? 'destructive' : 'default'}
          disabled={action.disabled}
          onSelect={action.onSelect}
        >
          {action.label}
        </Menu.Item>
      ))}
    </SharedMenu>
  );
}

RowActionsMenu.displayName = 'RowActionsMenu';


/* --------
 * Search
 * -------- */

/**
 * The search of the table: the field shows every key at once, and the state gets the text once typing
 * stops, so a server is asked once per search. A search the state changes from outside (a reset, an
 * address) reaches the field; the one the field just committed does not overwrite what is typed since.
 */
export function DataTableSearch(props: {
  value: string;
  onSearch: (search: string) => void;
  label: string;
  placeholder?: string;
  clear: string;
}): React.ReactNode {
  const { clear, label, onSearch, placeholder, value } = props;

  const [ text, setText ] = React.useState(value);
  const [ committed, setCommitted ] = React.useState(value);
  const timerRef = React.useRef<number | undefined>(undefined);

  if (value !== committed) {
    setCommitted(value);
    setText(value);
  }

  React.useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleValueChange = (next: string): void => {
    setText(next);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCommitted(next);
      onSearch(next);
    }, SEARCH_DELAY);
  };

  return (
    <Stack gap={0} data-slot={'data-table-search'} className={SEARCH_WIDTH}>
      <SearchInput
        size={'sm'}
        aria-label={label}
        placeholder={placeholder}
        labels={{ clear }}
        value={text}
        onValueChange={handleValueChange}
      />
    </Stack>
  );
}

DataTableSearch.displayName = 'DataTableSearch';


/* --------
 * Virtual rows
 * -------- */

/** What a row drawn by the virtualizer carries, so it is measured once it is on screen */
export interface VirtualRowProps {
  readonly ref: (element: HTMLElement | null) => void;
  readonly 'data-index': number;
}

/**
 * The rows of a virtualized body: those near the view, between two spacers that keep the room of the
 * others. The scroller is the root of the table inside `frame`; a row starts at `estimate` and is
 * measured once drawn, so a row of two lines takes its own height.
 */
/**
 * A line of no height after the last row of a list, which asks for more once it comes within a screen of
 * the view. Watched again when the count of rows changes, so a page too short to scroll asks for the next
 */
export function EndSentinel(props: { count: number; onEnd: () => void }): React.ReactNode {
  const { count, onEnd } = props;

  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const element = ref.current;

    if (element === null || typeof IntersectionObserver === 'undefined') {
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        onEnd();
      }
    }, { rootMargin: '0px 0px 100% 0px' });

    observer.observe(element);

    return () => observer.disconnect();
  }, [ count, onEnd ]);

  return <div ref={ref} aria-hidden data-slot={'data-table-end'} className={'h-px'} />;
}

EndSentinel.displayName = 'EndSentinel';

/** How many rows before the last one a virtualized table asks for more */
const END_DISTANCE = 10;

export function VirtualRows<Row>(props: {
  rows: readonly Row[];
  frame: React.RefObject<HTMLElement | null>;
  estimate: number;
  render: (row: Row, measure: VirtualRowProps) => React.ReactNode;
  onEnd?: () => void;
}): React.ReactNode {
  const { estimate, frame, onEnd, render, rows } = props;

  const { items, measureElement, totalSize } = useVirtualRows({
    count           : rows.length,
    getScrollElement: () => frame.current?.querySelector<HTMLElement>('[data-slot="table"]') ?? null,
    estimate
  });

  /* Rows that left since the engine last counted them are not drawn: the next measure draws the rest */
  const drawn = items.filter((item) => item.index < rows.length);
  const last = drawn.at(-1);
  const before = drawn[0]?.start ?? 0;
  const after = last === undefined ? 0 : Math.max(0, totalSize - last.end);

  /* The end is near when a row of the last few is drawn: told after the paint, once per count of rows */
  const near = last !== undefined && last.index >= rows.length - END_DISTANCE;

  React.useEffect(() => {
    if (near) {
      onEnd?.();
    }
  }, [ near, onEnd, rows.length ]);

  return (
    <React.Fragment>
      <Table.Spacer height={before} />
      {drawn.map((item) => render(rows[item.index], { ref: measureElement, 'data-index': item.index }))}
      <Table.Spacer height={after} />
    </React.Fragment>
  );
}

VirtualRows.displayName = 'VirtualRows';
