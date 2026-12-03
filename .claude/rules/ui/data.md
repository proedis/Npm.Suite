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

The parts of a table, `@proedis/ui/data/table` (Marco, 2026-12-02, phase 3.2 of the data-views plan):

- **No data and no engine.** Rows, order, selection and pages are the caller's; the parts draw them and
  report the press of a sortable header, with its event (Shift adds a second column).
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
  which is the caller's.
- **The root is the unnamed `group`.** A `group-data-[…]/name:` variant reads as an arbitrary value to
  the `proedis/tailwind` rule (`]` followed by `/`), so the parts read the root through `group-data-[…]:`
  and the row keeps its named `group/row`.
