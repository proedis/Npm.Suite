---
paths:
  - "packages/ui/ui/src/overlays/**"
  - "apps/platform/src/routes/ui/overlays/**"
  - "apps/platform/src/examples/overlays/**"
---

# `@proedis/ui`: overlays

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there.

Choices in this section that look improvable and are not:

- **The nesting of dialogs is a context of ours** (`OverlayLevelContext`), not Base UI's `data-nested`:
  a dialog opened from inside another must be rendered inside it, and then sits lower over a lighter
  veil. The discard prompt of `dirty` is rendered inside its dialog for that reason.

- **A Dialog gives the first focus to a field of its toolbar before one of its body**: a search on top
  is the field a selector opens on.

- **The veil of an overlay comes at once** (Marco, 2026-11-25). `useOverlayBusy` asks `useDelayedBusy`
  for `{ delay: 0 }`: the 300ms default, right for a wait nobody asked for (a table refreshing, a remote
  search), read after a press as an interface slow to react. The veil fades in over 150ms and keeps the
  400ms minimum, which is what stops a fast answer from blinking. While saving the header goes under it
  (`z-20` only while not inert, so the x of a loading dialog stays usable), and the veil reads
  `rounded-overlay`, so it covers the whole panel at its corner.
- **The three overlays share one corner** (Marco, 2026-11-25). `--overlay-radius` is the corner of
  Dialog, Drawer and AlertDialog, `lg` undeclared; `--dialog-radius`, `--drawer-radius` and
  `--alert-dialog-radius` let one of them differ and fall back to it. The panel carries the variable of
  its component (`overlay-corner-dialog` & co.) or the step of its `radius` prop (`overlay-corner-xl`),
  and the panel and its waiting veil both read `rounded-overlay`, so the veil never shows a square corner
  over a round one. `radius` has a `default` member for the reason `Button.radius` has one. The Drawer
  also takes `variant`: `floating` (8px from the edges, the default) or `attached` (against the right
  edge, the top and the bottom, square, no `data-radius`), and `--drawer-inset` follows either.

- **Five sizes by name, each a variable of the theme, and no width per call site** (Matteo, 2026-12-16,
  from CD Next `[M3-104]`: its settings, a bar of groups and a page, opened over the current page).
  `xl` (1200px) and `full` joined `sm`, `md` and `lg` on Dialog and Drawer. Every size reads
  `--dialog-width-<size>` or `--drawer-width-<size>`, falling back to `--overlay-width-<size>`, as the
  corner does: `w-dialog-xl` & co. are keys of `--width-*` in an `@theme inline` block, so the fallback
  is resolved where the panel is. `full` is 95vw for a dialog, the whole window for a drawer (which keeps
  its 56px of page), and a `full` dialog has a fixed height, `--dialog-height-full` (90vh), so its body
  scrolls and the panel does not change size from page to page. No `width` prop with a free value: Orbit.Web
  took a percentage per screen and every screen chose another one; a product retunes a size in the theme.
  A dialog and a drawer show the index of their `sections` from `lg` up: the widest sizes are where an
  index fits best, settings with their groups first of all. `cn` knows the eleven widths (the AlertDialog's
  too) and the height (`w` and `h` in its classGroups), or a `className` such as `w-96` would no longer replace the size.
  From the pre-release review (2026-12-18): each component holds its own map of widths and passes the class to
  `OverlayFrame`, as it passes the class of its corner (`overlay-corner-dialog`): the theme reader of the
  platform credits a page with every class of the modules it imports, and one map in the shell listed the
  drawer's variables on the Dialog page and all of them on AlertDialog. `AlertDialog` has one width of its
  own, `--alert-dialog-width` (`w-alert-dialog`), falling back to `--dialog-width-sm`, then
  `--overlay-width-sm`. `--dialog-height-full` falls back to 90vh alone: an `--overlay-height-full` read by
  one component only was a knob nobody documented. `showsSectionIndex` says from which size the index shows.

- **The footer is 24px from the bottom, as from the sides** (Matteo, 2026-12-16, from a graphic review of
  CD Next): `px-6 pb-6` on `OverlayFooter`, so the last button sits square in the corner. At `pb-4` it was
  16px from the bottom and 24 from the side, and the corner read crooked.
