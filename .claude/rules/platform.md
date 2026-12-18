---
paths:
  - "apps/platform/**"
  - "*.captain-definition"
---

# The platform, `apps/platform`

Moved verbatim from the root `CLAUDE.md`.

### The platform, `apps/platform`

`@proedis/platform` is **Proedis Internal Platform** (Marco, 2026-11-25): a site public by address and
internal by use, made of sections. The documentation of `@proedis/ui` is the first, under `/ui`; the next
ones (the docs of the other packages, internal tools) arrive the same way. Vite, TanStack Router (file
routes, `src/routeTree.gen.ts` generated and committed), Tailwind 4, Lucide. `yarn workspace
@proedis/platform dev` serves it on port 3200. It is `private`, so `lerna version` skips it and
`release:verify` never sees it; `release:build` does build it, after `ui`.

**A section is a prefix, a folder of routes, a navigation and one entry in `src/platform/sections.ts`.**
The root route draws the bar of the platform (`PlatformHeader`: the name, the section of the page with its
version, the theme) and nothing else; a section's layout route (`src/routes/ui/route.tsx`) draws its own
frame, `DocsLayout` with its rail. `sectionAt(pathname)` tells which section a page is in. `src/nav.ts` holds
the navigation of every section, one list each (`NAV`, `DATES_NAV`, `DATA_VIEWS_NAV`, `GUIDES_NAV`), passed to `Sidebar`,
which takes its groups as a prop; `NAVS` joins them for the pager, the text for language models and the
Customization page.

**A package of the suite is documented in a section of its own, never inside the UI one** (Marco,
2026-12-02): `/dates` for `@proedis/dates`, `/data-views` for `@proedis/data-views`, each with an
overview (install, peers, the order of the stylesheets) and its pages, examples under
`src/examples/<section>/`. A page finds its neighbours only in its own section. `/guides` documents no package
(2026-12-15): the catalog of every package of the suite, the folder it sits in and where it is documented (a
section here, or its README on npm), and the guides of a release that moves code across packages
(`/guides/upgrade-ui-3`), assembled from the "Migrating to" tables of the READMEs. Through `NAVS` its pages reach
the text for language models and the data of `@proedis/mcp` like any other. `@proedis/react-query` is aliased onto
its source like the packages of the interface, for the `client` subpath of data-views. `@proedis/form` still sits
under `/ui/form-binding` and moves the same way later.

`/` is the home of the platform, a card per section. `/preview/<id>` stays at the root, outside every section, since it renders one example alone. A link inside a section is written with
its prefix (`/ui/forms/text-input`): the router types every address, so a link without it does not
compile.

**It is kept out of search engines**, by decision: `noindex, nofollow` in a meta of `index.html`, in an
`X-Robots-Tag` header from nginx, and a `robots.txt` that disallows everything but the text for
language models (`/llms.txt`, `/llms-full.txt`, `/llms/`, Marco, 2026-11-26): an agent a person points
at it may read it, while the header still keeps it out of every index.

**Deployed on CapRover from the repository.** `apps/platform/Dockerfile` builds from the root of the
monorepo (the site compiles the source of the workspace packages, so the context is the whole repository,
which `.dockerignore` trims) in a Node 22 stage with Yarn through corepack, runs `site` (`vite build` and the text for language models,
without the `tsc` that `build` adds: it takes about 2.4 GB of heap on 2,287 files, over Node's default in the
container, and failed the deploy of 2026-12-18; CI and the preflight run the full `build`), and serves `build/` with
nginx (`apps/platform/nginx.conf`: the fallback of a single page application, the hashed assets cached for
a year, the page never). **One definition per app, at the root of the repository: `<app>.captain-definition`** (Marco,
2026-11-25), so a second app deployed from this repository adds its own file beside it. CapRover resolves
`dockerfilePath` against the folder of the definition and uses that same folder as the build context,
whatever its documentation says: read in its `ImageMaker.ts`, and proved by the first deploy, which looked
for `apps/platform/apps/platform/Dockerfile`. A definition inside `apps/platform` would build with that
folder alone, without the packages the site compiles; at the root the context is the whole repository.
The app's "Captain Definition Path" is `./platform.captain-definition`. nginx listens on 80. Deploying is Marco's to start: nothing
in this repository pushes or deploys.

**It reads the package's source, not a build.** `@proedis/ui` and every `@proedis/ui/<subpath>` are
aliased onto `packages/ui/ui/src` in both `vite.config.ts` and `tsconfig.json` (the source manifest
declares no subpath), and React is deduplicated, so the site always documents the branch it is on.

Three Vite plugins under `plugins/` carry the site, and each exists so a page cannot drift from the
package:

- **`?example`**: `import x from '@/examples/<section>/<component>/<name>.tsx?example'` gives the
  component and its own source, highlighted by Shiki at build time in two themes at once. The code
  under a preview is the file that drew it. `?source` gives the highlighted source alone, for a module
  with nothing to render (fixtures, labels, the module of an entity), so a page never shows a copy.
- **Tagged snippets**: `` tsx`…` ``, `` css`…` ``, `` bash`…` `` from `@/docs/snippet` are replaced by their
  highlighted result while building. No highlighter reaches the browser.
- **`virtual:ui-props/<Type>`**: the props of an exported type of the package, read by the
  TypeScript compiler from its source: type as written, literal values, default (from `@default`,
  the ``Defaults to `x` `` sentence of the JSDoc, or the `defaultVariants` of a `cva` variant),
  requiredness, JSDoc, declaring interface. A default that lives only in a destructure is invisible to
  it: the page states it under the table, and the fix is a JSDoc sentence in the package. Only the
  props the package declares; what comes from a native element or Base UI is one line on the page.
  A prop the component writes back as a `data-*` attribute is marked with it, read from the
  component's own folder (`data-size={size}`, `'data-loading': loading`): an attribute written by a
  shared module elsewhere is not found, which leaves a mark missing rather than inventing one.
