# CLAUDE.md — `@proedis/data-views`

## Why this package exists

The views of data of the Proedis interface: the table, the filters bar, the modal selector, and, as the
plan of 2026-12-02 goes on, the tables fed by a query (client, paginated, infinite) and the lists fed by
one. Moved out of `@proedis/ui` in its 3.0 (Marco, 2026-12-02), with `@tanstack/react-table`, by
`git mv`: same props, same slots, same look, the theme and props data of every page identical before and
after.

⚠️ 0.x on purpose. The `Table` here is the one of ui 2.x and is going to be rebuilt on the table
primitives of `@proedis/ui` 3.0, on a `useDataTable` engine over TanStack Table, with the query bindings of
`@proedis/react-query`. The plan, its phases and Marco's decisions are in the project memory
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
  table/             # Table, the formats of its column kinds, its parts
  filters-bar/       # FiltersBar, on the calendar of @proedis/dates for its date filters
  modal-selector/    # ModalSelector and its field, built from the Table's own pieces
```

## Invariants

- **The stylesheet declares nothing.** `data-views.css` is `@source "."` alone, imported after ui's and
  dates': without it the classes are never generated, with no error anywhere.
- **Every peer is required**, TanStack Table, Base UI and dayjs included.
- **FiltersBar lives here because of its date filter.** It draws the calendar of `@proedis/dates`, and
  ui cannot depend on dates, which depends on ui. ModalSelector follows FiltersBar and the Table's parts.
