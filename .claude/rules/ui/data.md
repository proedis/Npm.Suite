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

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there. FiltersBar lives in `@proedis/data-views` since ui 3.0 (2026-12-02); `Detail` and the parts of a table stay in ui. The tables of data-views were designed again from 2026-12-03 and rebuilt from 2026-12-11; the selector followed on 2026-12-21.

Choices in this section that look improvable and are not:

- **The lists of FiltersBar are one list of ours** (`FilterList`, `aria-activedescendant` from the
  search or the list), not Base UI's Select or Combobox: the same list is the second step of "More
  filters", inside a Popover, where an engine with its own trigger and popup does not fit. Base UI's
  submenu would open beside the panel instead of replacing it.
- **FiltersBar measures a hidden copy of its row** (`inert`, `aria-hidden`), and keeps the count it
  shows while a list is open: a button never moves under the pointer. When the list that closed takes
  its button into "More filters", the focus follows it there.

- **`Pagination` is controlled and counts its pages from 1** (piece E0 of the engine, 2026-12-11): a person
  reads page 1, and the engine of data-views maps it to its own index. Two unions keep it honest:
  `PaginationCountProps`, a `total` or a `hasNextPage` (a list read by a cursor, with no last arrow), and
  `PaginationSizeProps`, the sizes with their handler and their words (`PaginationSizeLabels`). The size is
  a `Menu` of radio items behind a quiet button, not a `Select`: a field would ask for the labels of a search,
  of no results and of a clear button that mean nothing here, and it holds a choice, not a value of a form.
  The position is in the words of `labels.range`, given the first and the last row and the count, so the
  format of the numbers is the application's; it is `aria-live` polite. `busy` stops the arrows and the menu,
  never the position. The four arrows are glyphs of the component alone, turned in a document written right
  to left. Both fragments are named in `scripts/strict-props.mjs`, one by one.
- **`SelectionBar` floats at the bottom of the view** (piece E1 of the engine; Marco, 2026-12-11: the first
  version, a band over the table, pushed the table down when the choice started). It renders a line of no
  height (`selection-bar-anchor`, `sticky bottom-0`), placed by the caller after the table and outside the
  card, and the bar floats over it (`absolute bottom-md`): it stays at the bottom of the view while the table
  runs past it and sits over the last rows once the end is in view, and nothing moves when the choice starts
  or ends (measured: the table and the example at the same place and height, chosen or not). An ancestor that
  clips its overflow clips the bar and stops it sticking, which is why the examples of the platform take
  `overflow-x-visible` on their preview. It sits on the inverted surface of the theme, the one of a tooltip
  (Marco, 2026-12-11, after a first look on `bg-popover` that blended with the rows), through
  `--color-selection-bar` and its foreground, so `--selection-bar-background` and `--selection-bar-foreground`
  give it the primary of a brand in one rule. Its controls write in its ink (`text-inherit` on quiet buttons,
  whose layer under the pointer is their ink), a destructive one too: red on a blue primary did not read,
  measured, so the red is the menu's. The lines between the groups run edge to edge (`-my-1`, in the ink at
  20%). The corner of the list panel and `shadow-lg`; it rises into view with `starting:` and none under
  reduced motion, and has its own step of the ladder of layers,
  `--z-selection-bar` (40, under the dialogs). The article Marco read puts the bulk actions in place of the
  toolbar instead; weighed and set aside, since the toolbar (search, filters) stays usable this way. Two
  actions stand as buttons (`SHOWN_ACTIONS`), in the full ink, and the others go in a menu opening upwards;
  `total` with `onSelectAll` and `labels.selectAll` are one union, `SelectionBarAllProps`, named in
  `scripts/strict-props.mjs`. The count is `aria-live` polite, the bar a group named by `labels.selection`.
- **`ColumnsMenu` is a panel on `Popover`, not a `Menu`** (piece E1, a menu of boxes; phase 4c.1, 2026-12-15,
  a panel: Marco approved it with the order and the pins). A menu holds items, not a handle and a button inside
  each. Every column is a row: its `Checkbox`, a handle with `onMove` (an `IconButton`, dragged with the pointer
  against the middles of the rows measured when the drag starts, the list shown in its new order while it
  moves; or Alt and an arrow for one place, the focus kept on the handle of the column moved and the move read
  out with `labels.moved`) and a pin with `onPin` (a `Menu` of three radio items, filled while pinned). The
  drag is written here, no dependency: a vertical list is a few gestures, and dnd-kit was weighed and left.
  Every column is in the list, those that cannot leave (`hideable: false`) ticked and out of reach, and the last
  on screen cannot leave either. The button counts the columns that differ from `defaultVisible`
  (`changedColumns`), as a `Badge` hidden from assistive technology with `labels.changed` beside it; `Reset`
  (`onReset`, `labels.reset`) is in reach when a box differs or `modified` says an order or a pin is there to
  undo. Three unions tie each handler to its words, named in `scripts/strict-props.mjs`:
  `ColumnsMenuResetProps`, `ColumnsMenuMoveProps`, `ColumnsMenuPinProps`; `labels.close` names the x of the
  panel. Measured: Alt and an arrow moves and announces, a real drag of the pointer moves (a synthetic one with
  an invented `pointerId` throws in `setPointerCapture`, which a real pointer never does).
- **A column is resized by a handle on the edge of its header** (phase 4c.2, 2026-12-15): `resizable` with
  `onResize` and `resizeLabel` on `Table.Column` (`TableColumnResizeProps`). The handle is a `separator`
  focusable by Tab, `aria-valuenow` when the width is a number: a drag reports a width a frame at a time
  (`requestAnimationFrame`), the arrows move it by 10px and 50 with Shift, Enter or a double press give the
  column back its measures (`undefined`), 48px at least or the `minWidth` in pixels; right to left it is on the
  left and a drag to the left widens. The header holds it with `relative`, unless it is pinned and sticky
  already (`data-resizable:not-data-pinned:relative`). Measured: 119 to 179px with an arrow and Shift and an
  arrow, back to 119 dragged by 60px, the default again with a double press.
- **The arrangement is in the state of the engine** (phase 4c): `order` (the names in the order chosen, a column
  not named placed after the column before it by default), `pins` (`start`, `end`, or `none` to free a column
  pinned by default) and `widths` (pixels), each holding only what a person changed, all three preferences
  that the persistence keeps and the reset of the panel clears. Columns pinned at the start come first and those
  at the end last (`placePinned`), since a pinned column in the middle would stick with free columns before it.
  A width replaces the measures of a column, a growing one included (`arrangedColumn`), so a virtualized table
  keeps fixed columns. `DataTable` gives the panel `onMove` and `onPin` only when `labels.columns` holds their
  words, and `resizable` asks for `labels.resize` (`DataTableResizeProps`).
