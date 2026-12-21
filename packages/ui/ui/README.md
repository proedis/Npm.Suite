<div align="center">

# `@proedis/ui`

**The interface layer a Proedis frontend starts from: layout primitives with responsive props over a
scale the compiler checks, the components that read the token contract, and the machinery behind
both.** 📐

[![npm](https://img.shields.io/npm/v/@proedis/ui.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/ui)
[![license](https://img.shields.io/npm/l/@proedis/ui.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

The layout primitives, the components on top of them, the stylesheet they read, and the machinery
behind all of it, in sections that build on each other:

```ts
import { Stack, Surface } from '@proedis/ui';                 // core, layout, primitives, static display
import { Stack } from '@proedis/ui/layout';                   // …or say which section you are in
import { Divider } from '@proedis/ui/primitives';
import { cn, type Responsive } from '@proedis/ui/core';
import { useIsMobile } from '@proedis/ui/hooks';              // client-only, its own entry point
import { Button } from '@proedis/ui/actions/button';          // one subpath per component above primitives
import { Dialog } from '@proedis/ui/overlays/dialog';
```

| Section | Subpath | What it answers |
| --- | --- | --- |
| **core** | `@proedis/ui/core` | the class machinery, the shared props, the responsive types, the tones. **No JSX** |
| **layout** | `@proedis/ui/layout` | *where things are*: `Box` · `Stack` · `Cluster` · `Grid` · `Center` · `Container` · `Split` · `Spacer` · `Sticky` · `AspectRatio` · `Bleed` · `SafeArea` |
| **primitives** | `@proedis/ui/primitives` | the small pieces with a look: `BusyVeil` · `Divider` · `Label` · `LoadingBar` · `ScrollArea` · `Skeleton` · `Spinner` · `VisuallyHidden` |
| **display** | `@proedis/ui/display/<name>` | what things look like: `Badge` · `BadgeCounter` · `BadgeDot` · `Heading` · `IconBox` · `Item` · `LabeledContent` · `Surface`, `Markdown` on react-markdown, and `Person` and `ImageBox` on Base UI |
| **actions** | `@proedis/ui/actions/<name>` | what a user presses: `Accordion` · `Button` · `IconButton` · `CopyButton` · `Menu` · `SegmentedControl` · `Tabs` · `Toggle` · `Tooltip` |
| **feedback** | `@proedis/ui/feedback/<name>` | what the interface says back: `Alert` · `EmptyState` · notifications |
| **forms** | `@proedis/ui/forms/<name>` | `Form`, `Field` and every control |
| **overlays** | `@proedis/ui/overlays/<name>` | `Dialog` · `Drawer` · `AlertDialog` · `Popover` |
| **data** | `@proedis/ui/data/<name>` | `Detail`, the read-only content of a record, the parts of a `Table`, `Pagination`, `SelectionBar`, `ColumnsMenu`, `SortableList`, `TileGrid`, `Timeline` and `Thread` |
| **kit** | `@proedis/ui/kit` | the building blocks of the packages built on this one, named one by one |
| **hooks** | `@proedis/ui/hooks` | `useBreakpoint`, `useIsMobile`, client-only; the generic ones (`useMediaQuery`, `useDelayedBusy`, `useOverflowItems`…) are in `@proedis/react` |
| **tokens** | `@proedis/ui` (CSS) | the full vocabulary, or the five tokens of the layout through `ui.css` |

Each section imports only from the ones above it in this table, and every container of every
component is a layout primitive: a lint rule checks both. 🧱 The package root re-exports core, layout,
primitives and the static display components, so `@proedis/ui` alone is enough to start and stays
renderable from a React Server Component. Everything with behaviour lives on its own subpath, so each
one brings only its own optional peers.

📚 Every component has a page with live examples, the accessibility, the slots and the generated API
in the documentation site, the UI section of `apps/platform` in this repository: `yarn workspace @proedis/platform dev`.

## 📦 Installation

```bash
yarn add @proedis/ui
```

Then import the stylesheet **into your Tailwind entry CSS**:

```css
@import 'tailwindcss';
@import '@proedis/ui';
```

The package name is enough, no path: `@import '@proedis/ui'` and
`import { Stack } from '@proedis/ui'` are the same specifier resolved under different conditions — a
CSS resolver asks for `style`, a bundler asks for `import`.

That single line does three things: it lets Tailwind see the classes this package writes, it registers
the **full token contract**, and it declares neutral defaults for all of it. Nothing else to configure:
no safelist to copy, no `@source` to add.

The full contract is the default because the components read it: `IconBox` alone needs
`primary`, `secondary`, `success`, `warning`, `destructive` and `info`. A project that wants **only**
the layout tier and its five tokens asks for the narrower sheet by name:

```css
@import '@proedis/ui/ui.css';   /* background, foreground, muted, muted-foreground, border */
```

One or the other, never both: the full sheet imports the narrow one itself. See
[The token contract](#-the-token-contract) for what each declares.

| Peer | Range |
| --- | --- |
| `react` | `>=19.0.0 <20.0.0` |
| `tailwindcss` | `^4.1.5` |
| `@base-ui/react` | `^1.7.0`, **optional**: for `display/person`, `display/image-box` and every subpath of actions, feedback, forms, overlays and data |
| `react-markdown`, `remark-gfm` | `^10.1.0`, `^4.0.1`, **optional**: for `display/markdown` and `data/thread` |

⚠️ The stylesheet uses Tailwind directives. Loaded as a plain `<link>` it does nothing — it has to be
imported where Tailwind compiles.

The stylesheet carries one rule for elements that are not the package's: the hand cursor on everything
that is pressed (`button`, `a[href]`, `summary`, `select`, `label[for]`, and the roles `button`, `link`,
`tab`, `option`, `menuitem*`, `checkbox`, `radio`, `switch`), the disabled ones excluded. Tailwind 4 gave
a button the arrow; this gives the hand back to the buttons of your application too. It weighs nothing
(`@layer base`, inside `:where()`), so any class wins, and one rule of your own undoes it:

```css
@layer base {
  :where(button, [role='button']) { cursor: default; }
}
```

## 🚀 Quick start

```tsx
import { Cluster, Container, Divider, Stack } from '@proedis/ui';

<Container size={'lg'}>
  <Stack gap={'lg'}>
    <Cluster>{filters}</Cluster>

    <Divider />

    <Stack direction={{ base: 'vertical', lg: 'horizontal' }} gap={{ base: 'md', lg: 'xl' }} divided>
      {panels}
    </Stack>
  </Stack>
</Container>
```

Every spacing, direction and column prop takes **one value or one per breakpoint**, mobile first:
`base` carries no prefix and applies until a wider breakpoint overrides it. A spacing is a step of the
scale **by name**, `xs` to `2xl`, and a theme retunes each name with one variable.

## 📖 API

### The spacing scale, by name

```tsx
<Stack gap={'md'} />                     // a step of the scale: the default
<Stack gap={{ base: 'sm', lg: 'lg' }} /> // per breakpoint
<Stack gap={0} />                        // children that touch
<Stack gap={3} />                        // a Tailwind step, for the length no name covers
<Stack gap={'3xl'} />                    // does not compile
<Stack gap={13} />                       // does not compile
```

Six names, each a variable of the theme. The defaults are Tailwind's own steps, so `md` is `gap-4`:

| Name | `xs` | `sm` | `md` | `lg` | `xl` | `2xl` |
| --- | --- | --- | --- | --- | --- | --- |
| Tailwind step | 1 | 2 | 4 | 6 | 8 | 12 |
| Default | 0.25rem | 0.5rem | 1rem | 1.5rem | 2rem | 3rem |

Every spacing prop takes them: the `gap` of `Stack`, `Cluster`, `Grid`, `Split`, `Item` and
`Heading`, the `inset` of `Bleed`, the `offset` of `Sticky`. So do
five families of classes, for what a prop does not cover: `gap-md`, `p-md` and its sides, `m-md` and
`-mx-md`, `top-md` and the other insets, `h-md`. One vocabulary in the props and in the classes.

```css
:root {
  --space-md: 1.25rem;   /* every gap, padding and inset named md, at once */
}
```

The class carries the variable itself, `gap: var(--space-md)`, so an element that redeclares the scale
changes only what is inside it: a denser toolbar or table panel, with no prop changed in it.

A number is a Tailwind step, still accepted, and it is a measure written in the code: it does **not**
move with the theme. Prefer the names, and keep a number for the one place no name fits.

⚠️ The names are not `--spacing-md` in Tailwind's theme, which would have been one line: the width
utilities read `--spacing-*` before `--container-*`, so `max-w-md` would turn from 28rem into 1rem in
your application. They go through the keys each property reads first (`--gap-*`, `--padding-*`,
`--margin-*`, `--inset-*`, `--height-*`), and every utility Tailwind already had keeps its value.

Both kinds of value are a union, never a `number`: the classes these props build are declared once in
the stylesheet, so a value outside the scale would produce a class with **no CSS behind it**, a
component silently losing its gap with no error anywhere.

| Prop | Values |
| --- | --- |
| `gap`, `space`, `inset`, `offset` (`Spacing`) | `xs` · `sm` · `md` · `lg` · `xl` · `2xl`, or a `SpacingValue`: 0 · 0.5 · 1 · 1.5 · 2 · 2.5 · 3 · 3.5 · 4 · 5 · 6 · 7 · 8 · 9 · 10 · 12 · 14 · 16 |
| `columns` (`ColumnsValue`) | 1 → 12 |
| breakpoints | `base` · `sm` · `md` · `lg` · `xl` · `2xl` |

### One height per control size

A control is anything you type into, pick from or press, and every one of them takes the same three
sizes, `sm`, `md` and `lg` (`ControlSize`). **Two controls of the same size have the same height**,
whatever they are: a `TextInput`, a `Select`, a `DatePicker`, a `SegmentedControl`, a `Toggle`, an
`IconButton` and a `Button` at `md`, side by side, line up on both edges.

| Size | Height | Under a finger |
| --- | --- | --- |
| `sm` | 2rem | 2.25rem |
| `md` | 2.25rem | 2.5rem |
| `lg` | 2.5rem | 2.75rem |

Each height is one variable, `--spacing-control-md`, so retuning it moves every control of that size.
Inside the package it is written in one place and the lint of the repository rejects it anywhere
else, which is what keeps a new control from being a step off. A control of your own reads the same
height through the class `h-control-md`, or wears `FieldShell`.

### Two props every primitive takes

```tsx
<Stack hideBelow={'lg'}>…</Stack>       // the desktop half of a layout
<Cluster hideFrom={'md'}>…</Cluster>    // the mobile half
<Grid hideBelow={'md'} hideFrom={'xl'}>…</Grid>   // only in between
```

They come from one shared contract, so they are on **every** component in the package but one:
every primitive of the layout tier (`Box`, `Stack`, `Grid`, `Cluster`, `Center`, `Container`,
`Split`, `Spacer`, `Sticky`, `AspectRatio`, `Bleed`, `SafeArea`) and every component of the other
(`Surface`, `Item`, `Heading`, `Badge`, `IconBox`, `Spinner`, `Divider`, `ScrollArea`, `Label`,
`LabeledContent`). Not `VisuallyHidden`, where they would contradict the component.

`hideBelow` compiles to a single `not-lg:hidden`, which applies `display: none` only inside a negated
media query — so above the breakpoint nothing touches the element and it keeps its own display,
whatever it is. That is why the same two props work identically on a flex stack, a grid and a
`contents` wrapper, and why `<Stack hideBelow={'md'} className={'…'} />` cannot end up with a display
its own classes disagree with.

⚠️ Hiding is CSS. The children stay **mounted**: their effects run, their requests fire, their markup
ships. Use `useIsMobile` and render nothing when a subtree has a cost.

`Box` is the same two props on any element and nothing else. What it is **not** is a style-prop
carrier: no `p`, `m`, `w`, `bg`, because in a Tailwind codebase `className` plus the conflict
resolution in `cn` already is that system, and duplicating it as props buys a narrower API and a much
larger safelist — `p` / `px` / `py` made responsive alone would be 324 entries, against the 341 this
package safelists in total for every responsive prop it has.

Two things earn a place in the shared contract: a prop a consumer could not write as a literal
class, or one that needs something the component knows and the caller does not.

### `as` is typed by the element it renders

```tsx
<Stack as={'a'} href={'/reports'} download gap={4}>…</Stack>   // an anchor's attributes, available
<Stack as={'section'} aria-label={'summary'}>…</Stack>
<Container as={MyComponent} title={'required by MyComponent'} />
```

Every primitive with an `as` is generic in it, so the props it accepts are the props of the element it
is actually rendering. `as={'span'}` refuses `href`; `as={'a'}` requires nothing but allows it; a
component reached through `as` demands its own required props.

The shape before this rejected the first line and accepted `<Stack as={'span'} onScroll={…} />`, which
is the same mistake twice: the type described a `div` while the component rendered whatever it was
told to.

Each component exports two types. `StrictStackProps` is what `Stack` itself understands, which is the one
to extend when wrapping it; `StackProps<E = 'div'>` is the whole surface. **The default type argument
means nothing changes for you**: `StackProps` with no argument is still the div-flavoured props it
always was.

```ts
import type { StrictStackProps, StackProps } from '@proedis/ui';

interface CardProps extends StrictStackProps { title: string; }        // extending the own props
const Wrapper = (props: StackProps) => <Stack {...props} />;         // still valid with no argument
```

`PolymorphicProps<E, Own>` is exported too, for a component of your own that wants the same treatment.

### `Stack`

The workhorse. Children on an axis, with a responsive direction, gap and optional dividers.

| Prop | |
| --- | --- |
| `direction` | `vertical` (default) or `horizontal`. Responsive |
| `columns` | equal columns. Declaring it switches to a grid, and `direction` no longer applies. Responsive |
| `gap` | a step of the scale, `md` by default. Responsive. `0` for children that touch |
| `divided` | a hairline between children, **following the active axis** |
| `align` / `justify` | `items-*` / `justify-*`. Responsive, which is what lets alignment follow a `direction` that changes |
| `wrap` | let a horizontal stack wrap |
| `as` | render as something else than a `div` |

`divided` is the part worth knowing about: it emits `divide-y divide-x-0` for a vertical axis and the
mirror for a horizontal one, **per breakpoint**. A stack whose direction changes at `lg` would
otherwise keep both rules drawn from there on, because the `base` rule is still in effect.

### `Grid` vs `Stack columns`

Both make a grid, and they answer different questions.

`Grid` sizes its columns itself — `repeat(auto-fill, minmax(min(240px, 100%), 1fr))` — so a card
gallery reflows at every width with no breakpoint declared. `Stack columns={{ base: 1, md: 3 }}` is
for when the count per breakpoint *is* the design.

### The rest

| Component | |
| --- | --- |
| `Cluster` | a row that wraps: chips, tags, active filters, toolbar actions |
| `Center` | centres on both axes. `minHeight` gives it room to centre within, `maxWidth` keeps the content a readable column |
| `Container` | the centred, width-capped page wrapper. `size`, and responsive padding |
| `Spacer` | the flexible filler that pushes siblings apart. `aria-hidden`, because it carries nothing |
| `Sticky` | pins to an edge of the nearest scroll container. ⚠️ does nothing when an ancestor clips its overflow |
| `AspectRatio` | holds an image, a map, a video or an embed at a fixed ratio |
| `Divider` | a standalone line, optionally with a centred caption. `lineTone`, `lineWidth` (1, 2, 4px) and `lineStyle` (solid, dashed, dotted, double) shape the line; `spacing`, a responsive step of the scale, is the room across it, `0` by default so a divider in a Stack takes only the gap |
| `ScrollArea` | native overflow with a themed scrollbar. `scrollbar`: `thin` (default), `hover` (transparent until hovered or focused) or `none`; `stableGutter` keeps the room of the bar where the system reserves one (Windows). No dependency, no virtual scrollbar. The same classes, `scrollbar-thin`, `scrollbar-hover`, `scrollbar-none`, `scrollbar-gutter-stable`, work on any element, `html` included |
| `Split` | the two pane frame: one pane of a fixed width, one taking the rest. `collapseBelow` stacks them, `railHide` (responsive) hides the rail and gives the content the whole width, `railWidth` takes one width per breakpoint |
| `Skeleton` | the shape of what is coming: `text` (one line of `size`, xs to 2xl, as tall as a line of that text; `lines` for a paragraph), `block` (sized by `className`), `pill`, `field`, `item` (the row of an `Item`) |
| `LoadingBar` | the bar of a content that is updating. `lineWidth` (1 to 4px) and `lineTone` |
| `Box` | any element with the shared props and nothing else: the bottom of the package |
| `VisuallyHidden` | for a screen reader and not for the eye. `focusable` is the skip-link shape |
| `Bleed` | escapes the parent's horizontal padding, so a band can reach the edge inside a padded page |
| `SafeArea` | pads out of the notch and the home indicator |
| `Surface` | the card: `Surface.Header`, `.Section`, `.Separator`, `.Footer`, plus `loading` |
| `Item` | the row: a leading visual, a block of text, a tail. `Item.Actions` and `Item.Trailing` |
| `Heading` | the three text registers: `Heading.Eyebrow`, `.Title`, `.Description` |
| `Badge` | a compact label: `fill × tone × size`, plus a leading `dot`, or a `color` from the data |
| `IconBox` | the frame around a single icon: `fill × tone × size`, plus `shape` and a `halo`, a `color` from the data, `initials` in place of the icon |
| `Spinner` | a CSS ring, no icon library. `label` makes it announced, its absence makes it decorative |
| `Label` | the name of anything, of a field, an option or a value, and every label of the package: the asterisk of `required`, the word of `optional`, four emphases (`default`, `strong`, `regular` for the text of an option, `quiet` over data). `description` adds a second line and `leading` a glyph before the name. Two elements inside: the root, and the name, a `<label>` when `htmlFor` points it at a control; the description sits beside the name, never inside it, so it cannot join the name of the control |
| `LabeledContent` | a value with a quiet label: `LabeledContent.Label` and `.Value` |

For a rule *between* the children of a stack use `<Stack divided>`, not `Divider`: it draws with
`divide-*`, so no separator element enters the tree and the first and last child never get one.

### `Surface`, the card

```tsx
<Surface>
  <Surface.Header>
    <Item.Icon><IconBox tone={'primary'}><Truck /></IconBox></Item.Icon>
    <Item.Heading size={'lg'}>
      <Heading.Title>Mezzi in servizio</Heading.Title>
      <Heading.Description>Aggiornato 2 minuti fa</Heading.Description>
    </Item.Heading>
    <Item.Actions>{actions}</Item.Actions>
  </Surface.Header>

  <Surface.SectionGroup divided>
    <Surface.Section>{content}</Surface.Section>
    <Surface.Section flush><DataTable /></Surface.Section>
  </Surface.SectionGroup>

  <Surface.Footer justify={'between'}>{pagination}</Surface.Footer>
</Surface>
```

| | |
| --- | --- |
| `Surface` | `border` (a boolean; undeclared, the theme's) · `elevation`: `default` · `none` · `xs` → `lg` · `radius`: `default` · `none` · `sm` → `3xl` · `loading`, `loadingLabel` |
| `.Header` | **an `Item`**, with the card's padding: every `Item` prop works on it |
| `.Section` | the body. `flush` drops the padding so a table can reach the edges |
| `.SectionGroup` | **a `Stack`** with no gap: `divided` draws a line between its sections, `direction` sets them side by side |
| `.Footer` | `justify`, and `muted` for a recessed row, quieter in its surface and its ink |

The look is the theme's, with a hairline by default: `--surface-border-color` (`--border`, `transparent`
for none), `--surface-shadow` (none), `--surface-radius` (`lg`), `--surface-padding` (the `lg` step, the
room of a dialog and of the table's card).

**The Surface has no padding of its own.** The room lives in the parts, which is what lets a section
go `flush` without fighting a padding one level up. A part right under another does not repeat its top
padding (a section under the header, a footer of actions under a section), except in a `divided`
group, where the line wants room on both sides.

`Surface.Header` **is** an `Item`, which is the finding this tier was built on: a card header and a
list row are the same slots with the same truncation plumbing, and the only difference is the
register of the title. So the header takes `direction`, `align`, `gap`, `interactive` and everything
else a row takes.

#### `default` is a value, not the absence of one

```tsx
<Surface />                        // data-elevation="default"  data-radius="default"
<Surface elevation={'none'} />     // data-elevation="none"      identical on screen
```

Both render the same shadow. They are **not** the same set to a stylesheet, and that is the point:

```css
[data-slot='surface'][data-elevation='default'] { box-shadow: var(--our-house-shadow); }
```

That rule owns every card nobody had an opinion about, and leaves alone every card that deliberately
asked for `none`. Reporting the resolved step would have made the two indistinguishable.

There is a second reason, and it is the stronger one: your rule keeps meaning "the ones we did not
decide" even if this package later changes which step the default is. A rule against
`[data-elevation='none']` would silently stop matching.

⚠️ Only a few props have it, and the list is deliberately short. A prop earns a `default` when its
default is a **choice among named options** (not a step of a themeable scale), when you would plausibly
write a rule for the unspecified case, and when that rule should survive this package changing its
mind:

| Has `default` | Does not, and why |
| --- | --- |
| `Surface.elevation` · `Surface.radius` · `Container.size` · `Label.emphasis` · the `radius` of `Button`, `Accordion`, `IconBox`, `LoadingBar` | `IconBox`'s `size` / `fill` / `tone`, `Spinner.size`, every `Heading` size and every `gap` are **steps of a scale** — `--space-*`, `--radius-scale`, `--text-*` are the better lever, and `data-size="md"` says what the thing *is* |
| | `Divider.orientation`, `ScrollArea.orientation`, `Sticky.position`, `Split.side`, `SafeArea.sides`, `Item.direction`, `Grid.fill` are **what you meant**, not a house look: nobody restyles "the dividers we did not give an orientation" |
| | every boolean: `data-inset` is present or absent, and there is no third state to name |

### `Item`, the row

```tsx
<Item interactive inset>
  <Item.Icon><IconBox><Truck /></IconBox></Item.Icon>
  <Item.Heading>
    <Heading.Eyebrow>In servizio</Heading.Eyebrow>
    <Heading.Title>FT-234-KL</Heading.Title>
    <Heading.Description>Ultimo passaggio 12:04</Heading.Description>
  </Item.Heading>
  <Item.Actions>{actions}</Item.Actions>
  <Item.Trailing><ChevronRight /></Item.Trailing>
</Item>
```

Turn the axis and the same component is an empty state:

```tsx
<Item direction={'vertical'} gap={6} className={'text-center'}>
  <Item.Icon><IconBox size={'2xl'} tone={'primary'} halo><Inbox /></IconBox></Item.Icon>
  <Item.Heading size={'xl'} gap={2}>
    <Heading.Title>Nessun risultato</Heading.Title>
    <Heading.Description>Prova a rimuovere un filtro</Heading.Description>
  </Item.Heading>
</Item>
```

| Prop | |
| --- | --- |
| `direction` | `horizontal` (default) or `vertical`. Responsive |
| `align` | cross-axis, defaults to `center`. Responsive |
| `gap` | defaults to `3`. Responsive |
| `inset` | row padding on the item itself, so an interactive hover fills the row edge to edge |
| `interactive` | cursor, hover and focus ring. **Not** the semantics — see below |

Four parts, each with its slot: `Item.Icon` holds the leading visual, whatever it is (`IconBox`,
`Avatar`, `Spinner`); `Item.Heading` **is** a `Heading`, with its props and its parts; `Item.Actions`
the controls; `Item.Trailing` the quiet mark at the end. What the parts carry is the plumbing,
`grow min-w-0` on the heading and `shrink-0` on the visual and the tail, which is what makes a long
title **truncate** instead of pushing the actions out of the row. The classes are the parts' own, so a
`className` on a part still wins; a `LabeledContent` placed straight in the row grows the same way. Both reference implementations carry it three times per file, and it is
the part that is silently wrong when a caller forgets: nothing breaks, the row just overflows at some
content length nobody tested.

⚠️ **`interactive` is the affordance, not the semantics**, and this is the one place where `Item`
deliberately does less than the implementations it comes from. They add `role="button"`, `tabIndex`
and a hand-written Enter/Space handler to a `div`, which re-implements a button badly and breaks the
moment the row contains a control of its own — a `button` inside a `button` is invalid. So:

| A row that… | is written as |
| --- | --- |
| **is** a button, with no controls inside | `<Item as={'button'} type={'button'} interactive>` |
| navigates | your router's link around it, `Item` presentational |
| has its own actions | not clickable; the actions are |

An `onClick` on a `div` is not reachable from a keyboard, and no prop here pretends otherwise.

There is no `tone` either: a boxed row is a card, and there is a component for a card —
`<Surface><Item /></Surface>` is one element instead of a chrome duplicated in two places that then
have to be kept in step. `inset` stayed, because row padding belongs to the row.

### `LabeledContent`, the pair with the emphasis inverted

```tsx
<LabeledContent>
  <LabeledContent.Label>Totale raccolto</LabeledContent.Label>
  <LabeledContent.Value>1.204 kg</LabeledContent.Value>
</LabeledContent>

<LabeledContent inline>                     {/* a settings row: name left, state right */}
  <LabeledContent.Label>Notifiche push</LabeledContent.Label>
  <LabeledContent.Value>Attive</LabeledContent.Value>
</LabeledContent>
```

A `Heading` is a loud title with a quiet line under it. This is the opposite: a quiet name with a
**loud value** under it, because here the value is the point and a label competing with it flattens the
pair. Same two elements, opposite weights — which is why it is not a `Heading` with props.

For the row with an icon, compose: `Item` grows a `LabeledContent` exactly as it grows a `Heading`.

```tsx
<Item align={'start'}>
  <IconBox><Scale /></IconBox>
  <LabeledContent>
    <LabeledContent.Label>Totale raccolto</LabeledContent.Label>
    <LabeledContent.Value>1.204 kg</LabeledContent.Value>
  </LabeledContent>
  <Item.Actions>{actions}</Item.Actions>
</Item>
```

### `Heading`, the three text registers

```tsx
<Heading>                                          {/* a list row: the default register */}
  <Heading.Eyebrow>In servizio</Heading.Eyebrow>
  <Heading.Title>FT-234-KL</Heading.Title>
  <Heading.Description>Ultimo passaggio 12:04</Heading.Description>
</Heading>

<Heading size={'lg'}>                              {/* the header of a card */}
  <Heading.Title>Mezzi in servizio</Heading.Title>
  <Heading.Description>Aggiornato 2 minuti fa</Heading.Description>
</Heading>
```

| | Values |
| --- | --- |
| | Values |
| --- | --- |
| `Heading` | `size`: `sm` · `md` · `lg` · `xl`, the three texts together. `gap`, a spacing step, defaults to `0.5` |
| `.Eyebrow` | Uppercase, tracked, muted |
| `.Title` | Weight rises with size |
| `.Description` | `text-pretty` by default |
| all three | `lines`: `1` · `2` · `3` to clamp |

| `size` | Eyebrow | Title | Description |
| --- | --- | --- | --- |
| `sm` | 11px | 14px, semibold | 12px |
| `md` | 11px | 16px, semibold | 14px |
| `lg` | 12px | 18px, semibold | 14px |
| `xl` | 12px | 20px, bold | 16px |

⚠️ The default size is **`sm`**, and it is measured rather than chosen: both reference
implementations write `text-sm font-semibold` for the title of a list row and something larger for the
title of a card header. A list row is by far the more frequent, so the frequent case writes no props
and a header states `size={'lg'}`.

The eyebrow reads as an eyebrow because of the case and the tracking, not the size — which is why it
shares `--text-2xs` with the smallest description rather than asking for a step of its own. It is
muted, not tinted: one reference colours it `text-primary`, the other mutes it, and a tinted eyebrow is
a product decision that `className={'text-primary'}` covers.

The parts are reached **through the dot** and are not flat exports, so one import gets the whole pair.
Their types are exported flat, because a type cannot be reached through a value namespace:
`StrictHeadingTitleProps` to extend, `HeadingTitleProps` to forward.

Every size is a **named step**, never a length. That is the whole point: the day a typographic scale
lands in this package, every heading in every application follows it without one call site changing —
the same way they already follow `--radius-scale`.

⚠️ `Heading.Title` renders a **`div`**, not an `h3`. The heading level of a title depends on the
document outline around it, which the component cannot see: the same card is an `h2` on its own page
and an `h3` inside a section. Pass `as={'h2'}` where the outline is known, and nothing where the text
is a label rather than a heading — a wrong level is worse for a screen reader than no level at all.

The size is the **pair's**, and the three texts move together in proportion: a size per part let a
large title sit over the description of a list row. It travels as variables (`heading-size-*` on the
root sets `--heading-title-size` & co., each part reads its own through `text-heading-*`), not as a
context, which is client-only, nor as a class on the parent, whose specificity would beat the part's.
So the component stays renderable from a Server Component, and a size in the `className` of one part
still replaces its own: `<Heading.Title className={'text-2xl'}>`. A stylesheet retunes a size for every
heading with `[data-slot='heading'][data-size='lg'] { --heading-title-size: var(--text-xl); }`.

### `Badge`, and one table for every tone

```tsx
<Badge>Bozza</Badge>
<Badge tone={'warning'} dot>In ritardo</Badge>
<Badge tone={'destructive'} fill={'solid'} size={'sm'}>3</Badge>
```

Same three axes as `IconBox` — `fill` (`solid` · `soft` · `subtle`), `tone` (the seven), `size`
(`sm` · `md` · `lg`) — and painted from the **same table**, `TONE_CLASSES` in `@proedis/ui/core`. That
is why a `success` badge and a `success` icon box are the same green at the same strength. The two
implementations this comes from each carried their own colour table and agreed with each other on none
of them.

Next to a title, which is what it was asked for:

```tsx
<Heading>
  <Stack direction={'horizontal'} align={'center'} gap={2}>
    <Heading.Title lines={1}>FT-234-KL</Heading.Title>
    <Badge tone={'warning'}>In ritardo</Badge>
  </Stack>
  <Heading.Description>Ultimo passaggio 12:04</Heading.Description>
</Heading>
```

A `Stack` and **not** a `Cluster`: a cluster wraps, so a long title would push the badge onto a second
line instead of truncating. The title carries `min-w-0` and the badge carries `shrink-0`, so the
pressure lands on the one that can absorb it.

⚠️ **Static by nature.** A badge communicates, it is not clicked, and there is no `removable` with an
`×` inside it: a control inside a label needs the label not to be a control, needs its own name, focus
ring and keyboard path. A removable chip is a **button with a badge in it**. `as={'a'}` is there for a
badge that navigates, and then the semantics are yours — the same rule as `Item`.

Not here either, each for a reason: `loading` (a badge as a live region), `pulse` (a keyframe this
stylesheet does not declare) and `count` / `iconOnly` (a second geometry where one digit is a circle).
`dot` is here because it needs none of the three.

### `BadgeDot`, a state with no words

```tsx
<BadgeDot tone={'success'} pulse label={'Online'} />
<Avatar kind={'person'} name={'Rossi Mario'} initials={'RM'} stateLabel={'online'} indicator={<BadgeDot pulse ring />} />
```

| | |
| --- | --- |
| `tone` | the seven tones, `success` by default; `muted` and `secondary` in their ink |
| `size` | `xs` 6 · `sm` 8 · `md` 10 · `lg` 12 |
| `pulse` | a copy of the dot that grows and fades, for a state that is live; still under reduced motion |
| `ring` | the card's colour around it, for a dot over a photo or a box |
| `placement` | `inline`, or a corner of the positioned parent |
| `label` | its name when nothing beside it says it; without it, the dot is hidden from assistive technology |

On an `Avatar` the dot goes in `indicator`, which places it on the bottom-end corner outside the circle
(the circle clips what it holds). `Avatar` also takes `radius`, a circle by default (`--avatar-radius`).

### `IconBox`, and the tone vocabulary

Three independent axes: **how** it is filled, **which** tone, **how big**.

```tsx
<IconBox><Truck /></IconBox>                                      // soft · muted · 40px
<IconBox fill={'solid'} tone={'destructive'}><Trash /></IconBox>
<IconBox size={'2xl'} tone={'primary'} halo><Inbox /></IconBox>   // an empty state
<IconBox radius={'full'} fill={'subtle'}><Check /></IconBox>
<IconBox initials={'DE'} color={type.color} />                    // a type with no icon
```

| Axis | Values |
| --- | --- |
| `fill` | `solid` (the tone carries the surface) · `soft` (a tenth of it, nothing around) · `subtle` (no surface, same footprint) |
| `tone` | `muted` · `secondary` · `primary` · `success` · `warning` · `destructive` · `info` |
| `size` | `xs` 24 · `sm` 32 · `md` 40 · `lg` 56 · `xl` 72 · `2xl` 88, one scale for the box, the glyph (half of it), the corner and the halo |
| `radius` | `default` (the theme's `--icon-box-radius`, `2xl` undeclared) · `none` · `xs` … `3xl` · `full`. A step is what a `md` box shows, scaled with the size |
| `color` | a colour from the data in place of the tone, see below |
| `initials` | letters in place of the icon, see below |

`Tone` is exported from `@proedis/ui/core` and is **the** tone vocabulary of the package: every
component that offers a tone offers these seven, and each name is the name of the token pair behind it.
`destructive`, not `danger` or `error` — when a prop and its CSS variable share a name, nobody carries
a translation table. Two of the seven are surfaces rather than accents (`muted`, `secondary`), so a
tinted fill treats them as an exception: a tenth of a near-white is invisible.

The icon arrives as a **child**, which is what keeps an icon library out of this package. ⚠️ `IconBox`
is **non-interactive by design**: no hover, no press, no focus. A clickable icon is a button with an
icon in it, and it needs a focus ring and an accessible name that a frame has no business owning.

A thing with no icon gets **letters** instead: `initials={code.slice(0, 2)}`. They are shown as given,
neither cut nor capitalised (the caller knows which two letters say the most), at a share of the side,
`--icon-box-initials-size` (`0.4`, 16px in a `md` box), so they follow every size; the weight is
`--icon-box-initials-weight` (semibold), the ink the tone's or the `color`'s. While there are initials
the children are ignored, the letters sit in the `icon-box-initials` slot, hidden from a screen reader
as an icon is, and the box reports `data-content="initials"` (`"icon"` otherwise). Empty, blank or
`null`, the children show, so `initials={type.icon ? null : type.code.slice(0, 2)}` needs no second branch.

A record with an **image** of its own, the logo of a job, takes `ImageBox` from `@proedis/ui/display/image-box`
instead: the frame of an `IconBox` (its `size` and `radius`) with the image whole inside
(`object-contain`), no tint, no frame, an empty `alt`. Every other prop but `halo` goes to the `IconBox`
drawn when `src` is empty or `null` or the image fails, so the icon or the `initials` are always passed:

```tsx
<ImageBox src={job.logo} size={'xl'} color={type.color}><Truck /></ImageBox>
```

While the image loads the frame is empty for 300ms, then shows the `IconBox` until the image arrives: an
image from the cache never flashes the icon first. The frame reports `data-status` (`none` · `loading` ·
`loaded` · `error`); the fallback keeps the slot `icon-box`, so a rule written for IconBox reaches it. A
component apart, on Base UI's Avatar, because only a script knows an image failed: `IconBox` stays
static and renderable from a Server Component.

#### A colour from the data

A type or a state an application saved often carries a colour of its own, chosen by a user (a hex,
`#3B82F6`), and the seven tones cannot paint it. `color` can, on `IconBox`, `Badge` and `BadgeDot`:

```tsx
<IconBox color={type.color}><Truck /></IconBox>       // soft: a tenth of the colour, a readable ink
<IconBox color={'#FACC15'} fill={'solid'}><Tractor /></IconBox>   // the colour, with a dark ink
<Badge color={state.color}>{state.name}</Badge>
<BadgeDot color={state.color} label={state.name} />
```

`soft` is a tenth of the colour (`--data-color-soft-mix`, `10%`) behind an ink made half of the colour and half of the foreground
(`--data-color-ink-mix`, `50%`), so a pale colour still reads, darker on a light page and lighter on a dark one; `subtle` is that ink alone;
`solid` is the colour itself, with a white or a dark ink, by default whichever contrasts more (WCAG). The
colour travels as a variable written inline (`--data-color`), read by classes like `bg-data-color-soft`,
so a `className` still overrides it. Empty or `null`, the tone paints, so `color={type.color}` needs no
guard. The element reports `data-tone="color"` and the value in `data-color`; the two inks of a solid
fill are `--data-color-ink-light` and `--data-color-ink-dark`, on `:root` with the two mixes and
`--data-color-ink-light-min-contrast`, the contrast below which the light ink gives way to the dark one: those five are
what a product retunes. The rule is the theme's, computed in CSS from a contrast the component writes inline, so it holds
in a Server Component too:

```css
:root {
  --data-color-ink-light-min-contrast: 1.8;   /* white on every 500 shade; undeclared 4.5826, √21, the WCAG rule */
}
``` ⚠️ `solid` needs a hex to pick
its ink: any other CSS colour works on the two quiet fills, and on a solid one gets the foreground.

`halo` draws two rings around the box in its tone, for an empty state: a quarter and a half of the side
wide, as shadows of the box, so they follow its size and its corner and no background covers them.

#### Retuning a variant, without wrapping the component

Every variant is reported as an attribute, so one rule in **your** stylesheet retunes every `IconBox`
in the application:

```css
/* your app's CSS, outside any @layer */
[data-slot='icon-box'][data-size='sm'] {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: var(--radius-2xl);
}
```

It wins with no `!important` and no specificity contest: Tailwind emits its utilities inside
`@layer utilities`, and an unlayered rule beats any layered one. The attributes are `data-fill`,
`data-tone`, `data-size`, `data-radius` and `data-halo`, and they always carry the **resolved** value, defaults
included.

Knobs sit one level above that and cost nothing: `size-*` resolves through `--spacing`, every named
spacing through `--space-*` and every radius through `--radius-scale`, so a project that wants the whole interface denser or rounder turns
one variable instead of enumerating components. Reach for the attribute when *one* component in *one*
variant has to differ, and for a wrapper when your application simply has different defaults — that is
a decision of your app, not a value of the theme.

### `Markdown`, a text people wrote

`@proedis/ui/display/markdown` draws Markdown in the look of the package: a message of a thread, a note,
the description of a record. The extensions of GitHub are on (tables, task lists, strikethrough, bare
links, footnotes kept as text), `size` is `md` for a page and `sm` for a message, its headings with it:

```tsx
import { Markdown, mentionToken } from '@proedis/ui/display/markdown';

<Markdown size={'sm'} mentions>{message.text}</Markdown>

mentionToken('Mario Rossi');   // '@Mario⁠Rossi': the words joined by U+2060, one token
```

`mentions` draws that token as `@Mario Rossi`, bold in the primary colour, anywhere but in code and in the
text of a link; an email address is not a mention, and a word of a name may hold any character but a space
and an `@` (`@Anna⁠(HR)` is one mention, the comma after it is not part of it). The token is the mention as
the backend stores it, so a message written by another client reads the same. A footnote (`[^1]`) is drawn
as its marker, `[1]`, its definition a paragraph where it was written: no heading in English, no link back,
no id repeated across the messages of a thread. HTML in the text is shown as text, never run, an address that would run
code (`javascript:`) is dropped with its text kept, and a link to the web opens in a new tab with
`rel="noopener noreferrer"`. Static, so a Server Component renders it. 📦 It runs on `react-markdown` and
`remark-gfm`, optional peers that only this subpath and `data/thread` import. Every element but the rows and sections of a
table carries a slot (`markdown-paragraph`, `markdown-heading` with `data-level`, `markdown-emphasis`, `markdown-link` with
`data-external`, `markdown-task`, `markdown-table-cell`, `markdown-mention`…), so a product restyles one
kind of element with one rule.

### `Box`, and hiding a group

`Box` renders any element with the shared props applied and no classes of its own, so it is where a
plain element goes when it needs one of them, or where a one-off arrangement lives before it deserves
a name.

To hide a **group** rather than one component, ask for `contents`:

```tsx
<Stack direction={'horizontal'} gap={4}>
  <Box className={'contents'} hideBelow={'lg'}>
    <Toolbar />
    <Filters />
  </Box>
</Stack>
```

With `display: contents` the wrapper stops existing as far as layout goes, so both children stay
direct participants of the stack, gap included, and below `lg` the whole group disappears. ⚠️ That is
right on a `Box` and wrong on a primitive that owns a layout: `contents` on a `Stack` would leave its
own `gap` and alignment inert, which is a defect nothing reports.

`VisuallyHidden` is the opposite of all of it: the content leaves the screen and **stays** in the
accessibility tree. `display: none` would remove it from that too, which is precisely not the intent.

### `Split` carries its rail as a prop

```tsx
<Split rail={<Navigation />} railWidth={'18rem'} collapseBelow={'lg'}>
  <main>…</main>
</Split>
```

The rail is a prop rather than the first child because with `side={'end'}` it has to come **after**
the content in the DOM, so the reading order and the tab order match what the eye sees. Two children
in a fixed order could only ever be reordered visually.

The width travels as a custom property that a declared utility reads, instead of an inline
`grid-template-columns`, and that indirection is what makes `collapseBelow` possible at all: a media
query cannot live in an inline style, so the responsive half has to be a class — and a class cannot
carry an arbitrary length.

### `cn`

```ts
cn('flex gap-4', condition && 'gap-8', className)
```

`clsx` flattening plus `tailwind-merge` conflict resolution, which is what makes `className` an
**override** rather than an addition: `<Stack gap={4} className={'gap-8'} />` renders `gap-8`. Every
primitive here builds classes and never inline styles for exactly that reason — a style would beat
the class and the override would silently stop working.

### The rest of `@proedis/ui/core`

`cn` is the one most call sites touch, and it is not alone. The tier also publishes what the
components build their classes with, for a primitive of your own that wants to behave the same way:

| Export | Is |
| --- | --- |
| `splitBaseProps(props)` | pulls `hideBelow` / `hideFrom` out of a props object and hands back `{ baseClasses, rest }` |
| `responsiveClasses(value, build)` | turns a `Responsive<T>` into the per-breakpoint classes, in cascade order |
| `gapClasses`, `alignClasses`, `justifyClasses`, `directionClasses`, `columnsClasses`, `divideClasses` | the same, specialised per prop |
| `Spacing`, `SpacingToken`, `SPACING_TOKENS`, `spacingLength(value)` | the spacing scale as types and data, and the length of a step for a style no class can carry (`var(--space-md)`) |
| `ControlSize` | `sm` · `md` · `lg`, the sizes of every control, for a wrapper of your own |
| `breakpointPrefix(bp)`, `responsiveEntries(value)`, `toResponsiveMap(value)` | the pieces `responsiveClasses` is made of |
| `BREAKPOINTS`, `BREAKPOINT_WIDTHS`, `mediaQuery(bp)` | the scale as data, and the media query behind a named breakpoint |
| `TONE_CLASSES`, `TONE_COMPOUNDS`, `TONES` | the one tone table, ready to hand to a `cva` call of your own |
| `LinkTarget`, `linkProps(target, navigate?)`, `resolveLink` | a place to go, an address or `{ href, go() }`, and the two anchor attributes that follow it on a plain click only |

⚠️ A class these builders produce needs a **safelist entry** in the stylesheet to have any CSS
behind it, exactly as it does inside this package. They cover the scale declared in `ui.css` and
nothing beyond it, which is also why the value types are unions rather than `number`.

### Hooks — `@proedis/ui/hooks`

```tsx
import { useBreakpoint, useIsMobile } from '@proedis/ui/hooks';

const isDesktop = useBreakpoint('lg');            // at or above lg
const isMobile = useIsMobile();                   // below md
```

Two hooks, the ones that speak the vocabulary of the Tailwind breakpoints. They are built on
`useMediaQuery` from `@proedis/react`, which answers any other query (`print`, `(hover: hover)`, a
width outside the theme's scale), next to `usePrefersReducedMotion`, `useDelayedBusy` and
`useOverflowItems`: hooks that know nothing of this package live there.

The breakpoint pair reads the widths from the `--breakpoint-*` theme variables first, so a project
that moved the scale is followed instead of drifting from it. The stylesheet keeps all five in the
output: Tailwind writes a breakpoint straight into each media query and would otherwise emit none of
them. On the server and while hydrating, `useBreakpoint` answers `false` and `useIsMobile` `true`, so
the first render is the mobile one and the wide layout settles after hydration; an application
rendered on the client only gets the real answer from its first render.

They live behind their own entry point on purpose — everything exported from the package root is
renderable from a React Server Component, and a barrel re-exporting a hook would take that away.
Reach for them only where CSS cannot do the job: a bottom sheet instead of a dialog, not a padding.

### The components with behaviour

Everything above the primitives that has keyboard, focus, state or a portal: the actions, the
feedback, the forms, the overlays, the data, and `Person`. Their **logic and structure** are shared;
their **look** is a neutral default every application retunes from its own stylesheet, through the
`data-slot` on every part and the `data-*` that reports every resolved variant (see
[Customizing a component](#️-customizing-a-component)). The slot names are public API.

They run on [Base UI](https://base-ui.com), an **optional** peer: a project that never imports from
these subpaths installs nothing new. One subpath per component, under its section, so each brings only
its own peers; none of them is re-exported by the root barrel. Every module is client-only
(`'use client'`). Each subpath also exports the types of its props, labels and values: every component and
every part in two, `Strict<Name>Props` with only what it declares itself and `<Name>Props` with what it forwards
as well, so a wrapper of yours extends the first without inheriting every native prop.

| Subpath | Exports |
| --- | --- |
| `display/person` | `Avatar` (with `radius` and an `indicator` on its corner), `AvatarGroup`, `Person` |
| `display/image-box` | `ImageBox`: the image of a record in the frame of an `IconBox`, and the `IconBox` when it is missing or broken |
| `actions/accordion` | `Accordion` (`.Item`): sections that open and close from their header, in four variants |
| `actions/button` | `Button`, `IconButton`: `solid`, `soft`, `subtle` and `ghost`, the subtle one faded until it is reached (`--button-ghost-opacity`) |
| `actions/menu` | `Menu` (`.Item`, `.Group`, `.Separator`, `.RadioGroup`, `.RadioItem`, `.CheckboxItem`, `.Submenu`) |
| `actions/segmented-control` | `SegmentedControl` (`.Item`) |
| `actions/tabs` | `Tabs` (`.Panel`), with "More" for the tabs that do not fit |
| `actions/toggle` | `Toggle`, `ToggleGroup` |
| `actions/tooltip` | `Tooltip`, `TooltipProvider` |
| `actions/copy-button` | `CopyButton`, a copy to the clipboard with a tick for a moment |
| `feedback/alert` | `Alert` |
| `feedback/empty-state` | `EmptyState` (`.Icon`, `.Title`, `.Description`, `.Actions`): a size and a tone, the parts composed |
| `feedback/notifications` | `createNotifications`, the store of the confirmations and the jobs; `NotificationsProvider`, the confirmations and the announcements |
| `feedback/jobs` | `JobsPanel`, the jobs that run in the background, and `JobsButton`, their history, on the store of the notifications |
| `feedback/progress-bar` | `ProgressBar`, how far a piece of work has gone, and `Meter`, a quantity in a range: one bar |
| `forms/form` | `Form` (`.Header`, `.ErrorSummary`, `.Section`, `.Footer`, `.Submit`, `.Cancel`), `FormSubmit`, `FormCancel` |
| `forms/field` | `Field`, `FIELD_SPAN`, `useFieldControl`, the types `FieldStatus` and `FieldControlState` |
| `forms/field-shell` | `FieldShell`, the frame of every bordered control, the package's and yours |
| `forms/text-input` | `TextInput` (`.Action`, `.Copy`) |
| `forms/input-group` | `InputGroup` (`.Input`, `.Separator`), one value in parts inside one frame, an object with one text per part; the type `InputGroupValue` |
| `forms/otp-input` | `OtpInput`, a one-time code in boxes of a `length` the caller fixes, digits or alphanumeric, in `groups`, with `onComplete` and `autoSubmit` |
| `forms/password-input` | `PasswordInput`, with its `rules` and `strength`; `passwordRules`, `checkPassword` |
| `forms/search-input` | `SearchInput` |
| `forms/number-input` | `NumberInput` |
| `forms/textarea` | `Textarea` |
| `forms/select` | `Select`, with a search past `searchThreshold` options; generic in its option, whose record `renderOption` and `renderValue` draw (an icon, a colour, a second line) while `label` still searches and names it |
| `forms/slider` | `Slider`, one number on a scale, as a line with a thumb or a bar the height of a field |
| `forms/range-slider` | `RangeSlider`, the two ends of a range, in the same two looks |
| `forms/multi-select` | `MultiSelect`, and the `SelectOption` type its options take; generic in its option like `Select`, with `renderOption` (the chips keep the label) |
| `forms/combobox` | `Combobox`, one record or several (`multiple`) among results from the server; generic in its item, whose record `renderOption` draws in place of the label and the line of `code` and `description` |
| `forms/autocomplete` | `Autocomplete`, a text with suggestions, the value whatever is typed: a list of the caller's narrowed as you type, or the results of a search; the types `AutocompleteFilter` and `AutocompleteLabels` |
| `forms/color-picker` | `ColorPicker`, one colour among the product's, from a grid of swatches; the `ColorOption` type |
| `forms/icon-picker` | `IconPicker`, one icon by name, drawn by the application's `renderIcon`; the `IconOption` type |
| `forms/checkbox` | `Checkbox`, `CheckboxGroup` (with a computed parent box) |
| `forms/checkbox-grid` | `CheckboxGrid`: boxes in sections that open and close, a row of parent boxes in each open group, a box per item on request |
| `forms/radio` | `RadioGroup`, `Radio` (classic or `variant="card"`) |
| `forms/switch` | `Switch` |
| `forms/tags-input` | `TagsInput`, a list of short texts written one by one, each a tag with its x: Enter, a comma or a paste adds, duplicates refused, `max`; the type `TagsInputLabels` |
| `forms/file-upload` | `FileUpload`, `AttachmentList`, `validateFiles`, `acceptsFile` |
| `overlays/dialog` | `Dialog` (`.Submit`, `.Cancel`, `.Section`), `size` `sm` · `md` · `lg` · `xl` · `full` |
| `overlays/drawer` | `Drawer` (`.Submit`, `.Cancel`, `.Section`), the same five sizes |
| `overlays/alert-dialog` | `AlertDialog`, in three grades |
| `overlays/popover` | `Popover` (`.Submit`) |
| `data/detail` | `Detail` (`.Section`, `.Grid`, `.Item`), `DETAIL_SPAN`: the read-only content of a record |
| `data/columns-menu` | `ColumnsMenu`, controlled: a button that opens a panel of every column with its box, a handle that moves it with `onMove` (dragged, or Alt and an arrow) and a pin with `onPin`, the count of the columns changed, `Reset` with `onReset`; a column may be kept (`hideable: false`), or be out of reach for a table too narrow for it (`available: false`, with `labels.unavailable`); `changedColumns` counts the columns off their default. Needs `@base-ui/react` |
| `data/selection-bar` | `SelectionBar`, controlled, floating at the bottom of the view after the table: how many rows are chosen, the x that empties the choice, the button of every row (`total` with `onSelectAll`), the actions on them (two as buttons, the others in a menu). Needs `@base-ui/react` |
| `data/sortable-list` | `SortableList` (`.Item`, `.Handle`), a list the user puts in order, dragged by the row or a handle and moved from the keyboard, told once per move with `{ key, from, to }`; `moveItem`; the types `SortableListLabels` and `SortableListMove` |
| `data/thread` | `Thread`, the messages of a record with the composer that adds one: days, groups by author (30 minutes, no files before), text in `Markdown` with the mentions, replies one level deep, reply, edit in place and delete on the corner of a message, a composer in Markdown with `@` mentions, the same `@` in a message being changed, files by clip or drop within the limits of `FileUpload` and announced with its labels, sends and changes through a promise with the ids of the people mentioned and brings the message sent into view; the composer under the messages or over them, the newest first; it sorts by `createdAt` and formats dates through its labels; also needs `react-markdown` and `remark-gfm`; `disabled` takes the composer and every command away; the types `ThreadMessage`, `ThreadPerson`, `ThreadLabels`, `ThreadSendRequest`, `ThreadEditRequest` and `ThreadComposerPosition` |
| `data/tile-grid` | `TileGrid` (`.Tile`), tiles laid out with no holes, each of a size from a catalogue the caller gives (1 to 6 columns or the row, by 1 to 4 rows), which the user moves, resizes (a menu, or pulling a corner) and removes while `editing`; told with `{ key, from, to }`, `{ key, size }` and the key removed; `moveItem`; the types `TileGridLabels`, `TileGridSizes`, `TileGridSize`, `TileGridMove`, `TileGridResize`, `TileGridColumns`, `TileGridSpan` and `TileGridRows` |
| `data/timeline` | `Timeline` (`.Event`, `.Title`, `.Meta`, `.Time`, `.Description`), events in time on a line, down the side or across the top: a mark drawn from an icon, a tone or a colour of the data (or one of the caller's), the event that holds now, the commands the caller allows, three events of skeleton while loading and a node when empty, a long one folded to its first and last event with `collapsible`, a button that shows the rest and folds it again (`expandLabel`, `collapseLabel`, `expanded`); it sorts and formats nothing; the type `TimelineOrientation` |
| `data/pagination` | `Pagination`, controlled: the size of a page (a menu, with `pageSizes` and `onPageSizeChange`), the position in the words of `labels.range`, four arrows; `total`, or `hasNextPage` for a list read by a cursor. Needs `@base-ui/react`, for the menu and the tooltips |
| `data/table` | `Table` (`.Head`, `.Body`, `.Footer`, `.Row`, `.RowTrigger`, `.RowDetail`, `.ActionIconButton`, `.Column`, `.Cell`, `.Empty`, `.SkeletonRows`, `.Spacer`): the parts a table is drawn with, no data and no engine. The headers of `Table.Head` declare the columns once, every cell belongs to the column at its position (`colSpan` counted, `column` to name it) and takes its alignment and overflow. A column is `width` (pixels or a length), sized by its content within `minWidth` and `maxWidth`, or `grow`, a share of the room left; `--table-column-<name>-width` replaces its width from a stylesheet. `density`, `dividers` (the lines inside) and `frame` (the lines around: `horizontal` for a table edge to edge in a flush `Surface.Section`), and every measure and colour a `--table-*` variable of the theme. `tableProps` for the `<table>` itself. A row has a `tone` (not `primary`, the colour of the selection), can be `selected`, `highlighted` or `disabled`, and the table `striped`; a cell has the `tone` of its ink, and is its value or an `Item` drawn from `leading`, `eyebrow`, `title`, `description` and `trailing`; `Table.Footer` holds the totals. A column sorts with `sort` and `onSort` together, the header a button as large as its cell. `Table.SkeletonRows` and `Table.Empty` count the columns themselves, `busy` on the body reports a wait. `maxHeight`, `height="fill"` and `stickyHeader` let the rows scroll under their headers, `pinned` keeps any column at either side, several per side, where the table measures it, and lets them scroll when they would take more than `--table-pin-limit` of the width (two thirds). `hideBelow` and `hideFrom` on a column take away its header, its cells and its track, with a template per breakpoint and spans that follow. `kind="selection"` and `kind="actions"` are columns sized by what they hold, `Table.ActionIconButton` an `IconButton` with the `ghost` fill for the actions of a row, `Table.RowTrigger` the control that opens a row, pressed by a press anywhere on it; with `to` (a `LinkTarget`) it is a link, and a press on the row with Ctrl, Cmd, Shift or the middle button opens it in a new tab or window. `Table.RowDetail` is the detail a row opens, across every column and in view while the columns scroll, `depth` and `expanded` on a row draw rows under a row. A column with `resizable`, `onResize` and `resizeLabel` has a handle on the edge of its header, dragged or moved with the arrows. `Table.Spacer` keeps the room of the rows a virtualized body does not draw, one cell across every column at a height in pixels. The parts are exported by their own names too (`TableRow`, `TableCell`…), for a Server Component, which cannot reach a part through the dot of a client module. Needs `@base-ui/react`, for the tooltip of `Table.ActionIconButton` |

The date and time controls are in [`@proedis/dates`](../dates), the table, the filters bar and the modal
selector in [`@proedis/data-views`](../data-views): packages of their own since 3.0, built on this one.

```tsx
<TooltipProvider>                                   {/* once, above everything */}
  <Form id={'signal'} onSubmit={handleSubmit}>
    <Form.ErrorSummary title={(count) => t('FORM.ERRORS', { count })} />
    <Form.Section title={'Address'} description={'Where the collection takes place'}>
      <Field span={4} breakBefore required label={'Street'} error={errors.street}
        errorSummary={'Street: write it in full'}>
        <TextInput width={'long'} />
      </Field>
    </Form.Section>
  </Form>

  <Button form={'signal'} type={'submit'}>Save</Button>
  <IconButton label={'Delete'} icon={<Trash />} />
  <Button to={{ href: '/signals', go: () => navigate('/signals') }} fill={'subtle'}>All signals</Button>
</TooltipProvider>
```

What is worth knowing before using them:

- **No text inside.** Every visible string and every accessible name comes in as a prop: `label`,
  `loadingLabel` (required with `loading`), `labels` on `PasswordInput` and `SearchInput`, the `title`
  function of `Form.ErrorSummary`.
- **An icon-only button always has a tooltip.** `IconButton` takes one required `label`, which is both
  its accessible name and its tooltip, so the two cannot disagree.
- **A button takes its corner from the theme.** `radius` sets one (`none`, `sm` … `3xl`, `full`); left at
  `default` the button reads `--button-radius`, which falls back to `--control-radius`, the corner every
  field, select and toggle shares. Four numbers give the solid fill some depth, all zero by default, so
  an untouched theme keeps the flat button:

  ```css
  :root {
    --button-radius: var(--radius-2xl);
    --button-gradient: 0.12;      /* 0 to 1: a light top and a darker bottom */
    --button-border-shade: 22%;   /* a border of the tone mixed with this much black */
    --button-highlight: 0.3;      /* 0 to 1: a light line inside the top edge */
    --button-glow: 0.5;           /* 0 to 1: a shadow in the colour of the tone */
  }
  ```

  Every part is derived from the tone, so one theme serves a `primary`, a `success` and a
  `destructive` button alike, and the focus ring still draws over the glow.
- **A button that leads somewhere is a link.** `to` takes a `LinkTarget` from `@proedis/ui/core`, an
  address most of the time (`to={'/rounds/14'}`) or `{ href, go() }` for a link that goes somewhere its
  own way: the button renders an `<a href>`, the middle click and a new tab still work. An address is an
  ordinary anchor until `LinkProvider` (`@proedis/ui/actions/link`) hands the router's `navigate` to the
  application once; then a plain click navigates in the page. The same holds for a menu item, the name
  of a `Person`, a cell of a table, the action of a notification.
- **The form does not validate.** Errors come from the caller as the `error` of each `Field`; after a
  submit the focus goes to the summary with two or more of them, to the field with one. `noValidate` is
  always on. Its state comes from the caller too: `submitting` spins `Form.Submit` and disables
  `Form.Cancel`, `dirty` marks it changed, and a `Dialog`, `Drawer` or `Popover` around the form reads
  both on its own, waiting while it is sent and asking before closing it changed. `Form.Submit` takes a
  required `loadingLabel`, since it may spin at any time. `Form.Cancel` leaves through the overlay's gate
  in an overlay and is a reset in a page. With react-hook-form and Zod, `@proedis/form` binds all of it.
- **Every control declares how it binds to a form** (`TextInput.binding`, a `ControlBinding` from
  `core`): the kind of its value and how a form's value becomes its props. A form library reads it from
  the component and imports no control; `bindable(Component, binding)` declares it on a control of your
  own.
- **A field is props, and the control is its one child.** Three rows: the `label` (with an `icon`
  before it and the asterisk of `required` or the word of `optional` after it) with its `description`
  under it; the control; one line under the control, the `hint` or, in its place, the message of a
  status, with the `counter` at its end. The hint and every message share one size and one line height,
  so a hint that turns into an error moves nothing.

  ```tsx
  <Field label={'Plate'} description={'As on the registration'} hint={'Letters and digits'} required
    error={errors.plate} errorSummary={'Plate: it is not in the registry'}>
    <TextInput width={'code'} />
  </Field>
  ```

  Besides `error`, `status` takes `warning` or `success` with its `message`: the border of the control
  and the line take the ink of the tone, and the value stays valid. Inside a `Form.Section` fields share
  three tracks per row (labels, controls, lines), so the controls stay aligned when a description wraps.
  A custom control reads `required`, `invalid`, `disabled` and `status` with `useFieldControl()`. Out of
  a section, `orientation={{ base: 'vertical', md: 'horizontal' }}` puts the label beside the control.
  The package writes no text: `optional={t('…')}` is the word in the language of the page.
- **A control of your own wears `FieldShell`**, the frame every bordered control of the package is:
  TextInput, NumberInput, Select, MultiSelect and Combobox here, the controls of `@proedis/dates` and the
  field of the selector of `@proedis/data-views`, each render it around their own content. The border, the surface, the three heights, the states and the
  focus, with `leading` and `trailing`. The children sit in the row as they are: the control fills it
  with `flex-1` and marks its focusable element `data-field-control`, so the frame lights when that
  element has the focus, a press on the frame gives it the focus, and the error summary of a `Form`
  focuses it. Given a `data-slot` of its own, the frame names its slots after it.

  ```tsx
  <Field label={'Opening hours'}>
    <FieldShell data-slot={'time-slots'} leading={<Clock />}>
      <TimeSlots data-field-control className={'flex-1'} … />
    </FieldShell>
  </Field>
  ```
- **Mount `TooltipProvider` once**: it groups the tooltips, so a row of icon buttons is one gesture.
- **The layout props take a value per breakpoint**, as in the layout primitives: `Field` `span` and
  `breakBefore`, the `orientation` of `CheckboxGroup` and `RadioGroup`, `Button` `block`. A single
  `span` lets the section decide below 32rem of its own width (the short fields half a row, the others
  a whole one); a map is the caller's decision at every width of the window, and the section no longer
  steps in. `hideBelow` / `hideFrom` work on the controls, `Button`, `Alert`, `EmptyState`, `Tabs`,
  `SegmentedControl`, `Toggle`, `Switch`, `Avatar`, `AvatarGroup` and `Person`.

  ```tsx
  <Field span={{ base: 6, md: 3, xl: 2 }}>…</Field>
  <RadioGroup variant={'card'} orientation={{ base: 'vertical', md: 'horizontal' }}>…</RadioGroup>
  <Button type={'submit'} block={{ base: true, sm: false }}>Save</Button>
  ```

- **Under a finger the controls grow one step.** With `(pointer: coarse)` the three heights become
  36, 40 and 44px, for every control and button at once: the size of a control is a matter of the
  pointer, not of the width, so `size` takes one value. An application that redeclares
  `--spacing-control-*` keeps its values on every device, and redeclares them inside its own
  `@media (pointer: coarse)` for touch.
- **Values are plain data.** A date is `"2026-11-16"`, never a `Date`; a number is `number | null`,
  where empty is not zero; a Select holds a key and a Combobox a key plus the record it shows.
- **The lists keep the user's data.** A letter on a closed Select opens it and never changes the
  value; leaving a Combobox without choosing gives the value back, and Esc never empties it.
- **What is typed is checked as typed.** NumberInput refuses what would not make a number in the
  language (in Italian a typed `1.5` is not 15) and takes a paste whole or not at all.
- **Nothing is uploaded.** FileUpload checks the files and gives back the reasons as codes; the
  caller sends the ready ones when the form is confirmed.
- **Disabled stays reachable.** A disabled Toggle, segment, tab or menu item keeps its place in the
  arrow cycle and shows its reason in a tooltip; the change is cancelled instead.
- **Popover, Dialog and Drawer render no `<form>`.** A `Form` inside takes their id, and their
  `.Submit` in the footer points at it: Enter in a field submits, two forms never nest.
- **One gate to close a dialog.** The x, Cancel and Esc pass through it: nothing closes while saving,
  `dirty` opens the discard prompt first, a click outside closes only a detail and otherwise jolts the
  panel. A dialog opened from inside another, rendered inside it, sits 120px from the top over a
  lighter veil. The focus goes back to the control that opened it.
- **A menu item acts after the menu has closed**, with the focus back on its trigger, so a dialog it
  opens returns the focus there.
- **The notifications are an object you create once**: `createNotifications()` gives the `notify`
  (the confirmation) and `jobs` (the long work and the errors with no place) your modules call;
  `NotificationsProvider` draws them and `JobsButton` keeps the history.
- **A detail lines up with its form.** `Detail.Grid` has the six columns of `Form.Section`, and a
  `Detail.Item` takes the columns of the field of its `type` (`DETAIL_SPAN`, built on `FIELD_SPAN`):
  in edit the fields take the place of the values in the same columns. The rows grow, since a
  control is taller than a line of text. `span` and `breakBefore` follow
  the contract of the `Field` ones, a value per breakpoint included, so an override holds in both
  modes; a map without `base` starts from the type's columns. A value that is not there reads
  `-` (or `labels.emptyMark`) with `labels.empty` as its name; the cells of the Table and the
  selector of `@proedis/data-views` do the same with `labels.noValue` and `labels.noValueMark`; `copyable` adds a button that copies the text of the value and
  announces it. A section that arrives from a call of its own takes `loading`, or `error` and
  `onRetry`, and the rest of the detail stays.
- **A section that closes is a heading with a button.** `Accordion` takes its `Accordion.Item`s, closed
  by default and remembered nowhere; several open together unless `multiple={false}`. `status` is a mark
  after the title, `meta` the summary on the right, with the unit, and `actions` sit outside the button.
  Four variants: `default` (rules between the items, nothing around, so it goes inside a card without a
  line doubling the card's), `contained` (the same in a box), `filled` (the open item on a quiet
  surface), `separated` (each item a box, the open one with a border); their look is the theme's
  (`--accordion-radius`, `--accordion-gap` and four surfaces). The body opens on its height, at once
  with reduced motion. `keepMounted` keeps a body of fields mounted while closed; `inset` runs the
  headers edge to edge of a card. A single section is an Accordion with one item.
- **A colour or an icon is one choice from a grid.** `ColorPicker` and `IconPicker` are one field, a
  button in the frame of a Select that opens a grid of swatches, `columns` a row, under a search by name,
  with the name of the swatch under the pointer at its foot. The value is the `value` of an option, a
  string saved as it is, or `null`. The package ships no palette and no icon library: a colour option
  says how it is painted (`color`, else the value itself, right for a hex), and the icons are names
  drawn by `renderIcon`, only the `maxResults` in view (64), the search reaching the rest.
  `allowCustom` lets a colour be typed as a hex in the search, saved `#RRGGBB` uppercase, with
  `labels.custom` to name it required beside it.
- **A grid of boxes is one field.** `CheckboxGrid` holds item id → checked column ids, takes the rules
  between the columns as `resolve`, and the search as `visibleItems`, since only the caller knows the
  text of its labels. The groups are an `Accordion` (`inset`), each summary (`labels.groupMeta`) counting
  the items ticked by hand; open, its first row carries a parent box per column, computed on the
  editable items only; `itemBoxes` adds a box at the head of every item, the same over its editable
  columns, with `labels.itemBox` and `labels.itemBoxToggled` required beside it. Tab goes from header to
  header and enters each open grid once, the arrows move inside. `locked` columns are decided by the system, `savedValue` marks the boxes and groups that
  changed, every change is announced, `readOnly` is for consultation.
- **A bar that says how far, or how much.** `ProgressBar` (Base UI's `Progress`) and `Meter` (its `Meter`)
  are one implementation: `size` `xs` to `xl`, `radius` (`--progress-radius`, round), `track` (the ground,
  `--progress-track` or the soft of the tone), the seven tones, `valuePosition` (`top`, `end`, `inside` from
  `lg`, `floating`, `none`), `showBounds`. Numbers go through `Intl.NumberFormat` (a percentage of the
  range by default, `format` for a unit or a currency) and `valueText` adds words around them; a change of
  value slides, `null` runs a segment across a ProgressBar, heard through `indeterminateLabel`. A bar is
  named by `label` or `aria-label`, by the type.

## 🎛️ Customizing a component

Five levers, and they are listed in order of **reach**: the first changes one call site, the last
changes the whole interface. Picking the right one is most of the work — reaching for a wide lever to
solve a narrow problem is how a design system stops meaning anything.

### 1. `className`, for this one element

```tsx
<Stack gap={4} className={'gap-8 rounded-lg border'} />   // renders gap-8, not gap-4
```

`className` is an **override**, not an addition: every primitive composes its classes through `cn`
(`clsx` + `tailwind-merge`) and puts yours last, so the last conflicting utility wins. This is also
why nothing here uses an inline style for something a class can express — a style would beat the class
and silently take this lever away.

### 2. `as`, to change the element

```tsx
<Stack as={'section'} aria-labelledby={'title'} />
<Container as={'main'} />
<IconBox as={'a'} href={'/reports'}><ArrowRight /></IconBox>
```

The props you may pass are the props of the element you asked for, checked by the compiler. See
[`as` is typed by the element it renders](#as-is-typed-by-the-element-it-renders).

### 3. A `data-*` rule, for every instance of one variant

Every component reports its variants as attributes, so one rule in **your** stylesheet retunes all of
them without touching a call site and without wrapping anything:

```css
/* your app's CSS, outside any @layer */
[data-slot='icon-box'][data-size='sm'] {
  width: 2.25rem;
  height: 2.25rem;
}

[data-slot='container'][data-size='xl'] { max-width: 104rem; }

[data-slot='label'][data-emphasis='quiet'] { letter-spacing: 0.02em; }
```

It wins with no `!important` and no specificity contest: Tailwind emits its utilities inside
`@layer utilities`, and an **unlayered** rule beats any layered one. Every part of a compound
component carries its own slot too (`surface-header`, `label-description`, `icon-box-halo`), so the
inside of a component is reachable as well as its root.

What is reported, and what is not:

| Kind of prop | Reported as | Example |
| --- | --- | --- |
| a closed set of values | always, with the resolved default | `data-size='md'`, `data-orientation='vertical'` |
| a boolean | only when true, HTML-style | `data-divided`, `data-inline` |
| a **responsive** value | not reported | `gap={{ base: 2, lg: 6 }}` is `gap-2 lg:gap-6` — target the classes, or write your own media query |
| a free measure | not reported | `railWidth`, `maxHeight`, `ratio` are inline lengths; pass a different value |

### 4. Your own component, when your app simply has other defaults

```tsx
export const AppIcon = (props: IconBoxProps) => <IconBox size={'sm'} tone={'primary'} {...props} />;
```

Five lines, and the right answer more often than it looks: "our application always uses this
combination" is a decision **of your application**, not a value of the theme. Every own-props type is
exported for exactly this: `StrictIconBoxProps` to extend, `IconBoxProps` to forward.

⚠️ The `cva` functions themselves (`iconBoxVariants`, `badgeVariants`, …) are **not** exported, and
that is on purpose: they are the implementation of a variant matrix, not a contract. Compose the
component, or reach for the `data-*` rule above when what you want is the classes.

### 5. The token contract, for the whole interface

```css
:root {
  --primary: oklch(0.55 0.2 264);
  --radius-scale: 1.4;     /* every corner in the interface, one declaration */
  --spacing: 0.2rem;       /* every gap, padding and box side, one declaration */
}
```

The widest lever and the cheapest: `size-8` resolves through `--spacing`, every radius through
`--radius-scale`, every colour through its token. A project that wants a denser or rounder interface
turns one variable rather than enumerating components. See
[The token contract](#-the-token-contract).

⚠️ Deliberately **not** a lever: per-component variables like `--icon-box-sm-size`. They read as more
control and give less — five sizes times three properties is fifteen names for one component, hundreds
across the package, and each one cuts that component out of the scales it obeys today. A private pixel
follows nothing. Where a value genuinely has no scale behind it the package does expose a variable —
`--split-rail`, the width of a navigation rail — and that is the whole criterion: **a scale if one
exists, a variable only if none does.**

## 🎨 The token contract

The stylesheet declares the semantic tokens the three chrome components read, and neutral defaults
for them. Overriding is one declaration **after** the import:

```css
@import 'tailwindcss';
@import '@proedis/ui';

:root {
  --background: oklch(0.99 0.005 264);
  --border: oklch(0.9 0.02 264);
  --radius-scale: 1.6;         /* moves the whole radius scale, every step at once */
}

.dark {
  --border: oklch(1 0 0 / 12%);
}
```

### Where a value goes

Every variable of the package, colour, scale, size or default alike, goes in **plain CSS, in
`:root { }` after the import** (`.dark { }` for the dark value, any other selector for a region). The
one exception is a breakpoint, which goes in `@theme { }`. Measured, each placement compiled with
Tailwind and read back in a browser:

| Where | What happens to the variables of this package |
| --- | --- |
| `:root { }` after the import | every one changes, on every device |
| `.dark { }`, `.toolbar { }` | in dark mode only, inside that element only |
| `@theme { }` | ⚠️ half are ignored with no error: the colours, `--space-*`, `--radius-scale`, `--z-*`. A control height works on a desktop and is lost under a finger |
| `@theme inline { }` | ⚠️ same as `@theme` |
| `@layer base { :root { } }` | ⚠️ the colours, the scale and the radius stay the package's |
| `@theme { --breakpoint-md: 50rem }` | the one thing that belongs there: Tailwind writes a breakpoint into each media query while compiling, so on `:root` it changes nothing |

The reason: the package declares its defaults in a plain `:root`, outside any CSS layer, and its classes
read the variable where the element is. Between two plain declarations the later one wins, hence
*after* the import; `@theme` and `@layer base` both end up inside a layer, and a layer loses against an
unlayered rule whatever the order. A variable the package does not declare on `:root` still works from
`@theme`, which is exactly what makes that placement a trap: a theme half applied.

### The default of every spacing prop

A prop left undeclared reads a variable, so the default is the theme's to change:

| Variable | Default | Moves |
| --- | --- | --- |
| `--stack-gap` | `md` | the gap of a `Stack` that declares none |
| `--cluster-gap` | `sm` | the gap of a `Cluster` that declares none |
| `--grid-gap` | `md` | the gap of a `Grid` that declares none |
| `--split-gap` | `md` | the gap between the panes of a `Split` that declares none |
| `--item-gap` | `0.75rem` | the gap of an `Item` that declares none, the header of a `Surface` included |
| `--heading-gap` | `0.125rem` | the gap of a `Heading` that declares none |
| `--surface-padding` | `lg` | the room of every part of a `Surface` |
| `--accordion-gap` | `sm` | the room between the items of a `separated` `Accordion` |

```css
:root {
  --stack-gap: var(--space-lg);
}
```

Undeclared, each one falls back to its step where the component is, so a region that redeclares
`--space-md` moves the defaults inside it. ⚠️ A value given on `:root` is resolved on `:root`: a region
that redeclares the scale has to redeclare `--stack-gap` too. A declared prop never reads the default.

Three colour families and one line colour:

| Token | Read by |
| --- | --- |
| `--background` | nothing here — the canvas is yours to paint. See below |
| `--foreground` | the ink of a value |
| `--muted` | the `muted` tone, the hover of an interactive `Item`, a recessed `Surface.Footer` |
| `--muted-foreground` | a quiet label, a divider caption, the scrollbar thumb |
| `--border` | `Divider`, and the rules `Stack divided` draws |
| `--radius-scale` | a unitless multiplier over the whole `--radius-*` scale |
| `--space-xs` … `--space-2xl` | the spacing scale by name: every `gap`, `space`, `inset` and `offset` named, and the `gap-md`, `p-md`, `-mx-md`, `top-md`, `h-md` classes |
| `--container-8xl` | the width of `Container size='xl'`, one step past Tailwind's own scale |
| `--text-2xs` | the step below `text-xs`: the smallest `Heading.Eyebrow` and `Heading.Description`, a `sm` `Badge` |
| `--font-heading` | the family of every title (`Heading.Title`, the titles of `EmptyState`, `Dialog`, `Drawer`, `AlertDialog`, `Popover`, `Alert`). Undeclared, it is `--font-sans`. The text is Tailwind's `--font-sans`, the fixed width `--font-mono`, and the package writes four weights, 400, 500, 600, 700 (`--font-weight-*`): load them all, or a variable font |

The last four are a **configuration** rather than a colour a component reads: they exist to be
turned. `--container-8xl` is there because Tailwind's container scale stops at `7xl` (80rem) and the
widest page this package offers is 96rem, the width of the `2xl` breakpoint. `--text-2xs` is there
because a three level text hierarchy does not fit in Tailwind's scale: a label, a description under
it and a value need three sizes, and the scale offers 12px and 14px with nothing between or below.
Four places read it today, which is why it is a declared step and not a one-off.
Both replaced an arbitrary value written inside a component — `max-w-[96rem]`, `text-[13px]` — which
is a length with no name: invisible to a theme, unreachable by anyone who wants it different.

`--background` is the one entry with no component behind it, and that is deliberate: `--foreground`
means nothing without naming what it sits on, so the pair is a **contract** rather than a token a
component reads. Declaring half of it would be the actual defect. Everything else on the list is
read by something that ships here — nothing is declared just in case.

The defaults reference Tailwind's **own** palette (`var(--color-zinc-100)`) rather than hardcoding
`oklch(...)`, so the shade names stay readable and a themed palette is followed for free.

⚠️ Two things this stylesheet does beyond declaring tokens, both deliberate and both worth knowing.
It sets `@custom-variant dark (&:is(.dark *))`. And it re-emits Tailwind's whole `--radius-*` scale
through `--radius-scale` — every step, `xs` included — so that one declaration moves the corner
language of the interface. At the default `1` each step is **exactly** the value Tailwind
documents: `rounded-md` is `0.375rem`. Redeclare either to opt out.

One exception to the knob, and it is Tailwind's, not ours: the bare `rounded` is a legacy alias
emitting a hardcoded `0.25rem` and does **not** follow `--radius-scale`. Write `rounded-sm` — same
value, and it does follow. Everything built from a named step, directional variants included
(`rounded-t-md`), behaves.

The scale is deliberately *not* anchored the way shadcn/ui anchors it (`lg` = a `--radius` length,
the rest derived with `± 2px`): that shifts every name one step off the documented value, so its
`md` is Tailwind's `lg`. A scale whose names lie is a defect nobody finds without opening the docs.

### The full vocabulary — `theme.css`

The contract above is what the primitives in this package read, and it is deliberately small. The
tokens an interface actually needs are more than five, and they have a habit of being invented
separately in every application: measured across the three Proedis frontends already on Tailwind 4,
the same 26 token vocabulary is declared in all three, copied from the same source, diverging exactly
where each one improvised. One declares `--warning` and never registers `--color-warning`, so
`bg-warning` does not exist there and its charts reach for `var(--warning)` by hand. One has
`success` / `warning` / `info`, one has none of them. Three different names for the heading font.

That is not a styling problem, it is one token spelt three ways, and no component here could have
prevented it. So the vocabulary is named once, in a second stylesheet:

```css
@import 'tailwindcss';
@import '@proedis/ui/theme.css';   /* the base stylesheet is inside this one */
```

| Family | Tokens |
| --- | --- |
| Raised surfaces | `--card`, `--popover`, each with its `-foreground` |
| Action | `--primary`, `--secondary`, `--accent`, each with its `-foreground` |
| States | `--destructive`, `--success`, `--warning`, `--info`, each with its `-foreground` |
| Controls | `--input` (the **border** of a form control), `--input-hover`, `--placeholder`, `--ring` (the focus ring), the heights `--spacing-control-sm`, `-md`, `-lg`, and `--control-radius`, the corner of every control (**optional**: undeclared it is `--radius-md`), which a highlighted item of a menu or a list repeats: undeclared, `--list-panel-radius` is that corner plus the 4px of the panel's padding, so item and panel stay concentric |
| Accordion | `--accordion-radius` (undeclared, `--radius-lg`), and the surfaces of its variants: `--accordion-filled-background`, `--accordion-item-background` (both `--muted` undeclared), `--accordion-item-open-background` (`--card`) and `--accordion-open-border` (`--border`), all **optional** |
| Buttons | `--button-radius`, the corner of a button that declares none (undeclared, `--control-radius`), and the finish of the solid fill: `--button-gradient`, `--button-border-shade`, `--button-highlight`, `--button-glow`, all **optional** and all zero by default. Each part is derived from `--tone`, which a button sets to the colour of its own tone |
| Soft register | `--{tone}-soft` and `--{tone}-soft-foreground` for the seven tones. **Optional**: undeclared, they fall back to a tenth of the tone (half of the surface for `muted` and `secondary`) with the tone as ink, resolved where they are used, so a subtree that redefines a tone is followed |
| Layers | `--state-hover`, `--state-pressed`: the veil over a solid coloured fill |
| Tooltip | `--tooltip`, `--tooltip-foreground`, `--tooltip-muted-foreground` |
| Stacking | `--z-dialog`, `--z-popover`, `--z-toast`, `--z-tooltip`, read by the `z-dialog` … `z-tooltip` utilities |
| Switch | `--switch-off`, the track of a switch that is off: a surface, not a line |
| Overlays | `--overlay`, `--overlay-nested` (the veils under a dialog and under a dialog opened from it), `--scroll-shade` (the inner shadow of a body that scrolls), `--busy-veil` (what covers a panel that waits). The widths of the five sizes, `--overlay-width-sm` … `--overlay-width-full` (400, 560, 800, 1200px, and 95vw for a dialog, the window for a drawer), which `--dialog-width-<size>` and `--drawer-width-<size>` refine for one of the two, `--dialog-height-full` (90vh), the fixed height of a `full` dialog whose body scrolls, and `--alert-dialog-width`, the one width of an `AlertDialog`, which falls back to `--dialog-width-sm`. Each has a default, so declaring them is optional |
| Positions written at run time | `--drawer-inset` (the room an open drawer takes, for the notifications) and `--avatar-ring` (the ring of a grouped avatar, `card` unless a container sets it) |

Every family is a **pair**, a surface and the ink that is legible on it, and both halves are always
declared: half a pair is what produces the token nobody can use, a `--warning` that leaves every
caller guessing whether black or white goes on top.

The state hues have a default while nothing else brand-shaped does, and that is not an inconsistency:
red for damage, amber for attention, green for success, blue for information is a convention this
package did not invent. Which is also the reason two things are **not** in here:

- **`--chart-1..5`.** A five step categorical ramp has no neutral default. Any value would be a
  palette, and this package ships none; naming them without defaulting them would be a comment
  pretending to be code.
- **`--sidebar-*`.** Eight tokens that are one component's private slots rather than a semantic
  vocabulary. They belong to whichever package ships that component.
- **The font and the text scale.** A real decision about a typographic scale, and an open one.
  `--text-2xs` above is the single step a component here needed, nothing more.

⚠️ `--input` is back in this file after being **removed** from the base contract, and the two facts
agree: there it was being used as a fill by the one component that read it, which is not what the
name means. Here it is the border colour of a form control, read by a form layer that lives in
another package. A recessed surface is `--muted`.

## 🔀 Migrating to 3.0

The date and time controls and the views of data left this package, each for a package of its own built
on it; nothing else of their API changed. The rest of 3.0 is in the rows below.

| 2.x | 3.0 |
| --- | --- |
| `@proedis/ui/forms/date-picker`, `range-date-picker`, `date-time-picker`, `date-time-range-picker`, `time-input`, `time-range-picker`, `duration-input` | the same name under `@proedis/dates/<name>`: install `@proedis/dates` and `@import '@proedis/dates'` after this stylesheet |
| `@proedis/ui/data/filters-bar` | the same name under `@proedis/data-views/filters-bar`: install `@proedis/data-views` and `@import '@proedis/data-views'` after ui and dates |
| `@proedis/ui/data/table` (the table with its engine) | not in 3.0: being designed again, on the parts below |
| `@proedis/ui/data/modal-selector` | `ModalSelector` of `@proedis/data-views/modal-selector`, on the `DataTable` of that package |
| `dayjs`, `@tanstack/react-table` as optional peers of this package | not peers of this package any more: `dayjs` is a peer of the two packages above |
| | new: `@proedis/ui/data/table`, the parts a table is drawn with, with no data and no engine: the columns are declared once by the headers |
| the building blocks of the components, private to this package | `@proedis/ui/kit` exports the ones the two packages above are made of, public API one name at a time |
| `fill="plain"` on `Button`, `IconButton`, `Badge` and `IconBox`, `TONE_CLASSES.plain`, `data-fill="plain"` | `subtle`, the same look under a name that says it: a rule of a skin on `[data-fill='plain']` targets `[data-fill='subtle']` |
| | new: `fill="ghost"` on `Button` and `IconButton`, the subtle fill faded until it is reached |
| | new: `@proedis/ui/data/pagination`, `data/selection-bar` and `data/columns-menu`, controlled: the pages, the bar of the rows chosen and the panel of the columns, what the tables of `@proedis/data-views` are drawn with |
| | new: `Table.Spacer`, and `resizable` on `Table.Column`; `description` on `Menu.CheckboxItem` |

## 🔀 Migrating to 2.0

| 1.x | 2.0 |
| --- | --- |
| `@proedis/ui/components` | gone: `Divider`, `Label`, `ScrollArea`, `Skeleton`, `Spinner`, `VisuallyHidden`, `BusyVeil`, `LoadingBar` from `@proedis/ui/primitives`; `Badge`, `Heading`, `IconBox`, `Item`, `LabeledContent`, `Surface` and the others from `@proedis/ui/display/<name>`. The package root still exports all of them |
| `@proedis/ui/interactive/<name>` | `@proedis/ui/<section>/<name>`: `actions/button`, `forms/text-input`, `overlays/dialog`, `data/table`, `display/person`… (see [the table](#the-components-with-behaviour)) |
| `@proedis/ui/interactive/toast` | `@proedis/ui/feedback/notifications`, same exports |
| `react` `>=18.0.0 <20.0.0` | `>=19.0.0 <20.0.0`: the compiled code imports `react/compiler-runtime`, and `ref` is passed as a prop |
| `combobox-footer` on the "too many results" line of the single `Combobox` | `combobox-too-many`, as on the multiple one; `combobox-footer` is now only the footer of actions of the multiple field |
| `resultsFor`, `onFlush` on a multiple `Combobox` | single field only: they never did anything on the multiple one |
| `buttonVariants`, `alertVariants`, `textInputVariants` | no longer exported: the components lay themselves out through `Stack`, and a recipe on an element of your own would carry a layout no primitive gives it. A link drawn as a button is `<Button to={…}>`; any other element is `<Button render={<YourElement />}>`, which keeps the layout |
| `<Label>` rendered as the `<label>` itself | a `span` root (`as` changes it) with the name inside, `label-text`, a `<label>` when `htmlFor` is given. The description no longer sits inside the `<label>`, where it became part of the name of the control: its id is `<textId>-description` or `descriptionId`, for the control's `aria-describedby` |
| the slots `checkbox-label`, `radio-label`, `switch-label`, `detail-label`, `checkbox-text`, `radio-text`, `switch-text` | `label`, the root of every label of the package, with `label-text` inside; `checkbox-description`, `radio-description`, `switch-description` are `label-description`; `field-required` and `field-optional` are `label-required` and `label-optional`. A description is `text-xs` everywhere, where an option wrote `text-sm` |
| `Field.Label`, `Field.Description`, `Field.Error`, `Field.Counter` | props of `Field`: `label` (with `required`, `optional`), `description`, `error` (with `errorSummary` for `summary`), `counter` (with `counterExceeded`). `description` now sits under the label, above the control; what sat under the control and disappeared with an error is `hint`. Slots: `field-description` and `field-error` are `field-message` |
| `<FormSubmit>`, `<Dialog.Submit>` with no `loadingLabel` | `loadingLabel` is required: the button spins on its own while the form is `submitting` |
| `useMediaQuery`, `usePrefersReducedMotion` from `@proedis/ui/hooks` | from `@proedis/react`, same signatures; `@proedis/ui/hooks` keeps `useBreakpoint` and `useIsMobile` |
| `tailwindcss` `^4.0.0` | `^4.1.5`, see Compatibility |
| a `Badge` with text renders the text as its child | the text is wrapped in `badge-label` and truncates with an ellipsis when the badge is too narrow |
| `dirty` on a `Dialog` or `Drawer` without `discard` compiled, and did nothing | `discard` is required as soon as `dirty` can be true (`DialogDirtyProps`); `dirty={false}`, or none, needs none |
| `EmptyState` with `kind`, `icon`, `title`, `description`, `actions` as data | a composition: `<EmptyState size tone>` with `EmptyState.Icon`, `.Title` (`as` for the heading level, the ref for the focus), `.Description`, `.Actions` holding your Buttons. `kind` is a `tone` (`first-use` primary, `error` destructive, the others muted); `headingLevel` is `as` on the Title; `EmptyStateAction`, `EmptyStateActions` and `EmptyStateKind` are gone |
| a `Stack` or a `Split` with no `gap`: the children touch | the gap is `md`, 1rem. Declare `gap={0}` where the children must touch |
| `Cluster` `gap` defaults to `2`, `Grid` to `4` | `sm` and `md`: the same lengths, now following the theme's `--space-*` |
| `<Skeleton className={'size-4'} />` for a box, and a line of text 10px tall | `shape={'block'}` for a box; a line of text is as tall as a line of its `size` (20px at `sm`) with the 10px bar in its middle, inside a `skeleton` element holding a `skeleton-bar` |
| `Divider` drawn as a 1px box filled with `--border` | drawn as a border, so `lineStyle` can dash it: a rule targeting its `background-color` targets nothing now, its `border-color` is the line |
| `LinkTarget` as `{ href, go }` only | an address string as well, the short form; `{ href, go }` still works. A string navigates in the page under a `LinkProvider` (`@proedis/ui/actions/link`), and is a plain anchor without one. The type of the long form is `LinkDestination` |
| `Surface.Separator` | `Surface.SectionGroup`, a `Stack` with no gap: `divided` for the lines, sections straight in the card for room |
| `Surface` `elevation`: `flat` · `soft` · `raised`, `radius` `4xl` by default, `p-5` in the parts, a `bg-muted/40` muted footer | `elevation`: `none` · `xs` → `lg` (`default` is `--surface-shadow`, none); `radius` `lg` by default (`--surface-radius`), `4xl` gone; a 1px border by default (`border`, `--surface-border-color`); the parts padded by `--surface-padding` (24px), a part under another without its top padding; the muted footer on `bg-muted` with `text-muted-foreground` |
| a `Heading`, an `IconBox` or an `Avatar` as a direct child of `Item` or `Surface.Header` | `Item.Heading` (which is a `Heading`) and `Item.Icon` around the visual. A plain `Heading` in the row no longer grows: the rule that made it was a descendant selector on the row |
| `muted` solid and soft with the muted ink (`--muted-foreground`), grey on grey | the standard ink, `--foreground`: a muted button, badge or icon box no longer looks disabled. Plain muted is unchanged |
| a button that did not move when pressed | it gives to `--button-press-scale` (0.98) on `:active`; `--button-press-scale: 1` for none |
| `Alert`, a white card with a shadow (`md`) or a line (`sm`), the line in the tone for the severe ones | three variants: `flat` (default: no surface, no line, no room, for an alert inside a card), `soft`, `solid`; `size` sets the icon and the room of a fill. `icon` replaces the mark or, `false`, takes it away |
| `Tabs` `items` with `TabItem`s, the panels beside them | each `Tabs.Panel` declares its tab: `<Tabs.Panel value label leading count countLabel disabled disabledReason>`; `items` is gone. The panels sit straight in `Tabs` (a fragment or a `map` is fine) |
| `shape` on `IconBox` | `radius`: `round` is `radius={'full'}`. A `soft` box has no hairline; the glyph is half the box at every size (larger from `lg` up) and the corner scales with it; `icon-box-halo` is no longer a slot, the rings are shadows of the box (`data-halo`) |
| `size` on `Heading.Title`, `Heading.Description`, `Heading.Eyebrow` | `size` on `Heading`, for the three together (`sm` · `md` · `lg` · `xl`, the title's steps); `data-size` moves from the parts to the root. A part that has to step out of the scale takes a size in its `className` |
| `CollapsibleSection` from `@proedis/ui/actions/collapsible` | `Accordion` from `@proedis/ui/actions/accordion`: a section is an `Accordion.Item` in an `Accordion`, `open` / `defaultOpen` / `onOpenChange` are the item's `value` in `value` / `defaultValue` / `onValueChange` of the accordion, and the slots `collapsible-section-*` are `accordion-*`. The body opens on its height; the last item draws no rule under it |
| `<DatePicker mode={'range'}>`, `DatePickerProps` as a union of `DateModeProps` and `RangeModeProps` | `RangeDatePicker` from `@proedis/ui/forms/range-date-picker`, with the same props but `mode`. The labels are split: `DatePickerLabels` keeps `today`, `RangeDatePickerLabels` has `pickEnd` and `rangeSummary`; `onValidityChange` is told `'date'` by one and `'from'` or `'to'` by the other |
| `NotificationsProvider` drew the jobs panel, `JobsButton` from `feedback/notifications`, `NotificationsLabels` with the texts of the jobs | the provider draws the confirmations only: place `<JobsPanel labels={…} />` from `@proedis/ui/feedback/jobs` inside it, with `JobsPanelLabels` (`jobsRegion` is `region`); `JobsButton` is imported from `feedback/jobs`; `NotificationsLabels` keeps `confirmRegion` and `undo` |
| `data-mode`, `data-inline`, `data-wrap`, `data-divided`, `data-fill` on the parts of a component laid out by `Stack`, `Cluster`, `Center` or `Grid` | written only on a primitive that renders as itself; a rule matching them on a component part matches nothing now |

## 🤝 Compatibility

| | |
| --- | --- |
| React | `>=19.0.0 <20.0.0`. The components are compiled by the React Compiler before publishing, against the `react/compiler-runtime` React 19 ships: nothing to configure, nothing else to install |
| Tailwind | `^4.1.5` — the stylesheet uses `@source`, `@source inline`, `@theme inline`, `@utility` and `@custom-variant`, and the error mark is one line tall with `h-lh`. Measured: 4.0 does not compile the stylesheet, 4.1.0 to 4.1.4 compile it without `h-lh`, 4.1.5 generates the same classes as the latest 4.x |
| TypeScript | `>=5.2.0`, the suite floor — the emitted declarations are compiled against it |
| Runtime | ES2022. The package root is server-renderable; `/hooks`, `/display/person`, `/display/image-box` and every subpath of actions, feedback, forms, overlays and data are client-only |
| Base UI | `^1.7.0`, optional, for those same client-only subpaths |
| react-markdown | `^10.1.0` with remark-gfm `^4.0.1`, optional, for `/display/markdown`, which stays server-renderable, and `/data/thread`. Both ship as ES modules only: the CommonJS build of the subpath `require`s them, which Node 22.12 and every bundler handle |

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