- **`virtual:ui-theme/<section>/<name>`**: the variables of the theme a component reads, worked out from
  the classes its modules write (read from the syntax tree, `data-*` values skipped) translated through
  `ui.css` and `theme.css`, with their light and dark defaults. Every component page renders them in its
  Customization section, and `virtual:ui-theme/all` feeds the Customization page of Foundations, so a page
  cannot promise a variable the component does not read. The layout primitives and the class builders are
  left out of a component's graph: components render them with props of their own.
  A key the theme adds to a namespace of Tailwind (`--spacing-table-cell-x`, `--text-table-head`,
  `--font-weight-table-head`) is followed to the variable it reads first, unless a utility of the package
  sets that variable (2026-12-04, for the table). A functional utility that takes `--value(--color-*)`
  (`table-row-fill-*`) is followed to the colour key of the class, and a knob is filed by its name: `-width`,
  `-size` and `-indent` among the sizes, `-color` and `-background` among the colours, the rest under finish.
  From the pre-release review (2026-12-18): a knob's fallback is read to its closing parenthesis, nested ones
  included (`var(--x, var(--y))`, `var(--x, calc(var(--spacing) * 40))`); `-radius` is filed among the defaults,
  `-height` among the sizes, `-weight` under typography, and a `--font-*` or `--text-*` a class reaches under
  typography wherever it is found. A variable a functional utility sets (`tile-grid-columns-*`) is no knob, as
  one a plain utility sets; a variable the component writes inline (a key of a `style` object, a
  `style.setProperty`) is no knob either, whatever path found it (`--data-color`, `--tile-columns`). A colour
  key that is no `var()` of its own (`color-mix(in oklab, var(--data-color) var(--data-color-soft-mix), …)`)
  brings every variable it reads.

**The slots of a component are inspected on a live example, never listed from memory.** Every slots
section is a `SlotsInspector` (`src/docs/SlotsInspector.tsx`) over the example that shows the most of
its parts, measured page by page: hovering or focusing a row outlines the elements of that `data-slot`,
each row shows the `data-*` they carry right now (a `MutationObserver` on the preview and on the body,
for what a menu or a dialog draws in a portal), and a rule tried below is applied to that preview and
its portals alone. The preview sticks under the bar while the table scrolls. A modal overlay makes the
page inert while open, which its inspector says (`modal`): set the rule first, then open it.

**A responsive example is judged in a frame, never on the window.** `<Example of={x} resizable />`
renders the example in a same-origin iframe of the site's own `/preview/<id>` route, whose width the
reader drags from a handle or picks from a preset per breakpoint: Tailwind's breakpoints are media
queries, and only a viewport of its own makes one fire for a box narrower than the window. The frame
reports its content height by `postMessage`, follows the site theme through the `storage` event, and is
drawn scaled when wider than the column. Not for an overlay, which the frame would confine.

**The text for language models is the site in another target** (2026-11-26). `scripts/llms.mjs` runs
after `vite build`: it starts Vite in middleware mode, loads `src/llms/render.tsx` through
`ssrLoadModule`, so the virtual modules of props, theme and examples answer exactly as on screen, and
renders every written page of `NAV` through the site's own router with `prerenderToNodeStream`, inside
`DocsTargetContext` set to `text` (`src/docs/target.ts`). In that target what only works on a screen
renders the content it shows: `Example` its source, `CodeBlock` a fenced block (a file name as the
comment of its first line), `SlotsInspector` the table of the slots, `Customization` every group open,
`PropsTable` one fact per cell, `Guidance` a line, `Callout` a quote led by its kind (a warning is
only a colour and an icon on screen), a heading without its anchor, `DocsLayout` and the
root the page alone. turndown converts the article, with a rule of its own for tables, links inside the
site pointing at the `.md` of their page, and the files of the site an example imports appended under
"Files the examples import", relative imports included (`../labels`) and the files those import in turn: an
example's block opens with its path (`// @/examples/data/detail/basic.tsx`), which is what the generator
resolves them from. The same render hands the data of `PropsTable`,
`Customization` and `SlotsInspector` to a collector, filed under the heading of their section, which is
what `--mcp <dir>` writes for the MCP server. The site gets `build/llms.txt`, `build/llms-full.txt` and
`build/llms/<id>.md`, served by nginx as text and Markdown. Their links are absolute, on
`https://platform.container.proedis.com` (the address of the site, Marco, 2026-11-26), which
`PLATFORM_SITE_URL` replaces.
**zod is pinned at the version the rest of the workspace resolves** (4.6.7 since `@proedis/mcp`, whose SDK
asks for a newer one). The site compiles `@proedis/form`, which takes zod's types from the copy hoisted at the root:
with the site on another version the two are different types, and every bound example stops compiling. Move them
together.
⚠️ A component of the docs that only works on a screen needs its text branch, or its content leaves the
text without anything failing: a closed accordion item, for one, renders nothing on the server. After
touching one, read the `.md` of a page that uses it (`yarn workspace @proedis/platform llms`).

`src/nav.ts` is the one list of pages: sidebar, pager and overview read it, and a page not yet written
is listed with `ready: false`, greyed and not linked. A page names itself with `pageAt(route)`.

The site lays out through the primitives like any consumer should: the `suite/platform-layout` block of
the root ESLint config forbids hand-written `flex`, `grid` and `gap-*`, but only in class contexts
(`className`, `cn()`), since most of the site is prose about grids. A claim a page makes about types
(a negative case that must not compile) is verified with a throwaway `@ts-expect-error` file before it
is written down, in both directions.

