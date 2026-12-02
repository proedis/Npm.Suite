# CLAUDE.md — `@proedis/dates`

## Why this package exists

The date and time controls of the Proedis interface, moved out of `@proedis/ui` in its 3.0 (Marco,
2026-12-02) so that dates have a package and a documentation of their own: they are the family with the
most variants and ranges to come, and the one that brings `dayjs`. The controls moved as they were, by
`git mv`: same props, same slots, same look, the theme and props data of every page identical before
and after.

⚠️ The package is meant to change: Marco has a set of variants and ranges in mind for it. 0.x until then.

## How it is built

On `@proedis/ui`, as a peer, through its public subpaths and its **kit** (`@proedis/ui/kit`, the
building blocks ui's own components share and no other subpath exports). It follows every rule of ui:

- the `suite/ui-layout` block of the root ESLint config covers `src` (`UI_BUILT_ON`): every container is
  a layout primitive, a control height comes from `CONTROL_HEIGHT`, an outline width carries its style;
- the build runs `scripts/strict-props.mjs`: every `<Name>Props` has its `Strict<Name>Props`;
- the React Compiler compiles it (`proedisMetadata.reactCompiler`), and the report stays at 0 skipped;
- the invariants of ui's own `CLAUDE.md` and of `.claude/rules/ui/forms.md` apply to every control here.

A name this package needs from ui and ui does not export goes into the kit, in ui, by name, never
reached by a path into ui's source.

## Structure

```
src/
  dates.css          # @source "." alone: the classes of the controls, for Tailwind to generate
  index.ts           # every control
  calendar/          # the month grid and the date text rules, public since this package
  date-picker/       # and one folder per control, each a subpath
  …
```

## Invariants

- **The stylesheet declares nothing.** `dates.css` is `@source "."` and nothing else: every token the
  controls paint with is ui's, so it is imported after `@import '@proedis/ui'`. Without it the classes of
  the controls are never generated, with no error anywhere.
- **Every peer is required.** `@base-ui/react` and `dayjs` are optional in ui because a ui subpath may
  never touch them; every control here does.
- **Inside the package, relative imports; to ui, its public subpaths.** `../calendar/Calendar` between
  two controls, `@proedis/ui/forms/field-shell` or `@proedis/ui/kit` towards ui.
