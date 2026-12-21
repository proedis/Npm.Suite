---
name: proedis-ui-data
description: "Show records with @proedis/data-views: DataTable (columns as data, one plain state for order, pages, search, filters, choice), DataList (the same engine drawn as items), and the views fed by a query, QueryTable and InfiniteQueryTable on any query, PaginatedTable, InfiniteTable, PaginatedList and InfiniteList on an Orbit endpoint through @proedis/react-query, with orbitParams for the request, and ModalSelector, the choice of rows from a table in a dialog. Use it whenever you create or change a table, a list of records, its filters, the query behind it or a dialog that chooses records in a project that uses @proedis/ui."
---

# Tables and lists with Proedis Data views

Written for `@proedis/data-views` 0.1, on `@proedis/ui` 3. One engine, `useDataTable`, behind every view: the
columns are definitions, the state is one plain object, every word comes in through `labels`.

## Which one to reach for

| You have | Reach for |
| --- | --- |
| Every row in memory | `DataTable` (`@proedis/data-views/data-table`) |
| Thousands of rows in memory | `DataTable` with `virtualized`, `paginate={false}`, a bounded height, columns of a `width` or that `grow` |
| An Orbit endpoint of a list, a page at a time | `PaginatedTable` (`@proedis/data-views/client`) |
| An Orbit endpoint, more rows as it scrolls | `InfiniteTable` (`@proedis/data-views/client`) |
| A query of your own (`useQuery`, `useInfiniteQuery`) | `QueryTable` or `InfiniteQueryTable` with `useTableState` (`@proedis/data-views/query`) |
| The same records as a list of items | `DataList`, or `PaginatedList`, `InfiniteList`, `QueryList`, `InfiniteQueryList` |
| An action that picks records from a long list ("Add vehicle types") | `ModalSelector` (`@proedis/data-views/modal-selector`) |
| A table with no data and no engine (a summary, a static grid) | the parts of `@proedis/ui/data/table` |

```bash
yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react @tanstack/react-table dayjs
# only for the client subpath, the views on an Orbit endpoint
yarn add @proedis/react-query @tanstack/react-query
```

```css
@import 'tailwindcss';
@import '@proedis/ui';
@import '@proedis/dates';
@import '@proedis/data-views';
```

⚠️ Without the last line the table renders with no style of its own, and nothing reports it.

## A table in memory

```tsx
import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn, DataTablePagedLabels } from '@proedis/data-views/data-table';

interface Customer { id: string; name: string; town: string; bins: number }

const COLUMNS: readonly DataTableColumn<Customer>[] = [
  { name: 'name', header: 'Name', value: (customer) => customer.name, sortable: true, hideable: false },
  { name: 'town', header: 'Town', value: (customer) => customer.town, sortable: true },
  { name: 'bins', header: 'Bins', value: (customer) => customer.bins, align: 'end', sortable: true }
];

const LABELS = {
  pagination: {
    navigation  : 'Pages of the customers',
    first       : 'First page',
    previous    : 'Previous page',
    next        : 'Next page',
    last        : 'Last page',
    range       : ({ from, to, total }) => (total === undefined ? `${from}–${to}` : `${from}–${to} of ${total}`),
    pageSize    : (size) => `${size} per page`,
    pageSizeMenu: 'Customers per page'
  },
  search: { field: 'Search the customers', placeholder: 'Name, town…', clear: 'Clear the search' },
  count : (total) => `${total} customers`
} satisfies DataTablePagedLabels;

export function Customers(props: { rows: readonly Customer[] }): React.ReactNode {
  return (
    <DataTable
      caption={'Customers'}
      columns={COLUMNS}
      rows={props.rows}
      rowKey={(customer) => customer.id}
      empty={'No customer'}
      labels={LABELS}
    />
  );
}
```

- `value` is what a column sorts by, searches and shows as text; `cell` draws it, a node or
  `{ leading, title, description }`. A column with a `cell` alone does not sort.
