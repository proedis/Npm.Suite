<div align="center">

# Proedis Suite

**The libraries every Proedis application is built on — an authenticated HTTP client, the model
layer that speaks .NET, the React bindings around both, and the tooling that keeps them
consistent.** 🧰

[![CI](https://img.shields.io/github/actions/workflow/status/proedis/Npm.Suite/ci.yml?branch=master&style=flat-square&label=CI&logo=github)](https://github.com/proedis/Npm.Suite/actions/workflows/ci.yml)
[![license](https://img.shields.io/npm/l/@proedis/client.svg?style=flat-square&color=blue)](./LICENSE)
[![node](https://img.shields.io/badge/node-%3E%3D22.13.0-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org)
[![yarn](https://img.shields.io/badge/yarn-4.18.0-2c8ebb?style=flat-square&logo=yarn&logoColor=white)](https://yarnpkg.com)

</div>

---

## 📦 The packages

Each one is published on its own and versioned independently. Follow a name for its full
documentation.

### 🌐 Runtime

| Package | What it is |
| --- | --- |
| [`@proedis/client`](./packages/core/client) [![npm](https://img.shields.io/npm/v/@proedis/client.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/client) | The centre of gravity: an authenticated HTTP client over `fetch`, with persisted observable state, a token handshake per token, and environment-dependent settings |
| [`@proedis/modeler`](./packages/core/modeler) [![npm](https://img.shields.io/npm/v/@proedis/modeler.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/modeler) | `class-transformer` models that speak .NET — `DateTime`, `TimeSpan`, `Enum`, `Flags` — with colour and icon tokens supplied by the application |
| [`@proedis/utils`](./packages/core/utils) [![npm](https://img.shields.io/npm/v/@proedis/utils.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/utils) | `Guard`, `AugmentedMap`, `Deferred`, `ArraySorter`, hashing and deep object access. Publishes a subpath per module |
| [`@proedis/formatters`](./packages/core/formatters) [![npm](https://img.shields.io/npm/v/@proedis/formatters.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/formatters) | Numbers and durations turned into strings a person actually reads, in Italian or English |
| [`@proedis/zod`](./packages/core/zod) [![npm](https://img.shields.io/npm/v/@proedis/zod.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/zod) | Schema in, field descriptor out: a form reads its label, its requiredness and its bounds off the Zod schema instead of repeating them per field |
| [`@proedis/types`](./packages/core/types) [![npm](https://img.shields.io/npm/v/@proedis/types.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/types) | The shared primitives everything else is written in terms of — `Nullable`, `AnyObject`, `Environment`, path types |

### ⚛️ React

| Package | What it is |
| --- | --- |
| [`@proedis/react`](./packages/react/react) [![npm](https://img.shields.io/npm/v/@proedis/react.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/react) | Framework-agnostic hooks and utilities — `contextBuilder`, `useAutoControlledState`, the shorthand renderers |
| [`@proedis/react-client`](./packages/react/react-client) [![npm](https://img.shields.io/npm/v/@proedis/react-client.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/react-client) | The client in React: the provider, and its state, storage and tokens as hooks |
| [`@proedis/react-native-client`](./packages/react/react-native-client) [![npm](https://img.shields.io/npm/v/@proedis/react-native-client.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/react-native-client) | The AsyncStorage-backed storage provider that makes the client persist on React Native |
| [`@proedis/react-query`](./packages/react/react-query) [![npm](https://img.shields.io/npm/v/@proedis/react-query.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/react-query) | Everything that queries through TanStack Query: the hooks where the query key **is** the endpoint (paginated and infinite too), the boundary that decides which of five views to render, search and gated invalidation; no component, no styling, no copy |
| [`@proedis/ui`](./packages/ui/ui) [![npm](https://img.shields.io/npm/v/@proedis/ui.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/ui) | The interface layer a frontend starts from: layout primitives with responsive props the compiler checks, the components that read a token contract, the components with behaviour on Base UI (one subpath each, by section: `@proedis/ui/forms/select`, `@proedis/ui/overlays/dialog`), and the Tailwind stylesheet behind all of them |
| [`@proedis/dates`](./packages/ui/dates) [![npm](https://img.shields.io/npm/v/@proedis/dates.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/dates) | The date and time controls on ui: calendar, dates and periods, instants, times of day, durations |
| [`@proedis/data-views`](./packages/ui/data-views) [![npm](https://img.shields.io/npm/v/@proedis/data-views.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/data-views) | The views of data on ui: the table of every list, the filters bar above it, the choice of records in a dialog |

### 🛠️ Tooling

| Package | What it is |
| --- | --- |
| [`eslint-config-proedis`](./packages/tooling/eslint-config-proedis) [![npm](https://img.shields.io/npm/v/eslint-config-proedis.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/eslint-config-proedis) | The ESLint 9 flat config, self-contained: every plugin is a real dependency, so a consumer installs one package |
| [`@proedis/tsconfig`](./packages/tooling/tsconfig) [![npm](https://img.shields.io/npm/v/@proedis/tsconfig.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/tsconfig) | The TypeScript presets — `base` → `web` → `react` → `react-native`, plus the `declaration` overlay |
| [`@proedis/cli`](./packages/tooling/cli) [![npm](https://img.shields.io/npm/v/@proedis/cli.svg?style=flat-square&color=cb3837)](https://www.npmjs.com/package/@proedis/cli) | The `proedis` binary: scaffolds enums and models straight out of a running API |

Dependencies run one way only, and `types` and `utils` are the leaves.

## 🚀 Using them

Nothing here has to be installed together. Take the client, its React bindings, and the query layer:

```bash
yarn add @proedis/client @proedis/react-client @proedis/react-query
```

```ts
import { ClientBuilder } from '@proedis/client';

export const client = new ClientBuilder('MyApp')
  .withUserData<AccountData>()
  .withServer({
    domain   : { development: 'localhost:5000', production: 'api.example.com' },
    namespace: 'v1',
    secure   : true
  })
  .build();
```

The builder **widens its own generics as you call it**, so the client that comes out of `build()`
carries your user data, your stored shape and your token names — and `@proedis/react-client` picks
all three up through a single module augmentation. Each package's README covers its own surface.

## 🧑‍💻 Working on the suite

The package manager is **Yarn 4**, resolved through corepack:

```bash
corepack enable
yarn install
```

⚠️ Without `corepack enable` a globally installed Yarn 1 runs against a Berry lockfile it cannot
parse. And `.yarnrc.yml` pins `nodeLinker: node-modules` deliberately: every package points `main`
at `src/index.ts`, so in-repo consumers compile their siblings' TypeScript **source** with no build
step in between — a layout the default PnP linker breaks.

| Command | Does |
| --- | --- |
| `yarn release:lint` | `eslint .` over the whole repository — the suite is the first consumer of the config it publishes |
| `yarn release:build` | builds every package in topological order |
| `yarn release:verify` | checks the built artifacts are actually publishable |
| `yarn release:graph` | opens the dependency graph |
| `yarn rules:sync` | regenerates the vendored Airbnb rule sets inside `eslint-config-proedis` |

One package has tests, `@proedis/data-views` (vitest in jsdom, for the engine of its tables), run by
`yarn release:test` and by the preflight; everywhere else verification means typecheck, lint and build. Typecheck one package at a time, from inside it —
the root `tsconfig.dev.json` extends the base preset and cannot typecheck anything React.

### ✅ What `release:verify` catches

A green build is not enough, so a second gate reads the built output and asks what the compiler
cannot: that every published manifest declares everything its own emitted files import, that each
entry point and `bin` target exists and carries a hashbang, that the per-directory `type` markers
are right, that declared assets reached every output directory, and that a `README.md` and a
`LICENSE` are there to be published.

That last one is a checklist, not a formality: publishing runs with `--contents build`, so a file
that never gets copied there does not exist for a consumer.

## 📤 Releasing

Three steps, from a clean `master`:

```bash
yarn release:preflight   # lint + build + verify, before anything is bumped
yarn release:version     # interactive, one question per package
yarn release:finalize    # build + verify + publish
```

**1 · Preflight.** Checks everything a release can fail on except the version strings themselves,
which is nearly all of it. Nothing irreversible has happened yet: fix, rerun, repeat.

**2 · Version.** Versioning is **independent per package**, so this asks once per package and
produces **one tag each**. The cascade is unavoidable — every dependent of a bumped package is
bumped too, so a change to `types` moves most of the suite. When it finishes, the version commits
and the tags are **already pushed**: `lerna version` pushes by default, and nothing here turns that
off. This is the point of no return.

**3 · Look, then finalize.** `git show --stat HEAD` for the numbers, `git tag --points-at HEAD` for
the tags. Then `release:finalize` rebuilds with the new versions, verifies, and publishes.

> ⚠️ **There is deliberately no single `release` script.** The irreversible half runs *first*, and
> the verification only two steps later — chaining them would not create that problem, it would
> automate it. And the order cannot simply be rearranged: the published manifest takes its `version`
> from the source one, so the build has to follow the bump.

If `publish` is interrupted — network, 2FA, an expired token — just run it again:
`lerna publish from-package` compares each local version against the registry and picks up whatever
is missing.

CI runs lint → build → verify on every push to `master`, every pull request and on demand, and
**never publishes**: releasing stays a deliberate local action.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
