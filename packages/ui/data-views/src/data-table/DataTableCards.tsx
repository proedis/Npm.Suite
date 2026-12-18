'use client';

import * as React from 'react';

import { cn, linkProps } from '@proedis/ui/core';
import type { LinkTarget } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Surface } from '@proedis/ui/display/surface';

import { useLinkNavigate } from '@proedis/ui/actions/link';

import { isCellContent, valueText } from './dataTableState';

import type { DataTableCellContent, DataTableColumn } from './dataTableTypes';
import type { DataTableEntry, DataTableGroup, DataTableRow } from './useDataTable';


/* --------
 * Types Definition
 * -------- */

/** How a table drawn as cards draws a row: a card of fields, a line of a list, or an item of a list */
export type DataTableCardLayout = 'card' | 'list' | 'item';

/** What the cards are given by the table: the columns, how to draw what each row adds */
export interface DataTableCardsProps<Row> {
  readonly entries: readonly DataTableEntry<Row>[];
  readonly columns: readonly DataTableColumn<Row>[];
  readonly layout: DataTableCardLayout;
  readonly label: string;
  readonly item?: (row: Row) => React.ReactNode | DataTableCellContent;
  readonly renderSelect?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderActions?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderDetail?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderGroup: (group: DataTableGroup) => React.ReactNode;
  readonly onOpen?: (row: Row) => void;
  readonly to?: (row: Row) => LinkTarget;
}


/* --------
 * Constants Definition
 * -------- */

/** The name of a card that opens it: text that is a button, with the focus of a control; disabled, no hand */
const OPEN = [
  'min-w-0 cursor-pointer truncate rounded-sm text-start font-medium data-disabled:cursor-default',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring'
].join(' ');


/* --------
 * Helpers
 * -------- */

/** What a column shows of a row in a card: its node, or the title and the line of an item, as text */
function CardValue<Row>(props: { column: DataTableColumn<Row>; row: Row }): React.ReactNode {
  const { column, row } = props;

  const drawn = column.cell === undefined ? valueText(column.value?.(row)) : column.cell(row);

  if (!isCellContent(drawn)) {
    return drawn;
  }

  return (
    <Stack direction={'horizontal'} align={'center'} gap={'sm'} data-slot={'data-table-card-item'} className={'min-w-0'}>
      {drawn.leading}
      <Stack gap={0} className={'min-w-0'}>
        <span className={'truncate'}>{drawn.title}</span>
        {drawn.description !== undefined && <span className={'truncate text-xs text-muted-foreground'}>{drawn.description}</span>}
      </Stack>
    </Stack>
  );
}


/** A row drawn as an item of a list: an avatar or an icon, the eyebrow, the title and its line, the tail */
function ItemValue(props: { drawn: React.ReactNode | DataTableCellContent }): React.ReactNode {
  const { drawn } = props;

  if (!isCellContent(drawn)) {
    return drawn;
  }

  return (
    <Item gap={'sm'} data-slot={'data-table-item'} className={'min-w-0 flex-1'}>
      {drawn.leading !== undefined && <Item.Icon>{drawn.leading}</Item.Icon>}
      <Item.Heading>
        {drawn.eyebrow !== undefined && <Heading.Eyebrow>{drawn.eyebrow}</Heading.Eyebrow>}
        <Heading.Title lines={1}>{drawn.title}</Heading.Title>
        {drawn.description !== undefined && <Heading.Description lines={1}>{drawn.description}</Heading.Description>}
      </Item.Heading>
      {drawn.trailing !== undefined && <Item.Trailing>{drawn.trailing}</Item.Trailing>}
    </Item>
  );
}


/** What a column says of a row as text, for a line of a list: its cell when it is text, else its value */
function textOf<Row>(column: DataTableColumn<Row>, row: Row): string | undefined {
  const drawn = column.cell?.(row);

  if (typeof drawn === 'string' || typeof drawn === 'number') {
    return String(drawn);
  }

  if (drawn !== undefined && isCellContent(drawn) && (typeof drawn.title === 'string' || typeof drawn.title === 'number')) {
    return String(drawn.title);
  }

  return valueText(column.value?.(row));
}


