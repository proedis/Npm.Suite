---
paths:
  - "packages/ui/ui/src/display/**"
  - "apps/platform/src/routes/ui/display/**"
  - "apps/platform/src/examples/display/**"
---

# `@proedis/ui`: display

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there.

Choices in this section that look improvable and are not:

- **An IconBox is one number per size.** `--icon-box-scale` (0.6 to 2.2, `md` 1) sets the side (the
  `size-*` step it equals), the glyph (half the side), the corner (`rounded-icon-box`, the radius step
  times the scale) and the halo (a quarter and a half of the side). Marco asked for the proportions to be
  the same at every size (2026-11-25); the table of hand-picked steps it replaced had the glyph from 58%
  of the box down to 39% and the corner from a third to more than two fifths. Measured: glyph 0.50 and
  corner 0.40 of the side at all six sizes. ⚠️ One utility per size (`icon-box-scale-xs` & co.), not a
  functional `icon-box-scale-*`: Tailwind generates a bare number only on a quarter, so 0.6 produced no
  CSS while 1 did, and the radius silently stayed the `md` one. `radius` is the step a `md` box would
  show, scaled; `none` and `full` are absolutes. The halo is two shadows of the box itself: the two
  spans it used to be sat at `-z-10` and went under the background of the first ancestor that had one,
  which is why it never showed. `soft` has no hairline any more.

- **A colour from the data is `color`, beside `tone`, never a tone** (Matteo, 2026-12-16, from CD Next
  `[M3-36]`: Orbit saves a hex on types and states). `IconBox`, `Badge` and `BadgeDot` take it; `tone`
  stays the closed vocabulary of seven. The component writes it inline as `--data-color` and appends
  `DATA_COLOR_CLASSES` of `core/dataColor.ts` after the tone's, so `cn` replaces them and a `className` still
  wins: a value from the data cannot be a class, and an arbitrary value is refused by the lint. `soft` and
  `subtle` write with the colour mixed half and half with the foreground (`--data-color-ink-mix`,
  `50%`): measured, at 75% a light grey and a yellow fell to 2.2:1 and 2.6:1 on a light page, at 50% every
  colour tried reads at 4.4:1 at least, 6.7:1 on a dark page. `solid` takes a white or a dark ink from the
  WCAG luminance of the hex (`dataColorInk`), so a mid blue or red gets the dark one, being where the
  contrast is (5.4:1 against 3.7:1 for white). The halo of an `IconBox` stays the tone's: not asked for.
  From the pre-release review (2026-12-18): the soft tint is `--data-color-soft-mix` (10%) beside the ink mix,
  so the knobs a product retunes are the two mixes, the two inks and the contrast between them, documented on the IconBox and Badge
  pages (a BadgeDot is the colour alone, none of them moves it). A solid fill writes its ink always, the
  foreground for a colour that is not a hex: `--data-color-ink` inherits, and a solid box inside another took
  the ink of the colour around it. The data colour left `core/tone.ts` for `core/dataColor.ts`: the theme reader
  credits a page with every class of the modules it imports, and every component painting a tone listed the
  data colour too. The halo and the initials are counted from `calc(var(--spacing) * 10)`, the side of a `md`
  box, not a fixed 2.5rem, so a rescaled `--spacing` moves them with the box.
  The rule of the solid ink is the theme's (Matteo, 2026-12-21, from CD Next, which wants white down to 1.8:1):
  the component writes `--data-color-ink` as a `color-mix` of the two inks whose share of the light one is a step,
  `clamp(0, (contrast - var(--data-color-ink-light-min-contrast)) * 10000 + 1, 1)`, the contrast of white with the
  hex counted in JS (`lightInkContrast`). A provider was weighed and left: IconBox and Badge are in the root
  barrel, which a Server Component renders, and a context is not read there; a global configuration would have to
  run on the server too. One number covers both preferences, since the two contrasts multiply to 21: the default is
  √21 (4.5826), the WCAG rule `dataColorInk` still applies, and a product preferring the dark ink down to C declares
  21 / C. Measured on the IconBox page: the default gives the inks of before, 1.8 white on all but a yellow 400 and
  a grey 200, each ink pure, never a mix.