- A date or a boolean has no text of its own: its column formats it in `cell`.
- `selectable` with `rowName`, `rowActions`, `rowState`, `onRowOpen`, `filters`, `cards`, `rowDetail`, `aggregate`,
  `groupable`, `resizable`, `persistence`: each asks for its words in `labels`, and the types say which.

## A table on an Orbit endpoint

```tsx
import * as React from 'react';

import { PaginatedTable } from '@proedis/data-views/client';

import type { DataTableColumn, DataTablePagedLabels } from '@proedis/data-views/data-table';

interface Round { id: string; code: string; stops: number }

const COLUMNS: readonly DataTableColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.code, sortable: true },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, align: 'end', sortable: true }
];

export function Rounds(props: { labels: DataTablePagedLabels & { retry: string } }): React.ReactNode {
  return (
    <PaginatedTable<Round>
      caption={'Rounds'}
      endpoint={[ 'rounds' ]}
      defaultOrder={'-scheduledAt'}
      orderBy={{ code: 'code', stops: 'stops' }}
      columns={COLUMNS}
      rowKey={(round) => round.id}
      errorMessage={() => 'The rounds could not be loaded.'}
      empty={'No round'}
      labels={props.labels}
    />
  );
}
```

- Inside a `ClientWithQueryProvider` of `@proedis/react-query`. `request={{ transformer, params }}` passes the
  transformer of one row and the params a page fixes.
- The state is the request, written by `orbitParams`: `_page` from 1, `_pageSize`, `_orderBy` with `-` for
  descending, the search, each filter under its `param`, a period as `>YYYY-MM-DD 00:00:00&<YYYY-MM-DD 23:59:59`.
- A failed query with no page shows `errorMessage` and a retry; a refresh keeps the page on screen, busy.
- Need the state outside (a link, a count elsewhere)? Build the same with `useTableState`, `orbitParams` and
  `QueryTable` from `@proedis/data-views/query`.

## A list

`DataList` takes `fields` (columns never drawn: what the search, the order and the filters read) and `item`
(`{ leading, eyebrow, title, description, trailing }` or a node); every other prop is `DataTable`'s. The views of a
query have their list too, with the same props as their table.

## A choice in a dialog

`ModalSelector` is a `Dialog` with a `DataTable` in its body: the same `columns`, `rows`, `rowKey`, `filters` and
`mode="server"` (with `total`, `state`, `onStateChange`), and the words of the table in `labels.table`. Without
`multiple` a press on a row chooses it (`value: Row | null`, `onConfirm(row)`); with it the boxes, or a press on a row, choose across
the pages (`value: readonly Row[]`, `onConfirm(rows)`, `discard` and `labels.selection` required). The value is the rows
themselves; the server's request never carries the choice. `unavailable(row)` returns `{ note, reason }` for a row
that cannot be chosen: keep such rows in the list, with their note. An `onConfirm` that returns a promise keeps the
dialog open under its veil until it settles, `labels.confirmError` when it rejects. Never build this by hand around a
`DataTable` in a `Dialog`, and never use it for a field of a form with a dozen options: that is a `Select` or a
`MultiSelect`.

## Rules that are easy to break

- **No text inside.** Every visible string and accessible name is in `labels`: the package ships none.
- **The state is plain data.** Keep it with `state` and `onStateChange`, or let the table keep it; never reach into
  TanStack Table, which the engine hides.
- **`persistence` keeps preferences only** (order, size, columns, widths, pins, group), never the page, the search
  or the filters.
- **A virtualized table** needs a bounded height (`height="fill"` or `maxHeight`) and columns whose width the rows
  cannot change; the types refuse the rest.

## Looking things up

When the Proedis UI MCP server is connected (`@proedis/mcp`): `get_item_doc` on `DataTable`, `QueryTable`,
`DataList`, `ModalSelector`, `FiltersBar`, `get_item_props` for their props. Without it:
https://platform.container.proedis.com/llms.txt, the Proedis Data views group.