/**
 * The control that opens a row of the cards: a link when the row leads somewhere, through the router of the
 * `LinkProvider`, so Ctrl, Cmd and the middle button open it in a new tab; a button when the caller opens it.
 * A disabled row opens nothing, as `Table.RowTrigger` does in the table: the button is disabled, the link
 * points nowhere (no `href`, so neither a press nor a new tab can follow it), is announced as a disabled link
 * and leaves the order of the keyboard
 */
function OpenControl(props: {
  children: React.ReactNode;
  className: string;
  disabled: boolean;
  onOpen?: () => void;
  slot: string;
  to?: LinkTarget;
}): React.ReactNode {
  const { children, className, disabled, onOpen, slot, to } = props;

  const navigate = useLinkNavigate();

  if (to !== undefined) {
    const link = linkProps(to, navigate);

    return (
      <a
        data-slot={slot}
        data-disabled={disabled || undefined}
        className={className}
        href={disabled ? undefined : link.href}
        role={disabled ? 'link' : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        onClick={disabled ? undefined : link.onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <button
      type={'button'}
      data-slot={slot}
      data-disabled={disabled || undefined}
      className={className}
      disabled={disabled}
      onClick={onOpen}
    >
      {children}
    </button>
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * The rows as the items of one list on a surface, a line between them: the box, the item (pressed to open
 * the row when it opens), the actions. What a list fed by a query draws
 */
function ItemList<Row>(props: Omit<DataTableCardsProps<Row>, 'layout'>): React.ReactNode {
  const { columns, entries, item, label, onOpen, renderActions, renderDetail, renderGroup, renderSelect, to } = props;

  const title = columns.find((column) => column.card === 'title') ?? columns[0];

  /** The item of a row: what `item` draws, or the first column as a title */
  const drawnOf = (row: Row): React.ReactNode | DataTableCellContent => {
    if (item !== undefined) {
      return item(row);
    }

    if (title === undefined) {
      return null;
    }

    return title.cell === undefined ? { title: valueText(title.value?.(row)) } : title.cell(row);
  };

  return (
    <Surface data-slot={'data-table-items'} className={'overflow-hidden'}>
      <Stack as={'ul'} gap={0} divided aria-label={label} data-slot={'data-table-item-list'}>
        {entries.map((entry) => {
          if (entry.kind === 'group') {
            return <li key={`group:${entry.group.key}`} data-slot={'data-table-cards-group'}>{renderGroup(entry.group)}</li>;
          }

          const { row } = entry;

          return (
            <Stack
              as={'li'}
              key={row.id}
              gap={0}
              data-slot={'data-table-item-row'}
              data-selected={row.selected || undefined}
              data-disabled={row.state.disabled || undefined}
              className={'data-selected:bg-primary-soft data-disabled:text-muted-foreground'}
            >
              <Stack direction={'horizontal'} align={'center'} gap={'sm'} className={'px-sm py-xs'}>
                {renderSelect?.(row)}
                {onOpen === undefined && to === undefined
                  ? <ItemValue drawn={drawnOf(row.original)} />
                  : (
                    <OpenControl
                      slot={'data-table-item-open'}
                      className={cn(OPEN, 'flex-1 font-normal')}
                      disabled={row.state.disabled === true}
                      onOpen={onOpen === undefined ? undefined : () => onOpen(row.original)}
                      to={to?.(row.original)}
                    >
                      <ItemValue drawn={drawnOf(row.original)} />
                    </OpenControl>
                  )}
                {renderActions !== undefined && (
                  <Stack direction={'horizontal'} align={'center'} gap={0} data-slot={'data-table-card-actions'}>
                    {renderActions(row)}
                  </Stack>
                )}
              </Stack>
              {row.expanded && <div className={'px-sm pb-sm'}>{renderDetail?.(row)}</div>}
            </Stack>
          );
        })}
      </Stack>
    </Surface>
  );
}

ItemList.displayName = 'DataTableItemList';

/**
 * The rows of a table drawn as cards, for a screen too narrow for its columns: each row a card, its box,
 * its name and its actions at the top, the other columns under it as a header over a value; or, with
 * `layout="list"`, a line of a list, the name and the values after it on one line. Groups stand between
 * them as rows of their own.
 */
export function DataTableCards<Row>(props: DataTableCardsProps<Row>): React.ReactNode {
  const { columns, entries, item, label, layout, onOpen, renderActions, renderDetail, renderGroup, renderSelect, to } = props;

  if (layout === 'item') {
    return (
      <ItemList
        label={label}
        columns={columns}
        entries={entries}
        item={item}
        onOpen={onOpen}
        to={to}
        renderActions={renderActions}
        renderDetail={renderDetail}
        renderGroup={renderGroup}
        renderSelect={renderSelect}
      />
    );
  }

  const title = columns.find((column) => column.card === 'title') ?? columns[0];
  const fields = columns.filter((column) => column !== title && column.card !== 'hidden');

  return (
    <Stack as={'ul'} gap={layout === 'card' ? 'sm' : 0} aria-label={label} data-slot={'data-table-cards'} data-layout={layout}>
      {entries.map((entry) => {
        if (entry.kind === 'group') {
          return <li key={`group:${entry.group.key}`} data-slot={'data-table-cards-group'} className={'pt-sm'}>{renderGroup(entry.group)}</li>;
        }

        const { row } = entry;
        const name = title === undefined ? null : <CardValue column={title} row={row.original} />;

        return (
          <Surface
            as={'li'}
            key={row.id}
            data-slot={'data-table-card'}
            data-selected={row.selected || undefined}
            data-disabled={row.state.disabled || undefined}
            radius={layout === 'list' ? 'none' : 'default'}
            className={cn(
              'p-sm data-selected:bg-primary-soft data-disabled:text-muted-foreground',
              layout === 'list' && 'border-x-0 border-t-0'
            )}
          >
            <Stack gap={'xs'}>
              <Stack direction={'horizontal'} align={'center'} gap={'sm'} data-slot={'data-table-card-header'}>
                {renderSelect?.(row)}
                <Stack gap={0} className={'min-w-0 flex-1'}>
                  {onOpen === undefined && to === undefined
                    ? <span className={'min-w-0 truncate font-medium'}>{name}</span>
                    : (
                      <OpenControl
                        slot={'data-table-card-open'}
                        className={OPEN}
                        disabled={row.state.disabled === true}
                        onOpen={onOpen === undefined ? undefined : () => onOpen(row.original)}
                        to={to?.(row.original)}
                      >
                        {name}
                      </OpenControl>
                    )}
                  {layout === 'list' && fields.length > 0 && (
                    <span className={'truncate text-xs text-muted-foreground'}>
                      {fields.map((column) => textOf(column, row.original)).filter(Boolean).join(' · ')}
                    </span>
                  )}
                </Stack>
                {renderActions !== undefined && (
                  <Stack direction={'horizontal'} align={'center'} gap={0} data-slot={'data-table-card-actions'}>
                    {renderActions(row)}
                  </Stack>
                )}
              </Stack>

              {layout === 'card' && fields.length > 0 && (
                <Stack as={'dl'} columns={2} gap={'sm'} data-slot={'data-table-card-fields'} className={'text-sm'}>
                  {fields.map((column) => (
                    <Stack key={column.name} gap={0} data-slot={'data-table-card-field'} className={'min-w-0'}>
                      <dt className={'truncate text-xs text-muted-foreground'}>{column.header}</dt>
                      <dd className={'min-w-0 truncate'}><CardValue column={column} row={row.original} /></dd>
                    </Stack>
                  ))}
                </Stack>
              )}

              {row.expanded && renderDetail?.(row)}
            </Stack>
          </Surface>
        );
      })}
    </Stack>
  );
}

DataTableCards.displayName = 'DataTableCards';