- **Totals, groups and details** (phase 4d, 2026-12-15): `aggregate` on a column (`sum`, `average`, `min`, `max`,
  `count`, numbers only, never an empty value, `aggregateValues`) totals every row the search holds in a
  footer when `labels.total` is given, `total` its format; a server sends `aggregates`. `groupable` columns are
  offered by "Group by"; grouped rows follow their group then the order chosen and stand all on one page
  (pages and groups together would split a group, or show a total of rows not drawn), the body a list of
  `entries`, a group a row of the muted tone with its fold, value, count and totals. The group is a preference,
  the folded groups and the opened rows are not. `rowDetail` opens a `Table.RowDetail` under a row from a
  button at its start (`DataTableDetailProps`); a virtualized table takes none, since a row of unknown height
  under a measured one would move every row after it.
- **Cards on a narrow screen** (phase 4e, 2026-12-15): `cards={{ below, layout }}` draws every row as a card
  under a breakpoint, read with `useMediaQuery` of `@proedis/react` on `BREAKPOINT_WIDTHS` (the server draws
  the columns until the first paint): the box, the name (`card: 'title'`, else the first column of data) and
  the actions at the top, the other columns as fields; `layout: 'list'` a line of a list, the cells as text
  when they are text. Decision D4 says the layout is chosen on drawn options: both are drawn on the page
  behind a switch, `card` the default proposed while Marco chooses. No header to press, so `labels.sort`
  puts a menu of the orders over the cards (`setSort` of the engine). A virtualized table takes no cards.
- **Filters are data in the state** (phase 5, 2026-12-15): `filters` on `DataTable` takes `DataTableFilter`
  definitions, a `list` (one value or `multiple`; a boolean is a list of `true` and `false`) or a `date` period
  of days, drawn by `FiltersBar` in a row under the search, `labels.filters` required with them
  (`DataTableFiltersProps`). The values are `state.filters` by `id`, applied at once (Orbit applied them on a
  button in a drawer and lost them with the page): a change goes to page 1 and drops "every row but", as the
  search does (`withFilter`). In memory a filter reads `read`, or the `value` of the column of its name: a list
  by the text of the value, a period by the local day, ends included (`matchesFilters`, `dayOf`). Not a
  preference: never saved. The lists searched on a server are not in this version.
- **A query is read by its shape, and the request is written for Orbit** (phase 5): `QueryTable` takes
  `data` (`{ data, metadata.totalElementsCount }`), `isPending`, `isFetching`, `error`, `refetch`, so it imports
  no library; a first load with no page draws bars, a refresh keeps the page busy, an error with no page shows
  `errorMessage` and the retry (Orbit showed none, and its PaginaTable waited forever). `orbitParams` writes the
  request the way the tables of Orbit did, read from their source: `_page` from 1, `_pageSize`, `_orderBy`
  comma joined with `-` for descending (PaginaTable lost the direction of a single sort), the search, a list as
  its value or values, a period `>YYYY-MM-DD 00:00:00&<YYYY-MM-DD 23:59:59` with one bound when one is open
  (Orbit dropped such a period). `PaginatedTable`, in `client`, joins them on `usePaginatedClientQuery`
  with `keepPreviousData`: the only module importing the optional peers.
- **More as it scrolls is a virtualized table on a server** (phase 6, 2026-12-15): `virtualized` takes
  `mode="server"` too, the rows being those sent so far and `total` the server's, with `onEndReached`, called
  from an effect of `VirtualRows` once one of the last ten rows is drawn (once per count of rows), and
  `loadingMore`, two skeleton rows at the end. `InfiniteQueryTable` reads an infinite query by its shape and
  passes `onEndReached` only while there is a next page and nothing on its way; the order, the search and the
  filters are the key of the query, so a change starts again from page 1. `InfiniteTable` is it on
  `useInfiniteClientQuery`. Measured in a browser on the simulated server: 312 rows in pages of 25, two
  skeleton rows while one comes, a new order back to the first page. jsdom has no layout to scroll.
- **A list is `DataTable` drawn as items** (phase 7, 2026-12-15): `DataList` passes `cards={{ below: 'always',
  layout: 'item', item }}`, its `fields` as the columns, so a list and a table of the same records share the
  engine, the state, the words and the request, with nothing written twice. `below: 'always'` skips the media
  query (no columns on the first paint); `layout: 'item'` draws one `ul` on a `Surface`, divided, each row an
  `Item` (`leading`, `eyebrow`, `title`, `description`, `trailing`, the names of a cell) or a node, a button when
  the row opens. The cards and the list are named by `caption` (`aria-label` on the `ul`). In the cards branch
  `onEndReached` is an `EndSentinel` after the last row (an `IntersectionObserver`, a screen of margin, watched
  again when the count changes), `loadingMore` two blocks of bars: a list is never virtualized. The four views of
  a query (`QueryList`, `InfiniteQueryList`, `PaginatedList`, `InfiniteList`) share their translation of a query
  (`querySource.ts`) and of an endpoint (`clientSources.ts`) with the tables. Measured on the platform: 200
  customers in pages of 8, a search to 15, rounds loaded 20 at a time to 220 by scrolling the box, two bars while a
  page comes. The subpaths of phase 5 were renamed before any release: `query` and `client`, since they hold lists
  too.
- **`DataTable` takes its columns as data** (piece E2 of the engine, 2026-12-11, `@proedis/data-views`):
  an array of `DataTableColumn`, with the names of the props of `Table.Column`, since the engine has to
  know the columns off screen (the menu lists them, the state remembers them) and a column not mounted is
  invisible to the registry of the parts. `value` is what a column sorts by and shows as text; `cell`
  draws it, a node or the content of an item (`{ leading, title, description }`, told apart from a node by
  `isCellContent`); a column with a `cell` alone does not sort, by the union `DataTableColumnSource`. A
  date or a boolean has no text of its own: its column formats it with `cell`. Text sorts with
  `Intl.Collator` (`numeric`, base sensitivity), empty values last both ways through `sortUndefined`.
- **One state, plain data**: `sort` (an array, the shape of a request, one column at a time from the
  headers), `page` from 1, `pageSize`, and `columns`, only the choices off their default, so a column added
  later keeps its default in a saved state. A press sorts asc, desc, none (`sortDescFirst` starts with
  desc) and goes back to page 1; a new size keeps the first row on screen. A page past the last one is
  brought back while rendering, and an own state is corrected in the render: no effect reports it (the
  lint forbids a state set in an effect, and since the correction is recomputed at every render a page
  left too far never shows), so a caller learns it with the next change. `DataTablePaginateProps` and
  `DataTableRetryProps` tie the pages and the retry to their words, named in `scripts/strict-props.mjs`.
- **The rows chosen are `{ all, ids }` in the state** (piece E3, 2026-12-11): the rows named, or every
  row but those named, the shape of a request to a server that never sent every key. The order and the
  pages leave it alone; every row taken back down to none is the empty choice. A disabled row, or one
  `selectable` refuses, is never chosen, and the count in memory is exact (the rows that can be chosen,
  less those left out). Shift reaches the rows on screen from the last one pressed: the box reports its
  change without its event, so the table reads Shift on `pointerdown` and `keydown` into a ref. The bar
  is the `SelectionBar` of ui, under the table in `data-table-frame` (a Stack of no gap, so its line of no
  height adds no room), its "select all" the rows that can be chosen.