- **Initials in an IconBox are a prop, `initials`, shown as given** (Matteo, 2026-12-16, from CD Next
  `[Design-14]`: a type with no icon shows the first two letters of its code, as the avatar of Orbit.Web).
  A prop rather than a part (`IconBox.Initials`) or a string child: a string child would turn any text
  passed by mistake into initials unnoticed. An image took another shape, `ImageBox` (below), because its
  fallback needs a script. The
  component neither cuts nor capitalises: the caller knows which letters say the most, as with
  `Avatar`. The size is a share of the side (`--icon-box-initials-size`, 0.4, in the `icon-box-initials`
  utility), not a `--text-*` step per size, because those steps are not proportional (an Avatar's text is
  35% of its side at 40px and 46% at 24px). The letters are `aria-hidden`, like an icon: the box sits
  beside the name it stands for. The root reports `data-content`, `icon` or `initials`.

- **An image in the frame of an IconBox is `ImageBox`, a component apart** (Matteo, 2026-12-16, from CD Next
  `[Design-13]`: the logo of a job in the header of its record). Not an `image` prop on `IconBox`: falling
  back to the icon when the image fails takes a script, and `IconBox` would have become a client
  component everywhere, out of what the root barrel promises a Server Component. `ImageBox` sits in its
  own subpath on Base UI's Avatar, which loads the image apart and renders it only once loaded. The frame
  reads the side and the corner from `display/icon-box/frame.ts` (private, not re-exported), so the two
  cannot drift; every prop of IconBox but `halo` goes to the IconBox drawn in its place, whose slot stays
  `icon-box`. The frame is empty for the first 300ms of a load, then shows the IconBox (the `delay` of the
  Fallback): an image from the cache never flashes the icon first. The image is decorative (`alt=""`) and
  whole (`object-contain`). `data-status` folds Base UI's `idle` into `loading` and says `none` with no
  source.

- **`BadgeDot` is static and sits in the root barrel**, like `Badge`: no context, no behaviour, so a
  Server Component renders it. The pulse is Tailwind's `ping` on its `before:`, gone under reduced motion
  (the copy is hidden, not frozen mid scale). It is hidden from assistive technology unless `label`
  names it: a colour is never the only carrier of a state. The `Avatar` takes it through `indicator`,
  which renders a box of its own around the circle (`avatar-indicator-anchor`), because the circle is
  `overflow-hidden` and would clip a mark on its corner. `Avatar.radius` follows its inner line too
  (`after:rounded-*`), `default` is `--avatar-radius`, a circle undeclared.
- **`Badge` is static, and the `×` is not coming back.** Both references say a badge communicates
  rather than being clicked; one of them then puts a removable `×` button inside it. That is the `Item`
  trap again: a control inside a label needs the label not to be a control, and needs its own name,
  focus ring and keyboard path. A removable chip is a button with a badge in it.
- **`Item` owns the truncation plumbing, and it is `grow`, not `flex-1`.** `grow min-w-0` on the
  heading plus `shrink-0` on the tail is the whole reason the component exists rather than a `Cluster`
  with three children: it is what makes a long title truncate instead of pushing the actions out of
  the row, both references carry it three times per file, and a caller who forgets it breaks nothing
  until some content length nobody tested.

  ⚠️ `grow` rather than `flex-1` is what lets `direction` be **responsive for free**. `flex-1` sets
  `flex-basis: 0`, whose behaviour in an auto-height column depends on intrinsic sizing; `grow` leaves
  the basis alone and distributes only *positive* free space, of which an auto-height column has none.
  So one pair of classes is correct in a row and inert in a column, and no per-breakpoint plumbing is
  needed — which would have cost 12 safelist entries for a single prop.

  ⚠️ The plumbing lives on the parts, not on the row (Marco, 2026-11-25). `Item.Heading` **is** a
  `Heading` with `grow` (and the `min-w-0` every Heading has); `Item.Icon` is a box around any leading
  visual, `shrink-0`, centred. It used to be a descendant selector on the row,
  `[&>[data-slot=heading]]:grow`, which beat a `grow-0` on the heading (`0,2,0` against `0,1,0`) and
  left the leading visual with no slot. Only `LabeledContent` keeps the descendant rule, having no part.
  `Item.Heading` replaces the `heading` slot with `item-heading`, as `Surface.Header` replaces `item`.
