<div align="center">

# `@proedis/data-views`

**The views of data in the Proedis interface, built on `@proedis/ui`: a table run by its engine, and the filters of a list.** 🗂️

[![npm](https://img.shields.io/npm/v/@proedis/data-views.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/data-views)
[![license](https://img.shields.io/npm/l/@proedis/data-views.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

| Subpath | Exports |
| --- | --- |
| `@proedis/data-views/data-table` | `DataTable`, a table that searches its rows, sorts them by the header pressed, cuts them into pages, lets a person choose its columns and its rows (the bar of the choice, every row but some), with up to three actions on a row and its look from a function, in memory or on a server (`mode="server"`), its preferences kept through `persistence`; `useDataTable`, the same engine alone; the rules of its state as pure functions, for a server that sorts, pages and chooses the same way (`nextSort`, `sortDirection`, `compareValues`, `pageCount`, `clampPage`, `pageForSize`, `isColumnVisible`, `isRowSelected`, `selectionCount`, `EMPTY_SELECTION`, `matchesSearch`, `searchText`, `preferencesOf`, `DEFAULT_PAGE_SIZES`) |
| `@proedis/data-views/filters-bar` | `FiltersBar`: search, a button per filter, "More filters", "Clear filters", and the `DateRange` of its date filters |
| `@proedis/data-views/data-list` | `DataList`, a list of records on the engine of `DataTable`: the same state and words, drawn as the items of one list |
| `@proedis/data-views/query` | `QueryTable`, a table on a query of any library, read by its shape; `InfiniteQueryTable`, the same on an infinite query, more rows as it scrolls; `QueryList` and `InfiniteQueryList`, the two drawn as a `DataList`; `useTableState`, the state kept by the page; `orbitParams`, `orbitOrder`, `orbitPeriod`, that state as the request of an Orbit endpoint of a list |
| `@proedis/data-views/modal-selector` | `ModalSelector`, the choice of one row or of many from a `DataTable` in a `Dialog`, in memory or from a server: the value is the rows themselves, a row that cannot be chosen says why, the confirmation may be a promise |
| `@proedis/data-views/client` | `PaginatedTable`, `InfiniteTable`, `PaginatedList` and `InfiniteList`, the same on `usePaginatedClientQuery` and `useInfiniteClientQuery` of `@proedis/react-query`: the only subpath that needs the two optional peers |

`FiltersBar` is the component that lived under `@proedis/ui/data` until `@proedis/ui` 2.x. `DataTable`
is drawn with the parts of a table of `@proedis/ui/data/table`. ⚠️ 0.x on purpose: the table grows piece
by piece (selection, actions, a server behind it), and the lists fed by a query come after it.

## 📦 Installation

```bash
yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react @tanstack/react-table dayjs
```

None of the peers is optional here: the filters open popovers of Base UI, a period is picked on the
calendar of `@proedis/dates`, which reads dates with dayjs, and the table runs on TanStack Table.

| Peer | Range | Why |
| --- | --- | --- |
| `@proedis/ui` | `^3.0.0` | the buttons, the lists, the search, and the kit |
| `@proedis/dates` | `^0.1.0` | the calendar of the date filters |
| `@base-ui/react` | `^1.7.0` | the popovers and the tooltips |
| `@tanstack/react-table` | `^9.3.1` | the engine of the table: order, pages, columns on screen |
| `dayjs` | `^1.11.0` | the dates of the calendar |
| `react` | `>=19.0.0 <20.0.0` | compiled with the React Compiler, like ui |
| `tailwindcss` | `^4.1.5` | the stylesheet registers the package's classes |
| `@proedis/react-query` | `^2.0.0`, optional | `PaginatedTable` asks its pages through it; `client` only |
| `@tanstack/react-query` | `^5.0.0`, optional | `keepPreviousData`, for the same; `client` only |

Then the stylesheets, in this order:

```css
@import '@proedis/ui';
@import '@proedis/dates';
@import '@proedis/data-views';
```

⚠️ Without the last line the table and the filters render with no style of their own: their classes are generated only
when Tailwind scans this package.

## 🚀 Quick start

A table of rounds held in memory, sorted, paged, its columns chosen by the reader:

```tsx
import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn, DataTablePagedLabels } from '@proedis/data-views/data-table';

interface Round {
  id: string;
  code: string;
  district: string;
  stops: number;
}

const COLUMNS: DataTableColumn<Round>[] = [
  { name: 'code', header: 'Round', value: (round) => round.code, sortable: true, hideable: false },
  { name: 'district', header: 'District', value: (round) => round.district, sortable: true, grow: true },
  { name: 'stops', header: 'Stops', value: (round) => round.stops, sortable: true, sortDescFirst: true, align: 'end' }
];

export function Rounds(props: { rounds: Round[] | undefined; labels: DataTablePagedLabels }): React.ReactNode {
  return (
    <DataTable
      caption={'Rounds'}
      columns={COLUMNS}
      rows={props.rounds}
      rowKey={(round) => round.id}
      empty={'No round today'}
      labels={props.labels}
    />
  );
}
```

And the filters of a list:

```tsx
import * as React from 'react';

import { FiltersBar } from '@proedis/data-views/filters-bar';

import type { FiltersBarLabels } from '@proedis/data-views/filters-bar';

const STATUSES = [
  { value: 'planned', label: 'Planned' },
  { value: 'late', label: 'Late' }
];

export function RoundFilters(props: { labels: FiltersBarLabels }): React.ReactNode {
  const [ search, setSearch ] = React.useState('');
  const [ status, setStatus ] = React.useState<string[]>([]);

  return (
    <FiltersBar
      search={{ value: search, onValueChange: setSearch, label: 'Search rounds' }}
      filters={[ { id: 'status', label: 'Status', multiple: true, options: STATUSES, value: status, onValueChange: setStatus } ]}
      onClear={() => setStatus([])}
      labels={props.labels}
    />
  );
}
```

## 📖 API

`FiltersBar` has its page on the documentation site, with the props, the slots and the variables of the
theme it reads: [platform.container.proedis.com](https://platform.container.proedis.com), in the section
Proedis Data views. What is worth knowing before using it:

- **The filters hold no value.** `FiltersBar` takes each filter's value and change from the page: a list
  (one value or several), a list searched on the server (the panel of the Combobox), a period from the
  calendar alone. The buttons never shrink: the ones that do not fit go into "More filters", counted
  again when the width changes or a list closes, never with a list open.
- **The columns of a table are data.** `DataTable` and `useDataTable` take an array of definitions, with
  the names of the props of `Table.Column`, because the engine has to know the columns off screen too.
  A column reads its rows through `value` (what it sorts by, and shows as text) and draws them with `cell`
  (a node, or `{ leading, title, description }` for an item); one with a `cell` alone does not sort.
- **One state, plain data.** The order, the page (from 1), its size and the columns a person moved off
  their default, kept by the table or by the caller (`state` and `onStateChange`, which gets what changed).
- **The rows chosen are `{ all, ids }`**: the rows named, or every row but the ones named, so "every
  row but three" holds on a server that never sent them all. The actions of the bar receive the choice,
  its count and the rows in memory it reaches. The bar is drawn with its words (`labels.selection.bar`):
  without them the boxes still choose, and the page counts the choice where it likes.
- **The look and the actions of a row are functions of the row**: `rowState` (a tone, a mark, disabled),
  `rowActions` (three buttons, or two and a menu every row shares, each with a `tone` and a `fill`, and
  `rowActionsFill` for all of them: `soft` draws squares in the tone of each), `onRowOpen` (its first value becomes
  the trigger) or `rowTo` (it becomes a link: a press on the row opens it here, Ctrl, Cmd or the middle
  button in a new tab, Shift in a new window). A disabled row is out of the choice, opens nothing (its link
  points nowhere, its button is disabled, in the table and in the cards) and keeps its actions.
- **In memory or on a server.** By default the table searches, sorts and pages every row it holds; with
  `mode="server"` it takes the page a server sent and its `total`, and the state (order, page, size,
  search) is the request. The search reaches the state once typing stops, so a server is asked once per
  search.
- **A refresh shows.** A `busy` table keeps its rows on screen; with `labels.refreshing` they wait under a
  veil with a spinner and those words, shown after 200ms and kept 400ms at least, and cannot be pressed
  until the new ones arrive. `--table-busy-veil-background` retunes the veil.
- **The preferences are kept by the application.** `persistence` reads them once (`load`) and writes the
  order, the size of a page and the columns after each change (`save`); never the page, the search or
  the choice.
- **A narrow table drops columns by priority.** A column with a `priority` leaves when the columns run
  past the width the table has, the lowest first, and comes back when there is room again; measured on
  the table, not the window. It is not a choice: never in the state, shown out of reach in the menu.
- **Arranged by the reader.** The panel of the columns moves and pins them when `labels.columns` holds
  the words of a move and of a pin, and `resizable` puts a handle on the edge of every header of data.
  The order, the pins and the widths are preferences: kept by the persistence, cleared by the reset.
- **Thousands of rows.** `virtualized` draws only the rows near the view, in a table of a bounded height,
  with every row in memory, no pages, and columns of a `width` or that `grow` (`DataTableFixedColumn`).
  It runs on `@tanstack/virtual-core`, a dependency. Any table of a bounded height (`height="fill"`,
  `maxHeight`) keeps its headers in view while its rows scroll.
- **Totals, groups and the detail of a row.** `aggregate` on a column totals the rows in a footer
  (`labels.total`); a `groupable` column is offered by "Group by", every group on one page with its
  count and its totals; `rowDetail` opens a row under a row, from a button at its start.
- **Cards on a narrow screen.** `cards={{ below: 'md' }}` draws every row as a card under the
  breakpoint, or a line of a list with `layout: 'list'`, with a menu of the orders (`labels.sort`).
- **Filters in the state.** `filters` takes lists (a boolean is a list of two) and periods of days,
  drawn by `FiltersBar` under the search (`labels.filters`) and applied at once: in memory by the table,
  on a server by the request.
- **A query is a table.** `QueryTable` reads a query by its shape (`data`, `isPending`, `isFetching`,
  `error`, `refetch`): a first load, a refresh with the rows on screen, an error with a retry.
  `useTableState` keeps the state where the request is built, and `orbitParams` writes it the way an
  Orbit endpoint reads it (`_page`, `_pageSize`, `_orderBy` with a `-` for descending, the search, the
  filters, a period as `>YYYY-MM-DD 00:00:00&<YYYY-MM-DD 23:59:59`). `PaginatedTable` does all of it on
  `@proedis/react-query`.
- **More rows as it scrolls.** `InfiniteQueryTable` joins the pages of an infinite query into a virtualized
  table in `mode="server"`, and asks the next page when the last rows come near the view; `InfiniteTable`
  does it on `useInfiniteClientQuery`. A table fed some other way takes `onEndReached` and `loadingMore`.
- **A list is the table drawn as items.** `DataList` takes `fields` (columns never drawn: what the search,
  the order, the filters read) and `item` (a row as `leading`, `eyebrow`, `title`, `description`,
  `trailing`, or a node), and keeps the rest of `DataTable`. `QueryList`, `InfiniteQueryList`,
  `PaginatedList` and `InfiniteList` are the four tables of a query, drawn so; a list loads more from a
  line after its last item, and is not virtualized.
- **A choice of rows in a dialog.** `ModalSelector` is a `Dialog` with a `DataTable` in its body: one row
  chosen by a press, or many (`multiple`) with their boxes or a press on the row, the box of the header choosing the page and the
  footer counting the choice. The choice is a draft by `rowKey`, started again from `value` at every
  opening, so a row chosen on a page stays chosen on the next; `onConfirm` receives the rows. With
  `mode="server"` the request is the caller's `state`, which never receives the choice. `unavailable`
  keeps a row out with a note beside its first value, `discard` asks before a changed choice is lost, and
  an `onConfirm` that returns a promise keeps the dialog under its veil until it settles, with
  `labels.confirmError` when it rejects.
- **TanStack stays inside.** The model of `useDataTable` is the package's own, so a major of TanStack is
  not one of this package.
- **No text inside.** Every visible string and every accessible name comes in through `labels`.

## 🔀 Migrating to 0.1

0.1.0 is the first version of this package.

| Was, in `@proedis/ui` 2.x | Is now |
| --- | --- |
| `@proedis/ui/data/filters-bar` | `@proedis/data-views/filters-bar`, unchanged but for the import |
| `@proedis/ui/data/table`, the table with its engine | `DataTable` and `useDataTable` of `@proedis/data-views/data-table`, rebuilt on the parts of `@proedis/ui/data/table`: the columns are definitions with the names of `Table.Column`, the state one plain object |
| `@proedis/ui/data/modal-selector` | `ModalSelector` of `@proedis/data-views/modal-selector`, on `DataTable`: the value is the rows (`Row \| null`, or `readonly Row[]` with `multiple`), no "every row but", no form field |
| the classes, generated through the stylesheet of ui | `@import '@proedis/data-views'` after ui and dates |

`@proedis/ui/data/detail` stays in ui: a detail reads a record, it does not list them.

## 🤝 Compatibility

| Requirement | Range |
| --- | --- |
| `react` | `>=19.0.0 <20.0.0` |
| `@proedis/ui` | `^3.0.0` |
| `@proedis/dates` | `^0.1.0` |
| `@base-ui/react` | `^1.7.0` |
| `dayjs` | `^1.11.0` |
| `tailwindcss` | `^4.1.5` |
| `@proedis/react-query`, `@tanstack/react-query` | `^2.0.0`, `^5.0.0`, optional, for `client` |
| `typescript` | `>=5.2.0` |
| Runtime | ES2022, roughly Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The two `@proedis/*` ranges are **reflected from this repository at build time**, so they move with
every version cascade. The published `package.json` is the authority.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
