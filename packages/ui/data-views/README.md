<div align="center">

# `@proedis/data-views`

**The views of data in the Proedis interface, built on `@proedis/ui`: today the filters of a list.** 🗂️

[![npm](https://img.shields.io/npm/v/@proedis/data-views.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/data-views)
[![license](https://img.shields.io/npm/l/@proedis/data-views.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

| Subpath | Exports |
| --- | --- |
| `@proedis/data-views/filters-bar` | `FiltersBar`: search, a button per filter, "More filters", "Clear filters", and the `DateRange` of its date filters |

`FiltersBar` is the component that lived under `@proedis/ui/data` until `@proedis/ui` 2.x. ⚠️ 0.x on
purpose: the tables, the choice of records from a list and the lists fed by a query are being designed
again, on the parts of a table of `@proedis/ui/data/table`, and arrive here when they are ready.

## 📦 Installation

```bash
yarn add @proedis/data-views @proedis/dates @proedis/ui @base-ui/react dayjs
```

None of the peers is optional here: the filters open popovers of Base UI, and a period is picked on the
calendar of `@proedis/dates`, which reads dates with dayjs.

| Peer | Range | Why |
| --- | --- | --- |
| `@proedis/ui` | `^3.0.0` | the buttons, the lists, the search, and the kit |
| `@proedis/dates` | `^0.1.0` | the calendar of the date filters |
| `@base-ui/react` | `^1.7.0` | the popovers and the tooltips |
| `dayjs` | `^1.11.0` | the dates of the calendar |
| `react` | `>=19.0.0 <20.0.0` | compiled with the React Compiler, like ui |
| `tailwindcss` | `^4.1.5` | the stylesheet registers the package's classes |

Then the stylesheets, in this order:

```css
@import '@proedis/ui';
@import '@proedis/dates';
@import '@proedis/data-views';
```

⚠️ Without the last line the filters render with no style of their own: their classes are generated only
when Tailwind scans this package.

## 🚀 Quick start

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
- **No text inside.** Every visible string and every accessible name comes in through `labels`.

## 🔀 Migrating to 0.1

0.1.0 is the first version of this package.

| Was, in `@proedis/ui` 2.x | Is now |
| --- | --- |
| `@proedis/ui/data/filters-bar` | `@proedis/data-views/filters-bar`, unchanged but for the import |
| `@proedis/ui/data/table`, `@proedis/ui/data/modal-selector` | not in 0.1: being designed again, on the parts of a table of `@proedis/ui/data/table` |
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
| `typescript` | `>=5.2.0` |
| Runtime | ES2022, roughly Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The two `@proedis/*` ranges are **reflected from this repository at build time**, so they move with
every version cascade. The published `package.json` is the authority.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