- **`interactive` is an affordance and never a semantic.** Both references derive it from
  `clickable || onClick` and then put `role="button"`, `tabIndex` and a hand-written Enter/Space
  handler on a `div`. That re-implements a button badly and breaks the moment the row holds a control
  of its own, since a `button` inside a `button` is invalid — one of the two files carries a note to
  itself about exactly that. Here `interactive` gives the cursor, the hover and the focus ring, and
  the semantics stay with the caller: `as={'button'}` for a real button row, a router link around it
  for a navigational one, neither for a row whose actions are the interactive part. **Do not add a
  prop that fakes button semantics on a div.**
- **`Item` has no chrome.** Both references give it `tone: flat | boxed`, where `boxed` is
  `bg-card` + a radius + its own padding, which is a card. Composing is one element —
  `<Surface><Item /></Surface>` — against a chrome duplicated in two places that then has to be kept
  in step with the real one. `inset` stayed because row padding is a property of the row.
- **What divides two sections is a group, and the group is a `Stack`.** `Surface.SectionGroup` renders
  a `Stack` with `gap={0}` by default and every prop of it (Marco, 2026-11-25, in place of
  `Surface.Separator`, a part placed between two sections, which he read as a mechanism invented for the
  card): `divided` draws the lines, `direction` sets sections side by side, and a group without
  `divided` looks exactly like the same sections placed straight in the card. A part with a name
  rather than a bare Stack because the Stack's own default gap is `md`, and because the group writes
  `data-divided`, which the padding rule below reads.
  ⚠️ `Surface` has **no** padding of its own. The room lives in the parts (`p-surface`, one variable),
  which is what lets a section go `flush`. A part right under another in the same column does not repeat
  its top padding (a section under the header, a footer of actions under a section), except inside a
  divided group, where the line wants room on both sides: an arbitrary variant on the part,
  `[:not([data-divided])>[data-slot=surface-header]+&]:pt-0`. A part under a `flush` section keeps its
  top padding too (`[data-slot=surface-section]:not([data-flush])+&`): the flush section has no room
  below to stand in for it, and a footer of actions used to touch the last row of the grid above it
  (CD Next, `[M3-24]`, 2026-12-01). A group under the header keeps its full
  room on purpose: collapsing its first child would leave a horizontal group with its first section
  higher than the second.
- **The chrome of a card is the theme's, and the docs default is a hairline.** `border` (a boolean;
  undeclared, `border-surface-border`, `--surface-border-color` falling back to `--border`), `elevation`
  (`default` is `--surface-shadow`, none undeclared, then `none` and `xs` to `lg`) and `radius`
  (`default` is `--surface-radius`, `lg` undeclared). The look used to be GeoStore's, `4xl` corners,
  `shadow-sm` and `p-5`, which Marco found foreign to this package: the corner and the room are now
  those of the table's card and of a dialog.
- **`Surface.Header` is an `Item`.** Not a shortcut — the finding the tier was built on: a card header
  and a list row are the same three slots with the same truncation plumbing, and the only difference is
  the register of the title. It renders an `Item`, forwards every one of its props, and replaces only
  the `data-slot`, because a header is not a thing a consumer wants to catch with `[data-slot='item']`.
- **`LabeledContent` is a pair with the emphasis inverted, and nothing else.** A `Heading` is a loud
  title with a quiet line under it; this is a quiet name with a **loud value** under it, because there
  the value is the point. Same two elements, opposite weights, which is why it is not a `Heading` with
  props.
  ⚠️ It used to take an `icon` and render its own framed box for it — `size-9`, a radius, `bg-muted`,
  a glyph size — which is an `IconBox` written by hand before `IconBox` existed. Both are gone: the
  icon and the row belong to `Item`, whose plumbing grows a `[data-slot='labeled-content']` exactly as
  it grows a `[data-slot='heading']`. `inline` stayed, because putting the label and the value on one
  line is an arrangement of the pair itself and not of a row around it. Inline, the label keeps a third
  of the row (`min-w-1/3`) and the value shrinks to its longest word (`min-w-min`) and wraps, still at the
  end (Matteo, 2026-12-01): the value used to be `shrink-0`, and one wider than the row squeezed the
  label to nothing with the two texts drawn over each other. Not `wrap-anywhere`: it lowers the value's
  minimum to one letter, and a short value beside a long label would then break mid-word.
