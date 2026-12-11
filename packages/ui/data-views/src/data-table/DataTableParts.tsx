'use client';

import * as React from 'react';

import { Menu } from '@proedis/ui/actions/menu';

import { Table } from '@proedis/ui/data/table';

import type { createSharedMenuHandle } from '@proedis/ui/kit';
import { SharedMenu, SharedMenuTrigger } from '@proedis/ui/kit';

import { isCellContent, rowActionLayout, valueText } from './dataTableState';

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
 * With `onOpen`, the first value of the row is the trigger that opens it.
 */
export function DataTableCell<Row>(props: { column: DataTableColumn<Row>; row: Row; onOpen?: () => void }): React.ReactNode {
  const { column, onOpen, row } = props;

  const drawn = column.cell === undefined ? valueText(column.value?.(row)) : column.cell(row);
  const open = (node: React.ReactNode): React.ReactNode => (
    onOpen === undefined ? node : <Table.RowTrigger onClick={onOpen}>{node}</Table.RowTrigger>
  );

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
 * The actions of a row: up to three ghost buttons, each named by its tooltip, or the first two and a
 * button that opens the menu every row shares with the others.
 */
export function RowActions(props: {
  actions: readonly DataTableRowAction[];
  handle: RowActionsHandle;
  id: string;
  moreLabel: string;
  name: string;
}): React.ReactNode {
  const { actions, handle, id, moreLabel, name } = props;

  const { more, shown } = rowActionLayout(actions);

  return (
    <React.Fragment>
      {shown.map((action) => (
        <Table.ActionIconButton
          key={action.key}
          size={'sm'}
          label={action.label}
          icon={action.icon}
          tone={action.tone === 'destructive' ? 'destructive' : undefined}
          disabled={action.disabled}
          onClick={action.onSelect}
        />
      ))}
      {more.length > 0 && (
        <SharedMenuTrigger
          handle={handle}
          id={id}
          payload={{ name, actions: more }}
          render={<Table.ActionIconButton size={'sm'} label={moreLabel} icon={<MoreGlyph />} />}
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
          tone={action.tone}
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