- **The actions of a row are fixed on it, never under the pointer only** (Marco, 2026-12-11): a touch
  screen has no pointer over a row. Up to three `Table.ActionIconButton`, or the first two and a menu
  (`rowActionLayout`); one `SharedMenu` of the kit for every row, its trigger a button of the row with the
  actions as payload. A disabled row keeps its actions, each with its own `disabled`: "Open" must still
  work on a cancelled round. `rowState` gives the tone, the mark and the state of the parts; `onRowOpen`
  wraps the first value in `Table.RowTrigger` (the title of an item cell), `rowTo` too, as a link. The two
  columns the table adds are `row-selection` and `row-actions`, pinned at the start and at the end.
  `DataTableSelectionProps` and `DataTableActionsProps` tie them to `rowName` and their words.
- **The search is in the state, and the field commits it once typing stops** (piece E4, 2026-12-11): 300ms
  after the last key, so a server is asked once per search and `onStateChange` fires once. The field keeps
  what is typed and follows a search changed from outside, never the one it just committed (a committed
  copy in its state, compared during render). In memory it looks in the `value` of every column, on screen
  or not, accents and case ignored (`searchText`), a text or a number only. A new search goes to page 1 and
  drops "every row but" (`withSearch`), which meant the rows of the search before; a choice by key stays.
  The field is wrapped in a Stack with the slot `data-table-search`: a `SearchInput` writes its own
  `data-slot`, which overwrote the one passed to it (measured). `max-w-xs`, so the count and the controls
  stay on its line on a wide screen and wrap under it on a narrow one.
- **`mode="server"` takes the page as it comes** (piece E4): `manualSorting` and `manualPagination` of
  TanStack, `total` required by the union `DataTableModeProps`, the page kept inside the pages of the
  total, the count of "every row but" from the total, and `selectedRows` the rows of the page alone. The
  example on the platform asks the simulated server of the fixtures with `useEffect` (the page of `QueryTable`
  does it with TanStack Query); its busy state is derived (the answer on screen is for another request), never set in an
  effect.
- **`persistence` keeps the preferences, never the rest**: `load` once, in the initializer of the state,
  synchronous; `save` after a change of the order, the size or the columns, with the three
  (`preferencesOf`). A store that answers later passes `defaultState` and mounts the table then.
- **Columns leave a narrow table by priority, measured** (phase 4b.1, 2026-12-11; Marco chose the measure
  over breakpoints alone): `priority` on a column, the lowest leaves first, the rightmost of equals, one per
  measure (`nextDropped`, pure, tested). `useColumnFit` watches the scroller and the `<table>` with a
  ResizeObserver: it drops while `scrollWidth` passes `clientWidth`, and brings the last one back when the
  room grows past the room it left at and its least width fits. The least width of a column is the one
  measured while the table overflowed (every column, a growing one too, is then at its least): measuring a
  grown column at rest would count its share of the room and keep columns out. The room it left at keeps a
  column from leaving and coming back at one width. What left is not in the state and never saved; the
  engine takes it as `unavailable`, and `ColumnsMenu` shows it out of reach with `labels.unavailable`
  (`available` on its column, `description` on `Menu.CheckboxItem`, both added to ui for it). Measured in
  the frame of the platform: 1536 to 768px every column, 640px the weight out, 375px the round and the
  driver alone, and back at 768. The hook has a test of its own in jsdom, with a ResizeObserver stubbed and the
  widths given: drop, drop, restore, and no restore at the width a column left at.
- **`virtualized` runs on `@tanstack/virtual-core`, not on its React adapter** (phase 4b.2, 2026-12-11):
  `useVirtualizer` returns one object across renders, which the React Compiler reports as an incompatible
  library and skips even under `'use no memo'` (measured: 1 skipped). `useVirtualRows` keeps the
  `Virtualizer` in a state, sets its options in a layout effect, and reads the rows to draw and the total
  height through `useSyncExternalStore`, a new array when they change, so the compiled component follows:
  0 skipped. The core brings no `react-dom` peer, which the adapter did. It is a dependency of data-views,
  not a peer (Marco, 2026-12-11). ⚠️ The scroller is found through the ref of the frame, a parent, which
  React attaches after the layout effects of its children: the first layout effect can find no scroller,
  and the table stayed empty (measured, no row) until a passive effect attaches it once every ref is set.
  The rows not drawn keep their room with `Table.Spacer` (ui), a row of one cell across every column at an
  inline height, hidden from assistive technology. The union `DataTableVirtualProps` asks for a bounded
  height, no pages, the client and `DataTableFixedColumn` (a width, or grow with its floor): a column sized
  by its content would change width with the rows drawn. A table of a bounded height keeps its headers in
  view (`stickyHeader`), virtualized or not. Measured on 10,000 rows: 16 to 29 rows drawn, the headers at
  the top of the scroller at every offset, the last row reached, a search to 834 rows.
