<div align="center">

# `@proedis/react-query`

**Everything a Proedis frontend asks the API through TanStack Query: the query, mutation, paginated
and infinite hooks over the client, a boundary that renders the five states of a query without knowing
what a spinner looks like, and invalidation that knows when to wait.** 🧩

[![npm](https://img.shields.io/npm/v/@proedis/react-query.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/react-query)
[![license](https://img.shields.io/npm/l/@proedis/react-query.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

Zero UI dependencies: no component library, no styling, no copy. The views are yours, the state
machine is ours. 🎛️

| | |
| --- | --- |
| **Provider** | `ClientWithQueryProvider`: the client of `@proedis/react-client` and a `QueryClient` wired to it |
| **Queries** | `useClientQuery`, `useClientMutation`, `usePaginatedClientQuery`, `useInfiniteClientQuery`: the key is the endpoint |
| **Defaults** | `createQueryClientDefaultOptions`, `defaultStructuralSharing`, `useQueryClientOptions` to swap them at runtime |
| **The boundary** | `querySuspenseComponent`: pairs a component with the query that feeds it. `Suspended`: the same, inline, for a query already in hand |
| **Render helpers** | `suspendedComponent`, `useSuspendedContext`, and `SuspendedContext` itself |
| **Configuration** | `QuerySuspenseProvider`, **optional**: replaces the built-in views with your own |
| **The engine** | `QuerySuspense`, and `resolveQueryView`: the branch order as a plain function |
| **Invalidation** | `useQueryInvalidation`, `InvalidationQueue`: deduped, batched, deferrable |
| **Gates** | `useInvalidationGate`, `useRefetchPause`, `refetchOnWindowFocusGate`, `PauseGate`, `isRefetchPaused` |
| **Search** | `useSearchQuery`: the results of a search typed into a field, debounced, last answer wins |
| **Escape hatches** | `useQuerySuspenseConfig`, the resolved configuration; `renderViewNode`, a view slot rendered the way the engine does |

Four entry points beyond the root, so a consumer takes only the part it uses:
`@proedis/react-query/client`, `/suspense`, `/invalidation` and `/search`.

## 📦 Installation

```bash
yarn add @proedis/react-query
```

Every dependency but one is a **peer**, and each must resolve to a single instance: two copies of
`@tanstack/react-query` in one bundle mean two caches, and a hook reading the one your provider did
not create.

| Peer | Range | Needed by |
| --- | --- | --- |
| `react` | `>=18.0.0 <20.0.0` | every entry point |
| `@tanstack/react-query` | `^5.0.0` | every entry point |
| `@proedis/react` | `^2.0.0` | `suspense`, `invalidation`, `search` |
| `@proedis/react-client` | `^5.0.0` | `client`: the client in context, and the type of its tokens |
| `@proedis/client` | `^3.0.0` | `client` and `suspense`: `RequestError` is the error type |
| `class-transformer` | `^0.5.1` | `client`: a `transformer` turns the payload into instances |

`@proedis/utils` comes as a dependency. The `invalidation` and `search` entry points need none of the
`@proedis/*` client packages: they work against any `QueryClient`.

## 🚀 Quick start

Mount the provider once, with your client:

```tsx
import { ClientWithQueryProvider } from '@proedis/react-query';

import { client } from './client';

export default function App() {
  return (
    <ClientWithQueryProvider client={client} suspense={<SplashScreen />}>
      <Routes />
    </ClientWithQueryProvider>
  );
}
```

Then pair a component with its query. `proedis scaffold hooks` writes the hook; a screen never writes
an `isPending` branch again:

```tsx
import { querySuspenseComponent, suspendedComponent } from '@proedis/react-query';

const ActivityDetailRender = suspendedComponent<ActivityCompleteDto, { id: string }>(
  (activity) => <ActivityPanel activity={activity} />
);

const ActivityDetail = querySuspenseComponent(
  ActivityDetailRender,
  (props) => useGetSingleActivity(props.id)
);

// <ActivityDetail id={activityId} />
```

Out of the box that renders an empty `role="status"` element while loading, the error's own message
inside a `role="alert"` when it fails, and a 404 as a missing entity. Which is enough to work, and
not enough to ship: when you want your own, and only then, mount the boundary's provider once next to
your UI kit.

```tsx
import { QuerySuspenseProvider } from '@proedis/react-query';

const AppQuerySuspense: React.FunctionComponent<React.PropsWithChildren> = ({ children }) => (
  <QuerySuspenseProvider
    config={{
      Loader      : () => <Center><Loader /></Center>,
      ErrorView   : ({ error, reload }) => <ErrorAlert error={error} onRetry={reload} />,
      NotFound    : <EmptyContent title={'Nessun Risultato'} />,
      AsideWrapper: ({ children: aside }) => <Box className={classes.asideComponent}>{aside}</Box>,

      debugErrors  : import.meta.env.DEV,
      onTitleChange: setPageTitle,
      defaultTitles: { pending: 'Caricamento…', error: 'Errore' }
    }}
  >
    {children}
  </QuerySuspenseProvider>
);
```

Every key is optional and merges over the defaults, so replacing one view leaves the others alone.

## 📖 API

### `client`

#### `ClientWithQueryProvider`

`ClientProvider` of `@proedis/react-client`, with a `QueryClient` around it whose default query
function sends every query through the client. It takes the props of `ClientProvider` and two more:
`queryClientConfig`, merged over the defaults, and `queryClientProviderComponent` to substitute the
provider component itself. Its props are exported as `ClientWithQueryProviderProps`.

⚠️ **Do not pass `queryClientConfig` as an inline literal.** The `QueryClient` is memoized on it, so
a fresh object on every render builds a fresh client and throws the whole cache away with it. Hoist
it to a module constant, or memoize it.

#### `useClientQuery(key, requestConfig?, options?)`

The query key array, joined with `/`, **is** the endpoint:

```ts
useClientQuery([ 'projects', 5 ]);                                // GET <baseUrl>/projects/5
useClientQuery([ 'projects' ], { params: { search: 'acme' } });   // GET <baseUrl>/projects?search=acme
```

`requestConfig` is a `ClientRequestConfig` minus `url` (`params`, `data`, `headers`, `timeout` and
so on) and it takes part in the query key, so two calls differing only by their params are two
cache entries. `options` is forwarded to `useQuery`, minus what this hook owns (`queryKey`, `queryFn`,
`meta`).

Declare a `transformer` and the response is run through `class-transformer`'s `plainToInstance`,
memoized on the data:

```ts
const { data } = useClientQuery<Project[]>([ 'projects' ], { transformer: Project });
```

⚠️ The request is performed by the **default `queryFn`** installed on the `QueryClient`, so these
hooks need a `QueryClient` that carries it. `ClientWithQueryProvider` does that for you; if you build
your own, feed it `createQueryClientDefaultOptions(client)`.

#### `useClientMutation(key, method, requestConfig?, options?)`

Same endpoint-from-key idea, with the method stated explicitly. Every argument except the options can
also be a **function of the payload**, for when the endpoint or the verb depends on what is being sent:

```ts
const save = useClientMutation<ProjectPayload, Project>(
  (project) => [ 'projects', project.id ],
  (project) => (project.id ? 'PATCH' : 'POST'),
  (project) => ({ data: project })
);

save.mutate({ id: 5, name: 'Acme' });
```

#### `usePaginatedClientQuery(key, pagination, requestConfig?, options?)`

```tsx
const { data } = usePaginatedClientQuery<Project>(
  [ 'projects' ],
  { _page: 1, _pageSize: 25, _orderBy: 'name' },
  { transformer: Project }
);

data?.data;              // Project[], the items of the page
data?.metadata;          // currentPage, hasNextPage, and the rest of the envelope
```

The `pagination` object is merged into the query string, and its three keys carry the underscore the
API expects: `_page`, `_pageSize`, `_orderBy`. The **transformer describes a single item**, not the
envelope: `PaginatedResponse<T>` stays generic, which is why nothing has to be generated per page
shape. `PaginatedRequest`, `PaginatedResponse` and `PaginatedResponseMetadata` are exported with it.

#### `useInfiniteClientQuery(key, page, requestConfig?, options?)`

The same endpoint, read one page after the other, for a list that loads more as it scrolls:

```tsx
const activities = useInfiniteClientQuery<Activity>(
  [ 'activities' ],
  { _orderBy: '-date', _pageSize: 50 },
  { transformer: Activity, params: { state: 'open' } }
);

const rows = activities.data?.pages.flatMap((page) => page.data) ?? [];

// activities.fetchNextPage(), activities.hasNextPage, activities.isFetchingNextPage
```

`page` carries the order and the size, which every page shares; the page number belongs to the hook,
which starts at 1 and asks for the next one while the metadata says `hasNextPage`. Changing the order,
the size or the params changes the key, so the list starts again from its first page. Each page is the
envelope the endpoint answered with, its items transformed. The key ends with a mark of its own, so the
same endpoint read page by page and read as an infinite list are two cache entries, while invalidating
the endpoint's key still reaches both.

#### `useQueryClientOptions()`

Returns `setDefaultOptions(overrides?)`, which merges your overrides over the defaults and hands
back the function that restores what was there before: for a screen that needs, say, a longer
`staleTime` only while it is mounted.

```ts
const { setDefaultOptions } = useQueryClientOptions();

React.useEffect(() => setDefaultOptions({ queries: { staleTime: 60_000 } }), [ setDefaultOptions ]);
```

#### What the defaults actually do

`createQueryClientDefaultOptions(client)` sets `refetchOnMount`, `refetchOnReconnect` and
`refetchOnWindowFocus`, installs the `queryFn` that routes through the client, and replaces
TanStack's structural sharing with `defaultStructuralSharing`.

That last one is the interesting part: `replaceEqualDeep` walks the whole payload on every refetch,
which on a large list is the expensive part of a request that changed nothing. The replacement
compares hashes first and returns the *previous* object when they match, so an unchanged response
costs one hash instead of a full deep walk, and, keeping the old reference, re-renders nothing.
Arrays longer than 1 000 entries skip the hash and go straight to `replaceEqualDeep`, where walking
is cheaper than hashing.

### `suspense`

#### `querySuspenseComponent(Component, useSuspendedQuery, options?)`

The second argument is the query itself, built from the props: a generated `useGetX`,
`useClientQuery`, `usePaginatedClientQuery`, any hook returning a `UseQueryResult`.

```tsx
const ActivityDetail = querySuspenseComponent(
  ActivityDetailRender,
  (props) => useGetSingleActivity(props.id),
  (props) => ({
    pageTitle     : { success: ({ data }) => data.name },
    resetOnUnmount: getSingleActivityQueryKey(props.id)
  })
);

const ActivityVehiclesList = querySuspenseComponent(
  ActivityVehiclesListContent,
  ({ activity }) => useClientQuery<ActivityVehicleBaseDto[]>(
    [ 'activity-vehicles' ],
    { transformer: ActivityVehicleBaseDto, params: { parentId: activity.id } }
  ),
  { emptyContent: <EmptyContent.EmptyListDefault /> }
);
```

The data type of the query has to be the one the component renders: a wrong hook, or a
`transformer` that does not produce what the component expects, does not compile.

The builder runs **during render**, as the first hook of the component, so it calls the query hook
directly and may call others before it: a route layout reading `useParams()` is a supported pattern.
The same hooks, in the same order, at every render.

`options` is an object, or a function of the props when an option needs them. `resetOnUnmount` takes
the key to drop when the component unmounts: a generated `getXQueryKey(id)` for the one entity,
`getXQueryKey()` for the whole resource, which is a prefix of every key below it.

#### `Suspended`

The boundary inline, for a query already in hand:

```tsx
const activity = useGetSingleActivity(id);

return (
  <Suspended query={activity} NotFound={<ActivityMissing />}>
    {(data, { reload }) => <ActivityCard activity={data} onRefresh={reload} />}
  </Suspended>
);
```

Same views, same skeleton, same provider. What it does not do, and the builder does: the page title,
`onDataChange`, and dropping the query on unmount. Those belong to a component that owns its query;
here the query belongs to the caller.

#### The five views

| Slot | Rendered when | When unset |
| --- | --- | --- |
| `Loader` | the query has no data yet | an empty `<span role="status" aria-busy>` |
| `ErrorView` | the query failed | `<div role="alert">` with the error's message |
| `NotFound` | `classifyError` returned `'notFound'` | falls back to `ErrorView` |
| `emptyContent` | the data is empty | the content renders anyway |
| | otherwise | the component, or the children of `Suspended` |

The two defaults are one element each, with no class, no copy and no dependency: enough for the
boundary to work unconfigured, and deliberately too plain to be mistaken for a design.
`DEFAULT_QUERY_SUSPENSE_CONFIG` and `classifyRequestError` are exported, so a provider can extend a
default instead of replacing it.

Every slot accepts an **element, a component, or any renderable node**, in the config and as a
per-instance override:

```tsx
emptyContent={<EmptyContent.EmptyThreadDefault />}          // an element, rendered as it is
emptyContent={({ reload }) => <Retry onClick={reload} />}   // a component, given the view props
```

A component form receives `{ error, reload, state }`: the whole query result, not only the error,
so a view can tell a first failure from a failed refetch.

Declaring `emptyContent` is the shorthand for *"this query returns a list"*: `isEmpty` defaults to
the built-in check (an array with no elements) as soon as it is present. Any other shape takes a
predicate: `isEmpty: (page) => !page.data.length`.

`classifyError` defaults to `statusCode === 404` → `'notFound'`, which the package can afford
because the error type is the client's. Override it for an endpoint that answers 403 for "you may
not see this one", or 200 with an empty envelope.

`debugErrors` forces every error through the error view: a "not found" view hides the response that
produced it, and during development the response is the interesting part. It is a config flag, not a
bundler global, so it also works under Node.

#### The skeleton

`Wrapper`, `ContentWrapper`, `Header` and `Footer` are rendered in **every** state, and their
element identity stays stable across the five: the panel and its header do not remount when the
content swaps from loader to data, so nothing jumps and no scroll position is lost.

Each of them receives the caller's own props merged with `{ state, reload }`, which is what lets a
wrapper read the entity it is framing:

```tsx
{
  Wrapper: ({ children, activity, state }) => (
    <Panel header={activity.name} loading={state.isFetching}>{children}</Panel>
  )
}
```

`AsideWrapper`, in the config, wraps `Header`, `Footer` and the error view: the seam for the
spacing a design system puts around the parts that sit beside the content.

#### Page title

```ts
{ pageTitle: { success: ({ data }) => data.name, pending: 'Caricamento…' } }
```

Resolvers are declared in an options object, outside the render of a hook, so they cannot translate
themselves. Whatever they need arrives through `titleTools` in the config, typed by declaration
merging, the same pattern `@proedis/react-client` uses for `ContextClientOverride`:

```ts
declare module '@proedis/react-query' {
  interface QuerySuspenseTitleTools {
    t: TranslationFunction;
  }
}

// in the provider, which is inside React:
titleTools: { t }

// at the call site:
{ pageTitle: { success: ({ data, t }) => `${t('PAGE.ACTIVITY')} ${data.name}` } }
```

#### Reading the data further down

```tsx
const ActivityName: React.FunctionComponent = () => {
  const [ activity ] = useSuspendedContext<ActivityCompleteDto>();
  return <span>{activity.name}</span>;
};
```

#### The engine, and the pure part

`QuerySuspense` is the component both the builder and `Suspended` render. `resolveQueryView(state,
options)` is the branch order alone: a plain function over `{ status, data, error }`, testable on
object literals and reusable outside React.

### `invalidation`

| Export | What it does |
| --- | --- |
| `useQueryInvalidation(queries, options)` | A stable invalidator. `queries` is a list or a builder over the call context |
| `InvalidationQueue` | `enqueue` / `flush` / `isPaused` / `clear`, keyed per `QueryClient` |
| `useInvalidationGate(lock)` | Defers invalidation while `lock` is true, flushes when the last holder releases |
| `useRefetchPause(lock)` | Suppresses window-focus refetch for the queries already in cache on mount |
| `refetchOnWindowFocusGate(getQueryClient)` | The `QueryClient` option that makes the above effective |
| `PauseGate` | The counting lock underneath both gates |

```tsx
const invalidateUsers = useQueryInvalidation([ [ 'users' ], { queryKey: [ 'users', 'count' ], exact: true } ]);
const invalidateOne = useQueryInvalidation<UserDto>(user => ([ [ 'users', user.id ] ]));
```

A bare key is a **prefix** filter, which is why a generated `getXQueryKey()` called with no argument
is the right thing to invalidate a whole resource. Filters dedupe on key + `exact`, so the
same key coming from three mutations in one tick costs one invalidation, and the whole set runs
inside a single `notifyManager.batch`: one render pass, not one per key.

The gates exist for one screen: a modal open over a list. Without them every mutation inside it
refetches the list underneath, rows move while the user is still typing, and coming back from
another window reorders everything. `useInvalidationGate(open)` collapses those refetches into one,
fired when the modal is gone; `useRefetchPause(open)` freezes what was already on screen while
leaving the modal's own queries live.

### `search`

```tsx
const [ term, setTerm ] = React.useState('');

const search = useSearchQuery({
  term,
  queryKey: (term, limit) => [ 'contracts', 'search', term, limit ],
  queryFn : ({ term, limit, signal }) => client.request<Contract[]>({ url: 'contracts', params: { term, limit } }, signal)
});

// search.items, search.hasMore, search.status, search.settledTerm, search.isPending, search.retry(), search.flush()
```

What every search typed into a field needs, and gets wrong one at a time:

| Rule | How |
| --- | --- |
| Debounce | the trimmed term settles after `debounceMs` (250) |
| Last answer wins | the term is in the key and the previous request is aborted through `signal` |
| "Type more" | `queryFn` receives `limit + 1`; `items` holds `limit`, `hasMore` says whether there was one more |
| Nothing under `minChars` (2) | `status` is `idle` and no request leaves |
| The list does not empty at every key | the previous items stay while the next term travels |
| Retry | once on a server error or the network, never on a 4xx |
| A scanner's Enter | `settledTerm` says which term the items answer; `flush()` ends the debounce now |

It pairs with `Combobox` of `@proedis/ui/forms/combobox`, which takes `items`, `searching`,
`searchError`, `onRetry` and `hasMore` from it, plus `resultsFor` and `onFlush` on the single field,
the only one with a scanner's Enter. When to show a spinner is the component's decision, not the
hook's.

## ⚠️ Requirements

One thing is inert without wiring, and it fails silently:

**`useRefetchPause` needs the client option.** Nothing in `@tanstack/react-query` consults the gates
on its own. `ClientWithQueryProvider` wires it on the `QueryClient` it builds, unless your
`queryClientConfig` declares a `refetchOnWindowFocus` of its own. A `QueryClient` you build yourself
needs it by hand:

```ts
const queryClient: QueryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: refetchOnWindowFocusGate(() => queryClient) } }
});
```

State is keyed by `QueryClient` in a `WeakMap`, not held in module scope: two roots mounted side by
side never share a queue, and a test that builds a client per case leaks nothing.

## 🔀 Migrating to 2.0

2.0 makes this the package of everything that goes through TanStack Query: the hooks that lived in
`@proedis/react-client` moved here, and the boundary takes the query instead of its arguments.

**1. Update the two packages together.** `@proedis/react-client` 5.0 no longer exports the query
hooks, and this package asks for it as a peer.

**2. Move the imports.** The names and the signatures are the same; only the package changes.

| Was, in `@proedis/react-client` | Is now, in `@proedis/react-query` |
| --- | --- |
| `useClientQuery`, `useClientMutation` | same names |
| `usePaginatedClientQuery`, `PaginatedRequest`, `PaginatedResponse`, `PaginatedResponseMetadata` | same names |
| `ClientWithQueryProvider`, `ClientWithQueryProviderProps` | same names |
| `useQueryClientOptions`, `createQueryClientDefaultOptions`, `defaultStructuralSharing` | same names |

Generated hooks import from here once regenerated with the matching `@proedis/cli`.

**3. Hand the boundary the query, not its arguments.**

| Was | Is now |
| --- | --- |
| `querySuspenseComponent(C, (props) => getXQueryArgs(props.id))` | `querySuspenseComponent(C, (props) => useGetX(props.id))` |
| `querySuspenseComponent(C, (props) => [ key, config ])` | `querySuspenseComponent(C, (props) => useClientQuery(key, config))` |
| arguments that were a constant tuple | a function returning the hook: `() => useClientQuery(key, config)` |
| `resetOnUnmount: true`, dropping the key that was queried | `resetOnUnmount: getXQueryKey(id)`: the key itself, as an option built from the props when it needs them |
| `queryKey` option, to drop something wider | gone: `resetOnUnmount` takes the wider key directly |
| `resetOnUnmount` as a prop of the built component | gone: declare it in the options |

Everything else of the boundary is unchanged: the views, the skeleton, the provider, `pageTitle`,
`onDataChange`, `suspendedComponent`, `useSuspendedContext`.

**4. New in 2.0**, nothing to migrate: `useInfiniteClientQuery`, `Suspended`, the `client` entry
point, and `ClientWithQueryProvider` wiring the gate of `useRefetchPause` on its own. A
`refetchOnWindowFocusGate` passed through `queryClientConfig` can go: it could not reach that
provider's client anyway.

## 🤝 Compatibility

| | |
| --- | --- |
| React | `>=18.0.0 <20.0.0` |
| `@tanstack/react-query` | `^5.0.0` |
| `@proedis/react` | `^2.1.1` |
| `@proedis/react-client` / `@proedis/client` | `^5.0.0` / `^3.0.2` |
| `class-transformer` | `^0.5.1` |
| TypeScript | `>=5.2.0`, the suite floor: the emitted declarations are compiled against it |
| Runtime | ES2022, Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The `@proedis/*` ranges are **reflected from this repository at build time**, so they move with
every version cascade. The published `package.json` is the authority.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
