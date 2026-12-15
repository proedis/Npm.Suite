'use client';

import * as React from 'react';

import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { Surface } from '@proedis/ui/display/surface';

import { isCellContent, valueText } from './dataTableState';

import type { DataTableColumn } from './dataTableTypes';
import type { DataTableEntry, DataTableGroup, DataTableRow } from './useDataTable';


/* --------
 * Types Definition
 * -------- */

/** How a table drawn as cards draws a row: a card of fields, or a line of a list */
export type DataTableCardLayout = 'card' | 'list';

/** What the cards are given by the table: the columns, how to draw what each row adds */
export interface DataTableCardsProps<Row> {
  readonly entries: readonly DataTableEntry<Row>[];
  readonly columns: readonly DataTableColumn<Row>[];
  readonly layout: DataTableCardLayout;
  readonly renderSelect?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderActions?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderDetail?: (row: DataTableRow<Row>) => React.ReactNode;
  readonly renderGroup: (group: DataTableGroup) => React.ReactNode;
  readonly onOpen?: (row: Row) => void;
}


/* --------
 * Constants Definition
 * -------- */

/** The name of a card that opens it: text that is a button, with the focus of a control */
const OPEN = [
  'min-w-0 cursor-pointer truncate rounded-sm text-start font-medium',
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


/* --------
 * Component Definition
 * -------- */

/**
 * The rows of a table drawn as cards, for a screen too narrow for its columns: each row a card, its box,
 * its name and its actions at the top, the other columns under it as a header over a value; or, with
 * `layout="list"`, a line of a list, the name and the values after it on one line. Groups stand between
 * them as rows of their own.
 */
export function DataTableCards<Row>(props: DataTableCardsProps<Row>): React.ReactNode {
  const { columns, entries, layout, onOpen, renderActions, renderDetail, renderGroup, renderSelect } = props;

  const title = columns.find((column) => column.card === 'title') ?? columns[0];
  const fields = columns.filter((column) => column !== title && column.card !== 'hidden');

  return (
    <Stack as={'ul'} gap={layout === 'card' ? 'sm' : 0} data-slot={'data-table-cards'} data-layout={layout}>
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
                  {onOpen === undefined
                    ? <span className={'min-w-0 truncate font-medium'}>{name}</span>
                    : (
                      <button type={'button'} data-slot={'data-table-card-open'} className={OPEN} onClick={() => onOpen(row.original)}>
                        {name}
                      </button>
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
