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

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there. Table, FiltersBar and ModalSelector live in `@proedis/data-views` since ui 3.0 (2026-12-02); `Detail` stays in ui.

Choices in this section that look improvable and are not:

- **Every slice of the table's state is controlled or internal, and one `onStateChange(state, change)`
  reports them.** A page keeps in its address only what it wants, and the change says which slice
  moved. What follows from the props (a page past the last one after a filter, the first page after a
  new `filterKey`, an "all" selection left empty) is adjusted during render; the effects only notify,
  because `react-hooks/set-state-in-effect` is right about the cascade.
- **The selection lives outside TanStack Table.** The engine can only choose rows it has loaded; "every
  row of the filter but a few" (`{ all, excludedIds }`) is the case a server list needs.
- **The roving tab index of the grid is written on the DOM after each render**, not through props: the
  controls inside the cells (links, checkboxes, the ⋯, a custom cell) are not ours to render.
- **The lists of FiltersBar are one list of ours** (`FilterList`, `aria-activedescendant` from the
  search or the list), not Base UI's Select or Combobox: the same list is the second step of "More
  filters", inside a Popover, where an engine with its own trigger and popup does not fit. Base UI's
  submenu would open beside the panel instead of replacing it.
- **FiltersBar measures a hidden copy of its row** (`inert`, `aria-hidden`), and keeps the count it
  shows while a list is open: a button never moves under the pointer. When the list that closed takes
  its button into "More filters", the focus follows it there.
- **ModalSelector is a `listbox` drawn as a `<table>`**, with the search as its `combobox`: the focus
  never leaves the search. It takes the Table's pieces, not the Table: no sorting, pages, columns or
  row actions in a selector, where one narrows instead of browsing.

- **`Detail.Grid` is a grid of its own, not `Form.Section`.** It is a `<dl>`, and the spans are scoped to
  nothing: a `Detail.Item` is always in one. Same six columns, same `@max-lg` rule, same three tracks
  per row (the third empty), so a detail and its form line up; `DETAIL_SPAN` extends `FIELD_SPAN`
  rather than repeating it.

The parts of a table, `@proedis/ui/data/table` (Marco, 2026-12-02, phase 3.2 of the data-views plan):

- **No data and no engine.** Rows, order, selection and pages are the caller's; the parts draw them and
  report the press of a sortable header, with its event (Shift adds a second column). The engine is
  `useDataTable` of `@proedis/data-views`.
- **`tableProps` reaches the `<table>`.** The root is the scroller, so the role of a grid or a listbox,
  its `aria-*`, its ref and the handlers of a keyboard model go through `tableProps`; everything else on
  the root. `tableTrack.checkbox()` is the column of the boxes, and a column pinned after it says so with
  an inline `insetInlineStart` of that track, the one free measure of a pinned cell.
- **Two layouts from one prop.** Without `columns` it is the browser's table; with them it is a grid
  where every row is a grid of its own on the template of the root (`--table-columns`), not a subgrid:
  a virtualized body positions rows one by one, and only a template free of content keeps them aligned.
  Hence `tableTrack` offers no content-sized track. The `<tr>` grid is the one layout-lint exception.
- **The column of the actions is never wider than its controls.** In a table it is `w-px`, and the
  browser gives it its content; in a grid `tableTrack.actions(count, size)` computes the same width from
  `--spacing-control-*`, `--space-xs` and `--table-cell-x`. Measured: 128px for three `sm` buttons in a
  table, a 92px track for two in a grid, both exactly the controls, the gaps and the room.
- **One fill per row, painted by every cell over the card.** The order is chosen, highlighted, tone,
  stripes, pointer, written with `not-data-*` so no two rules compete; the soft tones are translucent, so
  a cell paints `bg-card` under a gradient of the fill, which keeps a pinned cell opaque.
- **In a grid the head sticks as a whole.** A sticky cell keeps to its row, and a row drawn as a grid
  scrolls away with it; in a table the cells stick, as the browser allows.
- **`hideBelow` works on the browser's layout only.** In a grid the track must leave the template too,
  which the engine of data-views does.
- **The root is the unnamed `group`.** A `group-data-[…]/name:` variant reads as an arbitrary value to
  the `proedis/tailwind` rule (`]` followed by `/`), so the parts read the root through `group-data-[…]:`
  and the row keeps its named `group/row`.

The controlled parts around a table, moved from the Table of data-views with its engine (Marco,
2026-12-02, phase 4a): `@proedis/ui/data/pagination`, `data/selection-bar`, `data/columns-menu`.

- **Controlled and nothing else.** No selection, no columns, no page of their own: a `DataTable`, a list
  or a table drawn by hand passes what to show and hears what was asked. An action of the bar takes no
  argument; the caller binds the selection.
- **The arrows of the pages are disabled, not hidden.** `IconButton` keeps a disabled button in the Tab
  order with its tooltip. No jump to a page by number, by decision of the Table they come from.

`DataTable` (`@proedis/data-views/data-table`), phase 4a:

- **A grid with tracks from the kinds.** `xs` to `lg` through `tableTrack.width`, `fill` through
  `tableTrack.fill`, the boxes through `tableTrack.checkbox`, the actions through `tableTrack.actions` with
  the widest row of the page: the column is never wider than its controls.
- **Three controls on a row at most.** Every action inline, three or fewer: three buttons and no menu;
  otherwise two and the ⋯ with every action (`rowActionLayout`).
- **The row of filters is part of the head**, a second row with one control per filtered column, from
  the kind of its filter; typing applies once it stops (300ms), for a client table and a server one alike.
- **ModalSelector is drawn with the same parts.** Its active row on a chosen one is a ring around the row
  (a grid row is a box), not an ink over the cells: a cell paints the fill of its row as a gradient, and
  a second gradient would replace it.

