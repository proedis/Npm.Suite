---
paths:
  - "packages/ui/ui/src/data/**"
  - "apps/platform/src/routes/ui/data/**"
  - "apps/platform/src/examples/data/**"
  - "apps/platform/src/routes/data-views/**"
  - "apps/platform/src/examples/data-views/**"
  - "packages/ui/data-views/src/**"
---

# `@proedis/ui` and `@proedis/data-views`: data

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there. FiltersBar lives in `@proedis/data-views` since ui 3.0 (2026-12-02); `Detail` and the parts of a table stay in ui. The tables and the selector of data-views are being designed again (2026-12-03) and are not in the repository.

Choices in this section that look improvable and are not:

- **The lists of FiltersBar are one list of ours** (`FilterList`, `aria-activedescendant` from the
  search or the list), not Base UI's Select or Combobox: the same list is the second step of "More
  filters", inside a Popover, where an engine with its own trigger and popup does not fit. Base UI's
  submenu would open beside the panel instead of replacing it.
- **FiltersBar measures a hidden copy of its row** (`inert`, `aria-hidden`), and keeps the count it
  shows while a list is open: a button never moves under the pointer. When the list that closed takes
  its button into "More filters", the focus follows it there.

- **`Detail.Grid` is a grid of its own, not `Form.Section`.** It is a `<dl>`, and the spans are scoped to
  nothing: a `Detail.Item` is always in one. Same six columns, same `@max-lg` rule, same three tracks
  per row (the third empty), so a detail and its form line up; `DETAIL_SPAN` extends `FIELD_SPAN`
  rather than repeating it.

The parts of a table, `@proedis/ui/data/table`, rebuilt from piece 0 on 2026-12-03 (Marco): the
previous parts were emptied after his review and come back one piece at a time, each documented on the
page as it lands. The plan of the pieces is in `.claude/plans/data-views.md`.

- **No data and no engine.** Rows, order, selection and pages are the caller's; the parts draw them.
- **The headers are the columns.** `Table.Column`, inside `Table.Head`, registers its column in a store
  of the root while it is mounted (`tableStore.ts`), in a layout effect so a client render never paints
  without it. There is no `columns` prop, no `columnCount` and no public `tableTrack`: the root builds the
  tracks from the registry. A table that shows no header still has one, `Table.Head visuallyHidden`, and
  a screen reader still reads it.
- **A cell belongs to the column at its position.** `Table.Row` works out the position of every child
  during render, the sum of the `colSpan` before it, and hands it down through a context, one provider
  per child. ⚠️ An empty child (`{cond && <Table.Cell />}` when false) takes **no** position: React hands
  it to the callback as `null`, and the first version counted it, which measured wrong at once, since the
  grid has no track for it and a span after it left the next cell with no column. A column left out by the
  same condition in the header and in the rows closes up in both, and a span counts the columns on
  screen. A Fragment child counts as one position, and a wrapper that renders two cells shifts the ones
  after it. A cell reads only its own column
  (`useSyncExternalStore` on `getColumnAt`), so a change to one column renders that column alone.
- **`name` identifies a column, not `id`**: the native `id` of the `<th>` stays the caller's, for an
  `aria-labelledby`. Every cell reports the name as `data-column`, the one selector that reaches a whole
  column from a stylesheet.
- **One layout, with the browser's as its fallback.** Until a header registers (the HTML of a server
  render, a table with no head) the elements are laid out as the browser's table, `data-layout="native"`;
  then `data-layout="grid"`: the `<table>` holds the tracks and is `w-max min-w-full`, the sections and the
  rows are **subgrids** spanning them. This reverses the earlier "not a subgrid": with the rows sharing the
  tracks, a track sized by its content is the same in every row, which the browser's table gave and a
  grid per row could not. A virtualized body keeps its rows in the flow with spacer rows, and forbids
  content sized tracks.
- **The roles are written out**, `table`, `rowgroup`, `row`, `columnheader`, `cell`: a browser may drop
  the semantics of table elements drawn as a grid. A `role` of `grid` or `treegrid` on `tableProps` turns
  the cells into `gridcell`.
- **`tableProps` reaches the `<table>`.** The root is the scroller, so the role of a grid, its `aria-*`,
  its ref and the handlers of a keyboard model go through `tableProps`; everything else on the root.
- **The root is the unnamed `group`.** A `group-data-[…]/name:` variant reads as an arbitrary value to
  the `proedis/tailwind` rule (`]` followed by `/`). ⚠️ It leaks into a table nested in a cell, since a
  group variant matches any ancestor: piece 2 moves the settings of the table into variables of the root,
  which inheritance resolves to the nearest table.