- **A size shared by the parts of a compound travels as variables.** `Heading` takes one `size` for
  its three texts (Marco, 2026-11-25: they are in proportion, and a size per part let a large title sit
  over a list row's description). The two obvious ways to share it are both wrong, and that is why each
  part used to carry its own: a context is client-only and takes the tier out of a Server Component, and
  a descendant class on the parent (`[&>[data-slot=heading-title]]:text-lg`) has more specificity than
  the child's own utility, so a `className` on the part would lose. The root sets variables instead
  (`heading-size-*` in `theme.css`), each part reads its own through a utility of the same group as the
  one a caller would write (`text-heading-title` is a `text-*` size, `font-heading-title` a weight), and
  `cn` knows those names, so `className={'text-2xl'}` on a part replaces it. Measured in the browser at
  the four sizes, `sm` identical to the sizes the parts had by default.

- **`Markdown` is static and on its own subpath, with `react-markdown` and `remark-gfm` as optional peers**
  (Matteo, 2026-12-17, the first piece of the thread of messages, WeWork task 3dc9f917, from the
  `ThreadMarkdownPreview` of Orbit.Web). Not in the root barrel: the root stays within its budget of
  `clsx`, `tailwind-merge` and `cva`, and `release:verify` fails if it reaches an optional peer. No
  `'use client'`: the synchronous `Markdown` of react-markdown has no hook, so a Server Component renders
  it. No `rehype-raw`: HTML in the text is text, and react-markdown drops an address that would run code
  (`javascript:`), whose link is drawn as its text (`data-dropped`). Every element is one of `COMPONENTS`, a
  constant of the module, each with its slot but the rows and sections of a table, and the plugins are two
  constant arrays, so nothing is new at a render. A link to the web (`http`, `https`) opens in a new tab with
  `noopener noreferrer` (`data-external`); `mailto:` and `tel:` stay, since a new tab for them is a blank one. A task is a native checkbox that cannot change
  (`disabled`, `readOnly`), drawn as ours (`appearance-none`, the look of `CHECKBOX_BOX`, the tick of
  `internal/glyphs`), so its state is still announced; the box sits 2px up (`-top-0.5`), measured centred on
  the line. `mentions` is a remark plugin over mdast (`remarkMentions`), not a walk of the rendered
  children as in Orbit.Web, so a mention is found in a heading, a bold run or a cell, and never in code or
  in the text of a link: a text node is split and the mention becomes a `span` through `data.hName`, the
  word joiner (U+2060, `MENTION_JOINER`) shown as a space. The pattern refuses an `@` after a letter, a digit
  or another `@` (an email address) and ends a name on a letter or a digit (the comma after it is not
  part of it); Orbit.Web's `/@\S+/` took both. Off by default: on, any word after an `@` is coloured.
  `mentionToken(name)` writes the token, for the composer of the thread. The nodes are typed by a local
  shape, so the package names no `@types/mdast`.
  From the pre-release review (2026-12-18): a word of a name may hold any character but a space and an `@`,
  the last one ending on a letter, a digit or a bracket it opened, so `mentionToken('Anna (HR)')` is drawn whole
  and `(cc @Anna⁠(HR))` leaves the last bracket to the sentence; `findMentions` is the one source, and the
  thread counts a person only when their token is one of the mentions drawn (a shorter name inside a longer
  one is no longer counted). Footnotes are flattened by `remarkFootnotesAsText`: left to mdast-util-to-hast
  they shipped an English heading ("Footnotes"), a link back named "Back to reference 1" and ids repeated in
  every message; now a call is its marker `[1]` and a definition a paragraph where it was written, opened by
  it. The headings follow `size` (`SIZE[size].headings`, a set of `COMPONENTS` per size, both built once), so a
  message never holds a `text-xl` heading; `em` has its slot, `markdown-emphasis`.
