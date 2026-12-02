# CLAUDE.md — `@proedis/data-views`

## Why this package exists

The views of data of the Proedis interface: the data table, the filters bar, the modal selector, and, as
the plan of 2026-12-02 goes on, the tables fed by a query (paginated, infinite) and the lists fed by one.
Moved out of `@proedis/ui` in its 3.0 (Marco, 2026-12-02), with `@tanstack/react-table`.

⚠️ 0.x on purpose. `DataTable` (phase 4a) is drawn with the table parts of `@proedis/ui/data/table` and
ui's `Pagination`, `SelectionBar` and `ColumnsMenu`, and run by `useDataTable` over TanStack Table; the
query bindings of `@proedis/react-query`, the layout and virtualisation, grouping, totals and card mode
come in the next phases. The plan, its phases and Marco's decisions are in the project memory
(`data-views-plan`); do not reopen them.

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
  data-table/        # DataTable, useDataTable, the pure rules of the state (dataTableState), the cells
                     # of the kinds and their formats, the row of filters, the keyboard of the grid
  filters-bar/       # FiltersBar, on the calendar of @proedis/dates for its date filters
  modal-selector/    # ModalSelector and its field, drawn with ui's table parts and the cells of the kinds
```

## Invariants

- **The stylesheet declares nothing.** `data-views.css` is `@source "."` alone, imported after ui's and
  dates': without it the classes are never generated, with no error anywhere.
- **Every peer is required**, TanStack Table, Base UI and dayjs included.
- **FiltersBar lives here because of its date filter.** It draws the calendar of `@proedis/dates`, and
  ui cannot depend on dates, which depends on ui. ModalSelector follows FiltersBar and the Table's parts.
- **The rules of the table are pure functions with tests.** `dataTableState.ts` (order, pages,
  columns, filters, selection, the layout of the row actions) knows no React and no TanStack;
  `useDataTable` composes them. vitest in jsdom (`yarn workspace @proedis/data-views test`), the hook
  mounted with `react-dom/client` and `act`, no Testing Library. A rule changed here changes its test in
  the same commit, and a new test is proved able to fail before it is trusted.
- **A client table filters before TanStack sees the rows.** `filterRows` applies the row of filters and
  the search in memory (the search over the visible columns only, in their text as shown); TanStack
  sorts, pages and keeps the visible columns. A server table reports the filters and shows `data`.
- **A notice the engine owes the page is keyed on primitives.** The page brought back in range is told
  once, through an effect keyed on two numbers and a ref of the last commit: keyed on the state, it fired
  on every render of a page passing its `state` inline.
- **The labels a feature needs are checked at render.** A column with a `filter` and no
  `labels.filters`, or `searchable` with no `labels.search`, throws with the column's id: the type cannot
  see the columns, and a filter row drawn with no names is worse than an error.

