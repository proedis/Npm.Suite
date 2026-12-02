<div align="center">

# `@proedis/data-views`

**The views of data in the Proedis interface, built on `@proedis/ui`: the table of every list, the row
of filters above it, and the choice of records from a list.** 🗂️

[![npm](https://img.shields.io/npm/v/@proedis/data-views.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/data-views)
[![license](https://img.shields.io/npm/l/@proedis/data-views.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

| Subpath | Exports |
| --- | --- |
| `@proedis/data-views/data-table` | `DataTable`, `useDataTable` (its engine, usable alone), `DataTableFormatsProvider`, `useDataTableFormats`, `sortingToFields` |
| `@proedis/data-views/filters-bar` | `FiltersBar`: search, a button per filter, "More filters", "Clear filters", and the `DateRange` of its date filters |
| `@proedis/data-views/modal-selector` | `ModalSelector`, `ModalSelectorField`: one record or several from a list, in a Dialog |

The filters bar and the selector are the components that lived under `@proedis/ui/data` until
`@proedis/ui` 2.x. The table of ui 2.x was rebuilt here as `DataTable`, drawn with the parts of a table of
`@proedis/ui/data/table` and run by `useDataTable`, with the pages, the selection bar and the columns menu
taken from ui. ⚠️ 0.x on purpose: the tables fed by queries, paginated and infinite, the grouping, the
totals and the card layout come next, and the API may still move.

## 📦 Installation

```bash
yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react @tanstack/react-table dayjs
```

None of the peers is optional here: the table runs on TanStack Table, the menus and the dialog on Base
UI, the date filters on the calendar of `@proedis/dates`, the dates of the cells on dayjs.

| Peer | Range | Why |
| --- | --- | --- |
| `@proedis/ui` | `^3.0.0` | the buttons, the menus, the dialog, the empty state, and the kit |
| `@proedis/dates` | `^0.1.0` | the calendar of the date filters |
| `@base-ui/react` | `^1.7.0` | the menus, the popovers, the tooltips |
| `@tanstack/react-table` | `^9.3.1` | the engine of the table |
| `dayjs` | `^1.11.0` | the formats of the date columns |
| `react` | `>=19.0.0 <20.0.0` | compiled with the React Compiler, like ui |
| `tailwindcss` | `^4.1.5` | the stylesheet registers the package's classes |

Then the stylesheets, in this order:

```css
@import '@proedis/ui';
@import '@proedis/dates';
@import '@proedis/data-views';
```

⚠️ Without the last line the table and the filters render with no style of their own: their classes are
generated only when Tailwind scans this package.

## 🚀 Quick start

```tsx
import * as React from 'react';

import { DataTable } from '@proedis/data-views/data-table';

import type { DataTableColumn, DataTableLabels } from '@proedis/data-views/data-table';

interface Round {
  readonly id: string;
  readonly code: string;
  readonly district: string;
}

const COLUMNS: readonly DataTableColumn<Round>[] = [
  { id: 'code', header: 'Round', kind: 'code', accessor: 'code' },
  { id: 'district', header: 'District', kind: 'text', accessor: 'district' }
];

export function Rounds(props: { rounds: readonly Round[]; labels: DataTableLabels<Round> }): React.ReactNode {
  return (
    <DataTable
      caption={'Collection rounds'}
      mode={'client'}
      data={props.rounds}
      columns={COLUMNS}
      getRowId={(round) => round.id}
      labels={props.labels}
    />
  );
}
```

## 📖 API

Every component has its page on the documentation site, with the props, the slots and the variables of
the theme it reads: [platform.container.proedis.com](https://platform.container.proedis.com), in the
section Proedis Data views. What is worth knowing before using them:

- **The table owns no data and no address.** `DataTable` is a real `<table>` drawn as a grid, every row
  on the tracks of its columns, with one Tab stop: sorting on two columns at most (Shift adds the
  second), a row of filters under the header and a search in the toolbar, pages, the columns a user
  hides, a selection kept outside the engine (by ids, or every row of a filter but a few), up to three
  actions on a row or two and the ⋯, the right click, rows and cells that stand apart by a tone. Each
  slice of its state is controlled or internal, and one `onStateChange(state, change)` tells the page
  what changed, to write to its address or to ask the server; `persistence` keeps the user's choices
  between visits. `sortingToFields` turns the order into the server's fields.
- **The engine is public.** `useDataTable` is what the table runs on, over TanStack Table 9: the state,
  the rows of the page, the order, the filters and the selection, with nothing drawn. A table of another
  shape is drawn from its model with the parts of `@proedis/ui/data/table` and `Pagination`.
- **The values of a column read through one provider.** A column declares its kind (`code`,
  `reference`, `person`, `text`, `enum`, `status`, `date`, `datetime`, `number`, `boolean`, and `custom`
  as the way out), and `DataTableFormatsProvider`, mounted once with the application's formatters, says how
  dates, numbers and enum labels read. The package knows no formatter.
- **The filters hold no value either.** `FiltersBar` takes each filter's value and change from the page:
  a list (one value or several), a list searched on the server (the panel of the Combobox), a period from
  the calendar alone. The buttons never shrink: the ones that do not fit go into "More filters", counted
  again when the width changes or a list closes, never with a list open.
- **A choice from a list of records is a dialog.** `ModalSelector` is a Dialog `lg` with the search, the
  filters and a count line on top and a compact table under it, drawn with the parts of a table of ui; the
  focus stays in the search and the arrows move the rows. With several values the choices survive a new
  search, and closing with choices not confirmed asks first. `ModalSelectorField` is the field that opens
  it, with the shape of the Combobox.
- **No text inside.** Every visible string and every accessible name comes in through `labels`; an
  empty cell reads `labels.noValueMark`, or `-`, with `labels.noValue` as its name.

## 🔀 Migrating to 0.1

0.1.0 is the first version of this package. The filters bar and the selector come from `@proedis/ui` 2.x
unchanged but for the import; the table is `DataTable`, with the same columns and labels under new names.

| Was, in `@proedis/ui` 2.x | Is now |
| --- | --- |
| `@proedis/ui/data/table`, `Table` | `@proedis/data-views/data-table`, `DataTable` |
| `TableColumn`, `TableLabels`, `TableSelection` and every `Table*` type | `DataTableColumn`, `DataTableLabels`, `DataTableSelection`, `DataTable*` |
| `TableViewState` | `DataTableState`, with `columnFilters` and `globalFilter` |
| `TableFormatsProvider`, `useTableFormats` | `DataTableFormatsProvider`, `useDataTableFormats` |
| `inline` row actions, two at most and the ⋯ always | three when they are every action, otherwise two and the ⋯ |
| the slots `table-*` of the table | `data-table-*`, and the slots of the parts of ui it is drawn with |
| `@proedis/ui/data/filters-bar` | `@proedis/data-views/filters-bar` |
| `@proedis/ui/data/modal-selector` | `@proedis/data-views/modal-selector` |
| `@tanstack/react-table` and `dayjs`, optional peers of ui | peers of this package; ui no longer asks for them |
| the classes, generated through the stylesheet of ui | `@import '@proedis/data-views'` after ui and dates |

`@proedis/ui/data/detail` stays in ui: a detail reads a record, it does not list them.

## 🤝 Compatibility

| Requirement | Range |
| --- | --- |
| `react` | `>=19.0.0 <20.0.0` |
| `@proedis/ui` | `^3.0.0` |
| `@proedis/dates` | `^0.1.0` |
| `@base-ui/react` | `^1.7.0` |
| `@tanstack/react-table` | `^9.3.1` |
| `dayjs` | `^1.11.0` |
| `tailwindcss` | `^4.1.5` |
| `typescript` | `>=5.2.0` |
| Runtime | ES2022, roughly Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The two `@proedis/*` ranges are **reflected from this repository at build time**, so they move with
every version cascade. The published `package.json` is the authority.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
