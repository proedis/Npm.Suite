# CLAUDE.md — `@proedis/data-views`

## Why this package exists

The views of data of the Proedis interface. Moved out of `@proedis/ui` in its 3.0 (Marco, 2026-12-02).

It holds `DataTable`, with its engine `useDataTable`, and `FiltersBar`. A first version of the tables was
written and removed before Marco's review of the parts of a table (2026-12-03), so that the next version
started from the review and not from that code: the engine comes back in pieces on the parts of
`@proedis/ui/data/table`, all on 2026-12-11. E2: order, pages, columns on screen. E3: the selection, the
actions and the look of a row, the press that opens it. E4: the search, the count and the controls over
the table, the persistence of the preferences, a server. Phase 4b follows in two pieces: 4b.1 the columns
that leave a narrow table by priority, 4b.2 the virtualization on `@tanstack/virtual-core`. Phase 4c the
same week: the order, the pins and the widths chosen by the reader, in the state and kept; 4d the totals,
the groups and the detail of a row; 4e the cards of a narrow screen. Phases 5 to 7 (2026-12-15): the filters
in the state, the tables and lists fed by a query, a page at a time or more as they scroll, and `DataList`.
The choice of records from a list, `ModalSelector`, came on 2026-12-21 (Matteo, WeWork d767646b, for CD Next).

⚠️ 0.x on purpose, while the card layout waits for Marco's choice.

## How it is built

On `@proedis/ui` and `@proedis/dates`, as peers, through their public subpaths and ui's **kit**. It
follows every rule of ui:

- the `suite/ui-layout` block of the root ESLint config covers `src` (`UI_BUILT_ON`);
- the build runs `scripts/strict-props.mjs`;
- the React Compiler compiles it, and the report stays at 0 skipped;
- the invariants of ui's own `CLAUDE.md` and of `.claude/rules/ui/data.md` apply to every component here.

## Structure

```
src/
  data-views.css     # @source "." alone: the classes of the components, for Tailwind to generate
  index.ts           # every component
  data-table/        # DataTable, useDataTable on TanStack Table, the pure functions of the state
  filters-bar/       # FiltersBar, on the calendar of @proedis/dates for its date filters
  data-list/         # DataList: DataTable drawn as items on every width, its columns the fields it reads
  modal-selector/    # ModalSelector: a DataTable in a Dialog, the choice a draft of rows (pure, tested)
  query/             # the tables and lists of a query read by its shape, useTableState, orbitParams
  client/            # the same on @proedis/react-query, the only modules of the optional peers
vitest.config.mjs    # the tests of the engine, in jsdom, the subpaths of ui and dates on their source
```

## Invariants

- **The stylesheet declares nothing.** `data-views.css` is `@source "."` alone, imported after ui's and
  dates': without it the classes are never generated, with no error anywhere.
- **Every peer is required but two**, Base UI and dayjs included: `@proedis/react-query` and
  `@tanstack/react-query` are optional, imported by `client` alone (phase 5, 2026-12-15).
  `query` imports no library of queries: it reads the shape of the result, so `useQuery`, a
  `usePaginatedClientQuery` and a hand-made object all fit. ⚠️ An import of either peer anywhere else
  makes every consumer install it.
- **TanStack Table stays inside the engine.** `useDataTable` returns a model of the package (rows of the
  page, columns on screen, state, handlers, the props of `Pagination` and `ColumnsMenu`), never the
  instance of TanStack, so a major of TanStack is not one of this package. It is a peer, as it was in 0.1.
- **The rules of the state are pure functions with tests** (`dataTableState.ts`, `*.test.ts`, vitest in
  jsdom), and the hook has tests of its own. The hook was also run once against its build, the React
  Compiler's output, with the same tests, all green (2026-12-11): an instance of TanStack that kept its
  identity could have been memoised into stale rows, and was not.
- **The virtualization is on the core of TanStack Virtual, a dependency, through `useVirtualRows`.** Its
  React adapter is skipped by the React Compiler; the hook reads the rows through `useSyncExternalStore`
  instead. Verified in a browser only: jsdom has no layout to scroll.
- **The tests are not published.** `tsconfig.declaration.json` excludes them and rollup reaches only the
  entries of `proedisMetadata.exports`.
- **FiltersBar lives here because of its date filter.** It draws the calendar of `@proedis/dates`, and
  ui cannot depend on dates, which depends on ui.
