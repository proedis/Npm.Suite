# CLAUDE.md — `@proedis/react-query`

## Why this package exists

Since 2.0 (Marco, 2026-12-02) it is **everything of the suite that goes through TanStack Query**: the
hooks that query the API through the client (`useClientQuery`, `useClientMutation`,
`usePaginatedClientQuery`, `useInfiniteClientQuery`, moved from `@proedis/react-client` with
`ClientWithQueryProvider` and the default options), the query boundary, search, and gated
invalidation. `react-client` keeps the client in React and nothing of TanStack.

The boundary is the extraction of a pattern copy-pasted across Proedis frontends for years
(`Orbit.Web/packages/ui-builders/src/query-suspense`, 121 call sites), every copy diverging: a
different UI kit, a different error type, a different place for the page title. What never changed
is the decision *which of five views to render*, and that is what the boundary owns.

The line is therefore: **everything that depends on how a state looks stays out.** No component
library, no styling, no copy. What comes in is a query; what goes out is one of five views the host
app supplied.

The decisions that shape the surface:

- **The builder is the API, and it takes the query** (2026-12-02). In the ancestor's call sites the
  `QuerySuspense` component is never used directly: every one goes through `querySuspenseComponent` +
  `suspendedComponent`. 1.x described the query by the *arguments* of `useClientQuery`; 2.0 takes a
  function of the props that *returns the query*, so a generated `useGetX`, a paginated hook or any
  `useQuery` feeds it, which the arguments could not (a paginated hook has no arguments tuple). It is
  one function, not a hook *and* an arguments builder, which is what Marco rejected on 2026-08-20; the
  data type still binds the query to the component, so a wrong transformer still does not compile.
- **The provider is optional.** The requirement the extraction started from: *"basterebbe aggiungere
  un Provider opzionale per customizzare determinate opzioni"*. A boundary with nothing above it works.
  A first draft made the provider mandatory and threw without it; that inverts the ask.
- **`Suspended` is the inline form**, for a query already in hand, and deliberately less: no page
  title, no `onDataChange`, no drop on unmount. Those belong to a component that owns its query.

## What does NOT go in here

- Any component that renders something visible. The views arrive through `QuerySuspenseProvider`.
- Any UI vocabulary. HTTP semantics reach the boundary only through the `classifyError` seam, which
  is what keeps "what a 404 means for this screen" out of the package.
- Anything client-specific in `invalidation` or `search`. Those work against a bare `QueryClient`
  and must stay that way: they are the pieces a non-Proedis frontend could adopt.
- Tables, lists, forms, selectors. They read these hooks from `@proedis/data-views` and `@proedis/form`;
  nothing here knows they exist.
- A *designed* default view. The built-in `Loader` and `ErrorView` exist so the package works
  unconfigured, and they are one element each with no class, no copy and no dependency. The moment a
  default acquires styling, consumers start styling around it instead of replacing it.
- Shorthand resolution. The ancestor's `emptyContent` also accepted a props object
  (`{ icon, title, subtitle }`) resolved through `EmptyContent.create()`. Turning props into an
  element is a design-system concern: the slot here takes a node.

## Structure

```
src/
  client/         # the provider, the default options, the query, mutation, paginated and infinite hooks
  invalidation/   # gated cache invalidation: no React rendering, no client, only a QueryClient
  search/         # useSearchQuery, a search typed into a field: React and a QueryClient, no client
  suspense/       # the query boundary: React and a UseQueryResult, still no UI
```

All four are published as subpath entry points (`proedisMetadata.exports`), so a consumer can take
the invalidation or the search half without pulling the client. `search` owns what every search typed
into a field gets wrong one at a time (the debounce, the last answer winning, "type more" through
`limit + 1`, nothing under `minChars`, the previous items kept while the next term travels, one retry on a
server or network error and none on a 4xx) and leaves the spinner to the component: it is what the `Combobox` of
`@proedis/ui/forms/combobox` takes its `items`, `searching`, `searchError`, `onRetry` and `hasMore`
from. Adding a fifth module means adding it there **and** to the rollup input, which the root config
derives from the same field.

## Invariants

Things that look improvable and are not.

- **`resolveQueryView` is a plain function over `{ status, data, error }`, not over a
  `UseQueryResult`.** That is what makes the branch order testable on literals and reusable outside
  React. It is also the one file in `suspense/` that stays generic over the error type.
- **The names are the ancestor's names.** `Loader`, `NotFound`, `emptyContent`, `Wrapper`,
  `ContentWrapper`, `Header`, `Footer`, `pageTitle`, `resetOnUnmount`, `onDataChange` are what the
  team types from memory. `ErrorView` is the only addition, because the ancestor hardcoded that view.
