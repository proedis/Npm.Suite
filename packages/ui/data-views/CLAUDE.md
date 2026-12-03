# CLAUDE.md — `@proedis/data-views`

## Why this package exists

The views of data of the Proedis interface. Moved out of `@proedis/ui` in its 3.0 (Marco, 2026-12-02).

Today it holds `FiltersBar` alone. The tables, the choice of records from a list and the lists fed by a
query are being designed again (Marco, 2026-12-03): a first version was written and removed before his
review of the parts of a table, so that the next version starts from the review and not from that code.
They come back on the parts of `@proedis/ui/data/table`.

⚠️ 0.x on purpose, until the tables are here.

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
  filters-bar/       # FiltersBar, on the calendar of @proedis/dates for its date filters
```

## Invariants

- **The stylesheet declares nothing.** `data-views.css` is `@source "."` alone, imported after ui's and
  dates': without it the classes are never generated, with no error anywhere.
- **Every peer is required**, Base UI and dayjs included.
- **FiltersBar lives here because of its date filter.** It draws the calendar of `@proedis/dates`, and
  ui cannot depend on dates, which depends on ui.