- **`SortableList` runs on an engine written here, `actions/sortable`, no dependency** (Matteo, 2026-12-16,
  task C6, for the states and the custom fields of CD Next, `[M3-38]` and `[M3-39]`). dnd-kit, which Orbit.Web
  uses, was weighed and left, as for `ColumnsMenu`: a second peer of behaviour, and its grid assumes items of
  one size, while the widget grid of C14 needs spans. The order is a list of keys and the draft moves the
  dragged key to the place of the item under the pointer, so the browser lays the items out again: one engine
  for a column, a grid and a row that wraps. The others glide from where they were (150ms, none under reduced
  motion), the dragged one follows the pointer through an inline transform. The list keeps no order:
  `onReorder({ key, from, to })` once on the drop, the shape of `POST states/sort?from&to`, and `moveItem` for
  the array. The whole row is dragged by default (Matteo: both ways, the row unless a handle is there): a
  control inside it (a button, a link, a field, a menu) keeps its press, a press that moves less than 4px stays
  a click, the click after a drop is swallowed, and no text is selected; under a finger the row is picked up
  after a hold of 250ms, so a swipe scrolls. `SortableList.Handle` wraps any element (Matteo chose a part over
  a prop: the row is the caller's `Item`, so the list cannot know where to draw a handle) and, mounted, makes
  the handle the only grip, with `touch-none` so a finger drags at once. From the keyboard the grip is a stop of
  Tab: Space or Enter picks up and drops, the arrows, Home and End move, Esc puts back (during a pointer drag
  too), the focus kept on the item moved, every step announced. ⚠️ **An event is taken only when its target is
  inside the item in the DOM** (and a key only on the grip itself): React carries the events of a portal through
  the tree of the components, so a press or a key in a dialog opened from a row picked the row up behind the
  dialog, the bug of Orbit.Web. Measured both ways: with the check out, a drag from the title of the dialog of a
  row moved the row to position 4; with it, nothing moved, and a space typed in the field of the dialog stayed
  in the field.
- **`TileGrid` is a list of tiles with sizes, not a canvas** (Matteo, 2026-12-16, task C14, for the home of
  widgets of CD Next). The sizes are a catalogue the caller gives (`sizes`, `TileGridSizes`: a name, its `label`,
  1 to 6 `columns` or `full`, 1 to 4 `rows`; Matteo, after five fixed sizes felt too few), and a tile names its
  `size` and the `sizes` it accepts. A tile writes its spans as custom properties (`--tile-columns`,
  `--tile-rows`, values from the data) read by `tile-span`, which takes `min()` of them and of
  `--tile-grid-columns`: the grid declares the count per breakpoint with `tile-grid-columns-*` beside the
  template of its `Stack` (safelisted, 2 to 6), so a size wider than the grid takes the whole row with no
  class per size (measured: `span 3` at 4 columns, `span 2` at 2). `columns` never takes 1, where a wide
  tile would open a column of its own. Every row is `--tile-grid-row-height` tall and holes are filled by later
  tiles (`tile-grid-flow`, `grid-auto-flow: dense`), as the request asked: the order on screen may differ from
  the order of the list, which Tab, the screen reader and the announcements follow. It runs on the engine of
  `SortableList` with `layout: 'grid'`: Left and Right move one place in the list, Up and Down to the index of
  the tile above or below, found by measuring (`verticalNeighbour`). Outside `editing` it is a plain grid;
  while editing the content of each tile is `inert` (a press opens nothing, the home of a phone), the tile is
  the grip and is named by its `label`, required for that reason, and a bar on its corner (`-top-2 -end-2`,
  outside the content, so it never covers a title) holds a `Menu` of its sizes and a remove button, each only
  when the grid takes `onResize` or `onRemove`. The opposite corner (`tile-grid-tile-resize`, Matteo: the menu
  and the corner both) is pulled with a pointer, and the tile follows it, pixel by pixel (Matteo: a tile
  jumping from size to size read as stuck): the engine of the grid writes `--tile-resize-width` and
  `--tile-resize-height` on the tile, which `data-resizing:w-(…)` reads, from the corner where the tile stands
  now (a new size may move it), within one cell and the room to the edge of the grid, four rows at most. The
  box is measured in cells of the grid (the template, the gaps, the rows): the nearest of the sizes the tile
  accepts is its preview, in the state of the grid, so the others reflow and glide while the pointer moves, and
  its cells are drawn dotted under the tile (`--tile-slot-width`, `--tile-slot-height`, a `::before`). On the
  release the tile settles from the box it had into its cells (150ms, none under reduced motion), one `onResize`,
  none for the same size; Esc gives it back. The bars of the other tiles step aside meanwhile. It is hidden from assistive technology and takes no focus: the menu offers the same sizes. A
  resize and a removal call `animateLayout` of the engine before the caller's handler, in the same event, so
  the tiles glide to their new places; a removed tile hands the focus to the next once it is gone (a caller may
  confirm first). The radio items of `Menu` keep it open after a choice, as in Pagination.
  While a tile moves every place it can take is dotted (Matteo, 2026-12-16): the other tiles with an outline
  (`data-drop-target`) and the slot it will land in with a `::before` of the dragged tile moved back by
  `--sortable-back-x` and `--sortable-back-y`, which the engine writes beside its transform, so the slot needs
  no element of its own. The colour is `--tile-grid-drop-color` (the quiet ink, at 40%); the bars of the tiles
  step aside until the drop, since they floated over the tile being dragged. From the pre-release review
  (2026-12-18): the 40% is in the default of `--color-tile-grid-drop` (a `color-mix`), not a `/40` in the
  classes, so a theme that declares the variable draws it at the strength it declares; the tile and its dotted
  slots take `rounded-surface`, the corner of the `Surface` a tile holds most often, not a fixed `rounded-lg`.
  Its context and `SortableList`'s are `contextBuilder` (a part outside its parent is a mistake).
  Measured in the browser: a drag from a small tile onto the last moved it there, Space, Down, Up, Right and
  Enter moved and dropped with the focus kept, sizes from the menu announced, the corner pulled one column made
  a small tile wide (announced, no move of the order) and further a hero, Esc gave it back, a removal focused the
  next tile, a press on a button of a tile opened nothing while editing and its dialog outside, and at 420px
  the grid had two columns with every wider size across the row.
- **`Timeline` is parts the caller maps, not an array of events** (Matteo, 2026-12-17, for the history of the
  states of CD Next, `[M3-44]`): the events are children in the order they are read, so it sorts nothing, and
  each date is the caller's text in a `Timeline.Time` (`<time dateTime>`), since ui has no dayjs. The mark is an
  `IconBox` (`sm`, round) from `icon`, `tone` and a `color` of the data, a `BadgeDot` with no icon, or `marker`
  whole, in a box of `size-8` so the line stays straight; `current` fills it and sets `aria-current`. The commands
  are a prop of the event, `actions`, not a part: they stand at the end of the first line, which a part among the
  children could not reach without the event reading them. `orientation` (Matteo: both ways) is a plain value
  through a context (`optionalContextBuilder`), not `Responsive`: each event lays itself out by it, which a class
  per breakpoint on every part would cost; a phone switches with `useIsMobile`. Across, an event is at least 12rem
  and shares the row (`min-w-48 grow basis-0`), and the list scrolls. The last event loses its line and its room
  through a child combinator from the event (`[[data-slot=timeline-event]:last-child>…]`), never `group-last`,
  which a timeline nested in the last event would match. `loading` with `loadingLabel` (`TimelineLoadingProps`)
  draws three events of skeleton in a status region; `empty` stands in for no child. From the pre-release review
  (2026-12-18): a skeleton event is `timeline-skeleton` (not `timeline-event`, which a theme styles with its tone),
  with its own last-child rules; the empty node is `timeline-empty` inside the root, as `thread-empty`; the box of
  the mark, of its skeleton, the rail of the fold and the offset of the text are constants side by side
  (`MARK_BOX`, `FOLD_RAIL`, `CONTENT_OFFSET`), one change moving all four. An `<ol>`, named by the type
  (`TimelineNameProps`). Measured on the platform: the title, the middle of the mark and the commands on one line
  (to the pixel), no line nor room after the last event, four events of 210px across 838px.
  `collapsible` (Matteo, same day) folds four events or more to the first and the last, with a `li` between them
  holding a `Button` that shows the rest at once; its texts are `expandLabel(hidden)` and `collapseLabel(hidden)`,
  both asked for by the type (`TimelineCollapseProps`), since the count is in the sentence. Fewer than two hidden
  never folds: the button would take the room of the event it hides. Open, the fold (`timeline-fold`,
  `data-expanded`) stays after the first event with its line whole, and its button folds the events again
  (Matteo, the same day: the first version left with the click and offered no way back). One place either way,
  so the button stays under the pointer and keeps the focus, with nothing moved by code; the first version moved
  the focus to the first event revealed. The state is `expanded` / `defaultExpanded` / `onExpandedChange`. An
  event marked `current` among the hidden is hidden too: in a history it is the first or the last. It counts
  direct children (`Children.toArray`), so a `Fragment` around several events folds as one; both branches
  render one array keyed alike, so no event and not the fold is mounted again by a toggle.
- **`Thread` holds no messages and formats no date** (Matteo, 2026-12-18, WeWork task 3dc9f917, from the
  `ThreadManager` of Orbit.Web, for the comments of CD Next `[M3-42]`). The messages are the caller's, top level
  with their `replies`, sorted here by `createdAt`; every change goes back through a promise (`onSend`,
  `onEdit`) or a call (`onDelete`, whose confirmation is the caller's), and every date through `labels` (`day`,
  `time`, `dateTime`), since ui has no dayjs. The groups are Orbit.Web's rules (`groupMessages`, pure): one author,
  one local day, 30 minutes from the message before, none with files before; `composer="top"` reverses days,
  groups and messages alike, the newest first. A reply hangs one level under its message, oldest first, and a
  reply to a reply answers the same message. An author is `ThreadPerson`, the `AvatarIdentity` of `Person`
  with an id (`identityOf` drops the id before an `Avatar`, where it would become an `id` of the DOM). The text is
  `Markdown` with `mentions`, so the subpath brings `react-markdown` and `remark-gfm` too. The commands of a message
  sit on its corner, `pointer-fine:opacity-0` and shown by a child combinator from the message on hover and
  `focus-within`, so a touch screen sees them always; the replies are a sibling of the message, not a child, or
  hovering a reply would show the commands of its parent. The edit is in place, Esc and Ctrl or Cmd and Enter,
  the focus back on the edit command after it. The composer is the `Textarea` of the package (2 to 10 rows),
  Enter a new line and Ctrl or Cmd and Enter sending; `@` after a space or at the start opens up to eight
  `people` (accents and case aside, `normalizeForSearch` of the list panel), above the field when the composer
  is under the thread, the field a combobox with `aria-activedescendant` while it is open, Esc closing it and not
  the overlay around. The ids sent are read from the text at the send (`mentionedIds`, a token not followed by a
  letter), so a mention deleted is not counted. Files come from a clip or a drop, checked by `validateFiles` and
  drawn with the private `FileRow` of `forms/file-upload`; a rejected file shows its reason and is not sent. A
  message sent is brought into view once it is among the messages, before or after its promise resolves: the ids
  before the send are kept in a ref and the first id not among them is scrolled to. The glyphs (reply, edit,
  delete, clip, send) are drawn in `threadGlyphs.tsx`: the package imports no icon library. ⚠️ The three
  handlers that wait are chains of `then`, not `try` and `finally`: the React Compiler skipped all three
  (`TryStatement with a finalizer`, and optional chaining inside a `try`), measured, 3 skipped, then 0. The
  message has no negative margin: a `-mx-2` for its hover made the thread 8px wider than its box at 375px,
  measured; the head carries the same `px-2` instead. Measured in a browser: a mention found without accents and
  inserted with the joiner, a send with Cmd and Enter brought into view with the focus kept, a reply under its
  message, a send refused keeping the text and its error, an edit saved with "(edited)" and Esc giving the focus
  back, a delete, a drop of two files with the one over 10 MB refused, the commands always shown at 375px on a
  touch screen.
  From the pre-release review (2026-12-18): `onEdit(message, edit)` takes a `ThreadEditRequest`, the text and the
  `mentionIds` read at the save as `onSend` reads them, and the field of the change has the `@` of the composer:
  both run `useThreadMentions`, one hook for the query, the list and its keys (private to the folder, not exported), the list drawn with
  `LIST_PANEL_CHROME`, the look of `LIST_PANEL` without its positioner (no border of its own any more). The
  change is a component of its own (`MessageEditor`), so its state lives only while a message is changed.
  `disabled` takes reply, edit and delete away, not the reply alone. `labels.saving` is the busy name of Save,
  `labels.remove` and `labels.added` have the shape of `FileUpload`'s, the second announced after a clip or a
  drop. Enter and the arrows are left to an input method while it composes (`isComposing`). New slots:
  `thread-day-label`, `thread-day-rule`, `thread-message-edit-field`, `thread-message-edit-actions`.
  `onOpenAttachment` and `onDownloadAttachment` are optional, as `onOpen` and `onDownload` of `AttachmentList` became: without the first the name is plain text, without the second there is no download button.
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
  a screen reader still reads it. ⚠️ Its headers stay in the grid at no height, not `sr-only`: an
  absolute `<thead>` leaves the grid, and the columns would lose the width their names give them.
- **A cell belongs to the column at its position.** `Table.Row` works out the position of every child
  during render, the sum of the `colSpan` before it, and hands it down through a context, one provider
  per child. ⚠️ An empty child (`{cond && <Table.Cell />}` when false) takes **no** position: React hands
  it to the callback as `null`, and the first version counted it, which measured wrong at once, since the
  grid has no track for it and a span after it left the next cell with no column. A column left out by the
  same condition in the header and in the rows closes up in both, and a span counts the columns on
  screen. The row opens a Fragment (`cellsOf`, its key in front of its children's, so two Fragments
  never share a key) and drops the empty children; it cannot see inside a component, so one rendering two
  cells puts both on one position and the cells after it one column early: they name their column with
  `column`. A cell reads only its own column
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
- **No part reads the root through a `group-*` variant** (piece 2, 2026-12-04). A group variant matches
  any ancestor, so a table nested in a cell took the layout, the density and the lines of the outer one.
  The layout is read through a chain of child combinators from the root (`[[data-layout=grid]>table>*>tr>&]:`),
  which stops at the nearest root; the density and the lines are variables the root declares through a
  utility (`table-density-*`, `table-dividers-*`), which a nested root declares again; the last row is
  `[tr:last-child>&]`, not `group-last/row`. Measured on a comfortable table with every line around a
  compact one with the lines of its rows: 16px and 41px rows outside, 8px and 29px inside, no column line.
- **The densities moved up one step** (Marco, 2026-12-05): the old `regular` is `compact` (rows of 32px,
  12px at the sides), the old `comfortable` is `regular` (40px, 16px), and `comfortable` is new (48px, 20px),
  so the default table reads as the reference of the review. The fallbacks of the keys follow `regular`.
- **The header is the one of the tables of the documentation** (Marco, 2026-12-05): the names in capitals,
  spaced a little (`table-head-text`, `--table-head-case` and `--table-head-tracking`), medium, on `--muted`
  at 50%. The tint is a gradient over `bg-table`, as the fill of a row is, so a sticky header stays opaque
  over the rows under it. A sortable header writes the names through its button with the same utility: the
  preflight of Tailwind takes the case off a `<button>`, measured, the names came out as written. The
  footer is written as the header (Marco, 2026-12-05): its tint (`--table-foot-background` falls back on
  `--table-head-background`), the size, the ink, the case and the tracking of the names, and a weight that
  falls back on theirs, so a product that retunes the header retunes the footer with it.
- **`dividers` defaults to `all`** (Marco, 2026-12-05), the lines between the columns as well as the rows,
  as the reference of the review draws them.
- **A variable of the product always wins over the default of a density.** The density utilities declare
  `--table-density-*`, names of their own; the keys of the theme read `--table-cell-x` (and the others)
  first. A utility that set `--table-cell-x` itself would shadow a `:root` declaration, the defect of
  problem 2 of the review. One density alone is retuned with `[data-slot='table'][data-density=…]`.
- **`dividers` is the lines inside, `frame` the lines around** (Marco, 2026-12-04, renaming `borders`):
  one enum for the frame rather than a border and a radius, since a corner without its lines, or two sides
  with corners, draws nothing coherent. `none` for a table in a card, `horizontal` for a table edge to
  edge in a flush `Surface.Section`, `all` with `--table-radius`. `--table-edge-x`, the room of the first
  and the last cell, lines the values up with the title of the card (measured: 378px both).
- **`bg-table-head-background`, not `bg-table-head`.** A colour key `--color-table-head` made Tailwind read
  `text-table-head` as a colour, and the size of the headers was lost (measured 14px instead of 12px):
  a name used by a size or a weight is never also a colour.
- **The theme reader of the platform knows the names a key adds to a namespace** (`--spacing-*` for the
  padding and height utilities, `--text-*`, `--font-weight-*`), with the variable they read first, and
  files a knob ending in `-width`, `-size` or `-indent` among the sizes, and one ending in `-color` or `-background` among the colours; it follows a functional utility of a colour (`table-row-fill-*`) to the key it reads. A variable a utility sets (the sizes of a Heading) is
  left out, since no product sets it. Compared on every page before and after: only the table changed.
- **The measures of a column are the tracks of the grid, said plainly** (Marco, 2026-12-03, piece 1):
  `width` (a number of pixels or a length), nothing or `minWidth` (its content), `maxWidth` (its content
  up to a limit), `grow` (a share of the room left, `true` or a weight). One way at a time, by the union
  `TableColumnSizingProps`; no percentage, since the table has no width to be a share of. A scale of
  named widths and a `fill` were proposed first and rejected: a checkbox column of 44px is the common
  case, and `fill` did not say what it took. Every track reads `--table-column-<name>-width` first.
- **How the widths resolve was measured, not reasoned**, in Chrome with long values at 300 to 1200px.
  The `<table>` is `w-max min-w-full`; with it a column that grows widened the table to its longest
  value (945px in a 400px scroller). Hence: the cells of a growing column are `contain: inline-size`
  (their width leaves the count, the header's stays, so the column is never narrower than its name);
  only `fixed` and `capped` cells are `min-w-0`, because a content cell with no minimum let the grid
  shrink it to its padding; every cell is `overflow: clip`, which unlike `hidden` keeps the automatic
  minimum. `w-full min-w-min` was tried and dropped: a capped column fell to 24px. Measured result:
  fixed columns hold, content columns keep their value, capped ones end in an ellipsis, growing ones share
  the rest by weight down to their floor, and the scroller scrolls only after.
- **A capped column takes its floor on the header** (`min-width` inline), since `fit-content()` takes
  none.
- **In development a body row checks itself after the table settles** (a timeout, since the cells learn
  their columns in the render after the headers'): it must cover every column, each cell in a column of
  its own. A component rendering two cells shows up as two cells on one column. One
  message per table and per kind (`warnOnce` of the store); two columns with one name warn too.
- **A row declares one fill, and its cells paint it over the surface of the table** (piece 3,
  2026-12-04): `--table-row-fill`, chosen in JS by the row in a fixed order (the footer's, the selection,
  the highlight, the tone, the stripes) and set by one class, so no two rules of CSS compete; the one
  exception is a striped row, `table-row-unfilled` and `even:table-row-fill-table-row-stripe`, where the
  variant wins by the order Tailwind gives variants after bare utilities; each cell
  paints `bg-table` under a gradient of it, so a cell stays opaque under a translucent tone (pinned cells,
  piece 6). The tones go through the functional utility `table-row-fill-*`, which reads the `--color-*`
  keys with `--value()`: `--color-success-soft` is inlined by `@theme inline` and never emitted as a
  variable, so `var(--color-success-soft)` would read nothing, and copying its chain would make a second
  table of tones (problem 4 of the review). `ROW_TONE` maps the tones to those classes because a class
  built at runtime is invisible to the scanner; it is typed on `TableRowTone`, so a new tone does not
  compile until it has its fill, and it holds names, not colours. The stripes come from the context, not from a variable of the
  root, which the reader of the platform could not see.
- **A row with a state frames itself in the ink of its fill** (Marco, 2026-12-05): a grey line beside a
  green fill read badly. The row picks its lines with its fill, in JS (`ROW_RULE`, the selection and the
  highlight in primary): `table-row-rule-*` mixes the soft ink of the tone, `--table-row-rule-strength`
  (25%) of it, with the surface of the table, opaque, so the four sides are one colour, and the row reports
  `data-framed`. **Every row draws the line over itself**, so the line between two rows belongs to the lower
  one; a framed row draws the line under itself too and the row after it draws none
  (`[tr[data-framed]+tr>&]:border-t-0`), the row of detail likewise. The first row of the body leaves its
  top to the line under the headers, a framed last row its bottom to the frame, and the first row of the
  footer always draws its line. ⚠️ The first version drew the line over a framed row as an outer shadow
  covering the line of the row above: the `clip-path` of the shade of the inner pinned column cut it, and
  the line stayed grey in that column (measured at 5x). Widening the clip would have let the shade spill a
  pixel and doubled it at every row. The other choice, translucent lines that darken any fill, was weighed
  and dropped: the line over a toned row stays the row above's. `table-row-rule-none` on the plain rows and
  on the root keeps a table nested in a cell in its grey, and declares the share the rows read: a knob read
  by a functional utility alone is invisible to the reader of the platform. The frame of the table and the
  line under the headers stay grey (Marco: not worth breaking anything for).
- **A cell is its value or an `Item` drawn from its props** (Marco, 2026-12-05, from the cell of Orbit with
  `avatar`, `icon`, `meta`, `header`, `content`): `leading`, `eyebrow`, `title`, `description`, `trailing`,
  the names of `Item` and `Heading`, since `header` is the column's and `content` the children's. Given a
  `title`, the cell renders an `Item` (slot `table-cell-item`) with a `Heading` of size `sm`, the title medium
  (`font-table-cell-title`, `--table-cell-title-weight`, a key so `cn` replaces `font-heading-title`), so a
  row of a table and a row of a list read the same. The eyebrow drops the capitals, the tracking and
  the medium of a heading's eyebrow (Marco, 2026-12-05: it outweighed the description): 11px against the
  12px of the description, the same grey. The children or the props, never both:
  `TableCellContentProps` is a union, and the strict check counts `CellContent` among its fragments (`Content` alone would have skipped `LabeledContentProps`). Every line
  takes `lines={1}` unless the column wraps; the item sits where the column aligns (`[td[data-align=end]>&]`),
  the leading at its start. `title` shadows the native tooltip of a `<td>`, and a cell given both a title and
  children does not compile. The rows of a first load stay one line tall, shorter than a row of such cells.
- **No `primary` tone for a row** (Marco's review, problem 5): it is the colour of the selection, and a
  row of that tone read as chosen. **The states are tones** (Marco, 2026-12-05): the selection is the primary
  tone (`--primary-soft`, the default of `--color-primary-soft` written again in its key, since an inlined
  key is no variable), the highlight half of it with a mark, a disabled row the muted tone with the quiet ink
  (`text-muted-foreground`, no opacity), each one framed in the ink of its fill. The order of the fills is
  disabled, selected, highlighted, tone, stripes: a row that cannot be used cannot be chosen, and a toned
  row that is disabled loses its tone. The mark is an inset shadow on the first cell (`table-row-mark`,
  colour through `shadow-table-row-mark`), so it takes no width (measured: 91px on every row, marked or not).
  With the neutral defaults the primary is near black, so the frame of the selection is a darker grey than
  the frames of the tones; a coloured primary tints it.
- **`aria-selected` is gone from a plain table**: it means something only under the role of a grid. The
  checkbox of the selection column (piece 8) says it; a grid gives it through the props of its rows.
- **`sort` and `onSort` are one fragment, `TableColumnSortProps`** (piece 4, problem 8 of the review):
  `sort` is `asc`, `desc` or `none`, never `false` or `undefined` for "sortable and not followed", so
  leaving it out can only mean "does not sort". A sortable header gives its padding to its button
  (`data-sort:p-0`), which takes the room of the cell and of the edges, so the whole cell is pressed
  (measured: the button 32px in a 33px header, the line under it). The arrows stand before the name in a
  column aligned at its end. A native `<button>`, as the package allows for the header of a sortable
  column.
- **The empty row and the rows of a first load read the registry** (piece 5, the rest of problem 7):
  `useTableColumns` subscribes to the columns, so neither takes a count. Their cells are
  `contain: inline-size`, so an empty state or a bar never widens a column: while they are on screen the
  columns take the width of their names, and widen to their values when the rows arrive (measured
  62/416/60/58 loading, 91/338/108/58 with rows). The bars take the side the values of their column read.
  `busy` on the body is `aria-busy`, for a first load and a refresh alike.
- **Where a pinned column sticks is measured, not computed** (piece 8, Marco, 2026-12-04, reversing the
  rule of piece 6 that a pinned column must have a width): the root, in a layout effect with a
  ResizeObserver on the pinned headers, sums the widths on screen of the headers pinned between a column
  and its side and writes them on itself as `--table-pin-<name>`, which the cells read inline. Any column
  can be pinned, sized by its content (the selection, the actions) or hidden at a breakpoint, where it
  counts for nothing. The store still tells the inner column of each side. Measured: the selection 40px,
  the code pinned after it at 40px, the district of the scrolling example at 96px.
- **The shade of a pinned column is a state the root writes itself**: `data-overflow-start` and
  `data-overflow-end`, from a scroll listener and a ResizeObserver, written on the element, so a scroll
  renders nothing. The mark of a highlighted row and the shade share the box-shadow of a cell through two
  variables (`table-cell-shadows`), so a cell both highlighted and pinned keeps both. The inner pinned
  cell draws a 1px line on its inner edge (inset) and throws the shade outside, over the columns scrolling
  under it (Marco's review, 2026-12-04). The shade has a spread of its size and an offset of as much back,
  so it is taller than the row, and a `clip-path` of the cell cuts it at the top and the bottom and lets
  it out on the inner side alone. ⚠️ Two shapes failed: a spread of minus the size shortened it at the top
  and the bottom of every row, a gap per row; an inset shade inside the cell was continuous but made the
  pinned column look sunk under the ones that scroll. Its colour is a key read through `table-pin-tint-*`:
  the reader of the platform could not follow a knob whose default holds nested parentheses then. It can
  since the pre-release review (2026-12-18), which filed the weights and the sizes it reached by name.
- **Pinned columns are released past a share of the width** (Marco's review, 2026-12-04): at 320px the
  three pinned columns of the scrolling example took 282px of a 270px scroller, so the table scrolled under
  them and looked frozen. The root sums the measured widths of the pinned headers with the offsets, and
  past `--table-pin-limit` of its visible width (two thirds when undeclared, read with
  `getComputedStyle`, so a stylesheet sets it) writes `data-pins-released`, which makes the cells static
  and turns the shades off. The widths do not change with it, so it cannot flip back and forth. Measured:
  released at 320 (scrolled 300 by 300 with the wheel), pinned at 600 with both edges drawn.
- **The headers stick to the table, never to the page** (decision 3): a table that scrolls sideways is a
  scroller, and nothing inside it sticks to what is outside. `height="fill"` in a container as tall as the
  room left is the pattern of a page that is a table.
- **A column leaves at a breakpoint on its header** (piece 7, the rest of problem 12): `hideBelow` and
  `hideFrom` on `Table.Column` are registered, the cells take the classes of the shared props for their
  column (`not-md:hidden`, `lg:hidden`, already in the safelist), and the root writes one template per
  breakpoint (`--table-columns`, `--table-columns-sm`… read by literal `sm:grid-cols-(…)` classes), so the
  track leaves with the cells. A cell covering more columns covers the ones on screen: the store gives its
  spans per breakpoint as one string, which compares by value, so the cell renders again only when they
  change. Such a cell never takes the hiding of the column it starts on (the review of piece 7 found it
  vanishing with its first column while it still covered one on screen): it leaves only where none of its
  columns shows, through the same `not-<bp>:hidden` and `<bp>:hidden`; a gap in the middle has no class,
  and the cell stays there on one column. Measured with a span over the driver and the vehicle: gone at
  400px, one column at 820, two at 1200. A pinned column can be hidden too: while it is, it takes no
  room, and the ones pinned after it close up, since where they stick is measured. Measured at 400, 820
  and 1200px: four, four and five tracks, the total over three, three and four columns, aligned with the
  stops at every width.
- **Columns dropped by a measured fit, by priority, are left to the engine of data-views**: they need the
  width of the container, a state the parts do not keep.
- **No `actions={n}`, no width computed from the controls** (Marco, 2026-12-04): a number of actions is
  wrong on the first row with one less or one more, and a formula of sizes and gaps drifts from the
  controls in silence. `kind="actions"` and `kind="selection"` are sized by their content, which a subgrid
  makes the same on every row (measured: 128px for three `sm` icon buttons and the padding, kept on the row
  with two). The kind lays the cell out (controls at the end in a `Stack`, boxes centred), never cuts it,
  so the focus rings show, gives the skeleton a box or a control, and an actions header only a `label`.
- **A row is pressed through `Table.RowTrigger`, by forwarding, not by a stretched `::after`**: a sticky
  cell is a containing block, so an overlay from a pinned trigger stayed inside its cell, and it covered
  the other controls of the row. The row forwards a click to its trigger unless the click is on a control
  (`INTERACTIVE`), in a row of a nested table or at the end of a selection of text; the keyboard reaches
  the trigger, a real button or link. The row writes `data-interactive` itself when it holds a trigger of
  its own, which the hand and the hover read; a disabled row takes neither and disables its trigger.
  A trigger that is a link (`to`, a `LinkTarget`, or a router's link in `as`) opens like a link from
  anywhere on the row (Matteo, 2026-12-17, task C4, for CD Next, `[Design-14]`): a plain press is
  `trigger.click()`, which the router takes; Ctrl, Cmd, Shift and the middle button (`auxclick`) open
  its `href` with `window.open` (`noopener`, `popup` for Shift). ⚠️ Not a click with the keys sent to the
  link: it was tried first, and a browser that ignores the keys of a click a script sends follows the
  link in this tab, losing the page; the pane of the desktop app could not tell either way. Measured:
  plain press in the page, Cmd a tab, Shift a window, the middle button a tab, a disabled row nothing,
  a selection of text nothing. The row takes the default of a `mousedown` with the middle button (no
  autoscroll) or with Shift (no selection extended to the row), and a selection left on the page does not
  stop a Shift or middle press. A button trigger opens with any key held, and the middle button does
  nothing on it. `rowTo` of DataTable is the same on every row, and makes the name of a card or an item a
  link too; given with `onRowOpen` it wins, not a union of the type: one more union over the others ran
  `tsc` out of memory on data-views (measured, 4GB). In the cards and the items a disabled row opens nothing
  either (2026-12-18, pre-release review): its link has no `href`, `role="link"`, `aria-disabled` and
  `tabIndex={-1}`, its button `disabled`; tested in `DataTable.test.tsx`.
- **`Table.ActionIconButton` brings Base UI into `data/table`** (Marco, 2026-12-04, reversing piece 8b):
  an `IconButton` whose fill is `ghost` unless it says another, for the actions of a row and the toggle
  of a row that opens. `IconButton` carries the Tooltip of Base UI, which the rule on icon-only controls
  requires, so the subpath now needs `@base-ui/react`: a project that draws tables without it fails to
  build. Weighed and accepted: every Proedis application has Base UI, and the default of a row's actions
  belongs to the table. Piece 8b had kept the toggle out of the parts for that peer alone. The toggle is
  a `Table.ActionIconButton` with `aria-expanded` and `aria-controls`, in a column of `actions` aligned at
  the start, so it is never cut and a nested row indents its first value, not the toggle. `expanded` on a
  row reports `data-expanded` for its chevron.
  It is not square (Marco, 2026-12-10: the actions took a giant room): a ghost draws no box, so the square
  was room nobody saw. `aspect-auto px-1`, 24px wide at `sm` with its border, the size a target needs, the
  height the control's. Measured: three actions in 112px instead of 136, the icons 14px apart instead of 22.
  A filled action is square again (Matteo, 2026-12-21, from CD Next, which wants the actions light as in
  Orbit.Web): the narrow width is the ghost's alone, since a fill draws the box. `DataTableRowAction` takes a
  `tone` (the seven, or `default`, the muted ink) and a `fill`, and `rowActionsFill` on `DataTable` the fill of
  every action and of the button of the menu. The menu keeps its items: only a destructive one is red there.
  Measured: `soft` 32 by 32 at `sm`, ghost still 24 by 32.
- **A refresh waits under a veil** (Matteo, 2026-12-21, from CD Next: every list of an area is a table from a
  server, and a filter changed on a slow network left the old rows looking like the answer). `busyLabel` on
  `Table.Body`, `labels.refreshing` on `DataTable`, given only past the first load, which keeps its bars. The
  body refuses the pointer at once (`*:pointer-events-none`), so no record the new filters leave out is
  opened, and the veil comes after 200ms and stays 400ms at least (`useDelayedBusy`): measured on the server
  of the examples, which answers in 450ms, hidden at 150ms, shown at 300ms and 500ms, gone at 800ms. The veil
  is a row out of the grid (`table-busy-row`, `absolute inset-0`, `z-10`, over the pinned cells and under a
  sticky header), painting `--table-busy-veil-background`, the veil of an overlay undeclared; its cell holds
  `BusyVeil` in the first 20rem of the body: centred on a page of 25 rows the spinner fell under the fold, and
  a sticky one cannot follow the page out of the scroller of the table. The cards and the items wait the same
  way, with the same timing. Without the label nothing changes: `aria-busy` alone.
- **`ModalSelector` is a `DataTable` in a `Dialog`, and its value is the rows** (Matteo, 2026-12-21, WeWork
  d767646b, for the `.Modal` of every selector of CD Next; the 2.x one left with ui 3.0). Single (a press on a
  row chooses it, marked with `highlighted`, no boxes) or `multiple` (the boxes, the header choosing the page, a press on the row ticking it too: Matteo, the same day;
  `onRowOpen` toggles the row in the draft, and the box keeps its own press, which the row never forwards), a
  union of the type with two signatures, many rows first: on the union alone an `onConfirm` typed by the caller
  had the rows inferred as the row (measured on the platform, an array taken for a row). `onConfirm` returns
  `unknown`, a promise being waited for: `void | Promise` refused a callback returning a value. The choice is a
  draft (`modalSelectorDraft.ts`, pure, tested), a map by `rowKey` in the order chosen, started again from `value`
  at every opening (a state adjusted during render, as the table corrects its page), so a row chosen on a page
  stays when another page or search is on screen; the table is handed `selection` from the draft and the
  change of the choice goes back to it, every other change to whoever keeps the request: the selector in
  memory, the caller with `mode="server"`, whose `onStateChange` never receives the choice (its own
  `selection` is handed back as it was). No "every row but": the value is rows, and the bar of the table, the
  only way to choose every row, is left out by `DataTableSelectionLabels.bar` becoming optional, the footer
  counting instead. `labels.chosen` shows the draft alone, in memory with a state of its own, asking nothing of
  a server, and turns off when the draft empties. `unavailable` disables a row (out of the choice, its trigger
  too) and wraps the `cell` of the first column with a quiet `Badge` (`aria-hidden`) and the reason in
  `VisuallyHidden`, the caller's array untouched; an item cell takes it in `trailing`. A row of `value` is never
  unavailable: a disabled row draws its box unticked, so a row given and blocked was counted and not shown.
  `multiple` makes the Dialog `dirty` on a draft that differs from `value`, `discard` required; a promise from
  `onConfirm` is the `submit` veil, closing on resolve and keeping the draft with `labels.confirmError` on
  reject. Measured on the platform: thirty types in memory with three already there, two added under the veil
  of 600ms; rounds of a server in pages of eight, one chosen on page 1 and one on page 2, both in the view of
  the chosen ones and confirmed, the page of the caller kept; one type chosen by a press; the discard prompt on
  Cancel; at 375px in dark no overflow. ⚠️ The dialog follows its content, so it grows and shrinks with a search
  or the view of the chosen ones, and the footer moves with it.
- **`Table.RowDetail` is one cell across every column, its content sticky at the start and `100cqi`
  wide**: the root is a container (`@container`), so the content is as wide as the nearest table shows and
  stays in view while the columns scroll (measured at 168px with the rows scrolled by 60). It is not a
  `Table.Row`, so it takes no position and the rows around it keep their columns.
- **`depth` indents the first value of a row**, the first cell of a data column, through
  `:nth-child(1 of [data-kind=data])`, by `--table-row-indent` per level; the boxes and the controls before
  it stay put. A treegrid's keyboard and levels are the engine's.
- **The parts are exported flat too** (piece 9, problem 9): `TableRow`, `TableCell` and the others, the
  same components, for a Server Component, which cannot read a property of a client module. The exception
  to the compound invariant is written in `packages/ui/ui/CLAUDE.md`; the documentation writes the
  compound and shows the flat names in a section of their own.