- **The query builder runs during render, first, and may call hooks.** A route layout calls
  `useParams()` before its query hook. It is called before every other hook of the built component so
  its own hooks keep their place whatever the options say; do not memoize it or move it out of render.
  `rules-of-hooks` accepts an anonymous function passed at module scope, so the call sites lint clean
  (verified on this repository's config, 2026-12-02).
- **`resetOnUnmount` is the key to drop, not a flag.** A `UseQueryResult` does not carry its key, so
  the builder can no longer find it; the caller names it, a generated `getXQueryKey(id)` or the prefix
  `getXQueryKey()`, through options written as a function of the props.
- **`Suspended` renders one module-scope component**, reading its children from the inner props. A
  component made from `children` at each render would be a new type each time, and React would
  remount the content on every render of the parent.
- **Every view slot is a `SuspenseViewNode`: an element, a component, or any node.** Elements are
  rendered as they are and never cloned: the caller already built them.
- **Declaring `emptyContent` flips `isEmpty` to the array check.** The ancestor's behaviour, and the
  reason a list needs one option instead of two. Without an empty view, `isEmpty` stays `false`: a
  consumer who has not thought about the empty state gets the content, never a blank screen.
- **The skeleton keeps the same element identity in every state.** Swapping wrappers between pending
  and success remounts the subtree and loses the scroll position: the exact flicker the component
  exists to prevent.
- **The skeleton and the aside slots receive the caller's props**, merged with `{ state, reload }`.
  Wrappers read the entity they frame; that is the most-used option in the ancestor.
- **`QuerySuspenseTitleTools` is widened by declaration merging, not by a generic.** A title
  resolver lives in an options object and cannot call a hook, so whatever it needs (a translation
  function, usually) is put in the config by the provider, which is inside React.
- **The error type is defaulted, not hardcoded.** Everything in `suspense/` reads
  `TError = RequestError`, so no call site ever writes it.
- **`debugErrors` is a config flag, not a bundler global.** The ancestor read
  `!import.meta.env.DEV` inline, which tied the file to Vite.
- **`useClientQuery` transforms in a `useMemo`, not in `select`.** `select` stays the caller's.
  The paginated and infinite hooks do use `select`, because their transformer describes the item
  inside an envelope; the infinite one keeps it stable with `useCallback`, or TanStack runs it on
  every render.
- **The infinite key ends with a mark** (`'infinite'`). The same endpoint read page by page holds one
  envelope, read as an infinite list it holds all of them: two shapes that must not share a cache
  entry. Last in the key, it leaves the endpoint's key a prefix, so invalidation still reaches it.
- **`ClientWithQueryProvider` wires the gate of `useRefetchPause`** on the client it builds, unless the
  app declared its own `refetchOnWindowFocus`. Only the provider can: the gate needs a getter of the
  client, and the client is created inside it. Before 2.0 the provider and the gate lived in two
  packages and the hook was inert under that provider.
- **Registry state is keyed by `QueryClient` in a `WeakMap`.** Module-level singletons were the
  original shape and they are wrong: two roots in one bundle share one queue.
- **`PauseGate.release` returns "was that the last holder?"**, which is what makes nesting safe.
- **`toInvalidateQueryFilters` casts both branches explicitly.** Narrowing a `ReadonlyArray` out of
  that union depends on the consumer's compiler configuration.
- **`useQuerySuspenseConfig` never throws and never returns a hole.** A missing provider is the
  supported case.
- **Defaults carry no copy.** The error view shows the error's own message; the loader shows nothing.
- **`reload` never rejects.** A failed refetch is already visible in the query state.

## Internal dependencies

`@proedis/utils` is a dependency (`mergeObjects`, `hasEqualHash`). The rest are peers:
`@proedis/react` for `useSyncedRef` / `useUnmountEffect`; `@proedis/react-client` for `useClient`,
`ClientProvider` and the `ClientTokens` type, in `client/`; `@proedis/client` for `RequestError` and
the request config; `class-transformer` for the transformers. `search/` and `invalidation/` import
nothing of the suite. The dependency runs one way, query on client: nothing in `react-client` imports
this package.

## Verification

No test runner in this package (only `@proedis/data-views` has one). What was run for 2.0 (2026-12-02):

- `tsc` and `eslint` on both packages, clean.
- A **usage file** compiled against `src`: a generated hook triple (`getXQueryKey`, `getXQueryArgs`,
  `useGetX`) with the import moved, the builder over a generated hook, over `useClientQuery` after a
  `useParams()`, over a paginated hook with a predicate `isEmpty`, over a list with `emptyContent`;
  options as a function of the props with `resetOnUnmount`; `Suspended` with a `Header`;
  `useSuspendedContext`; `useInfiniteClientQuery` flattened; `useClientMutation` with a key from the
  payload.
- A **negative file**, each case checked to fail for its own reason: a query of another type, a
  boolean `resetOnUnmount`, a `Suspended` child reading a field the data has not, an infinite page
  request carrying `_page`, a props object in a view slot.
- A **runtime probe in the browser**, through the platform's dev server against a fake client:
  pending inside the `Wrapper`, success transformed to instances, 404 to `NotFound`, 500 to the
  default error view, an empty list to `emptyContent`, `Suspended` inline, and the infinite hook
  over 23 items in pages of 10 (`_page` 1, 2, 3 with order, size and params, 23 rows, then
  `hasNextPage` false).

The 1.x verification (eight literal cases of `resolveQueryView`, the five views rendered through
`renderToStaticMarkup` in three provider configurations) covers code 2.0 did not touch. Under a static
render `@tanstack/react-query` answers an errored query with the optimistic result of the refetch it
would start, so a query holding an error and no data reads back as pending: render the engine, not
the builder, when checking states that way.
