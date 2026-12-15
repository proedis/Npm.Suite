<div align="center">

# `@proedis/react-client`

**`@proedis/client` in React: the client in context, and its state, storage and tokens as hooks that
re-render when they change.** ⚛️

[![npm](https://img.shields.io/npm/v/@proedis/react-client.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/react-client)
[![license](https://img.shields.io/npm/l/@proedis/react-client.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

| Export | Does |
| --- | --- |
| `ClientProvider` | puts a client in context, optionally holding the tree back until it is ready |
| `useClient` | the client itself |
| `useClientState` | the auth state, re-rendering on every change |
| `useClientStorage` | the persisted storage, and its setter |
| `useClientToken` | one token's specification, as it changes |
| `ContextClientOverride` | the interface you augment once, so every hook resolves to your client |

Querying the API is not here any more: `useClientQuery`, `useClientMutation`, the paginated and
infinite hooks and `ClientWithQueryProvider` live in
[`@proedis/react-query`](https://www.npmjs.com/package/@proedis/react-query), together with everything
else that goes through TanStack Query. See [Migrating to 5.0](#-migrating-to-50).

## 📦 Installation

```bash
yarn add @proedis/react-client
```

`@proedis/client`, `@proedis/react` and `react` are **peers**: they are the packages your application
already owns, and a second copy of the client would mean a second auth state nobody logs into.

## 🚀 Quick start

```tsx
import { ClientProvider, useClientState } from '@proedis/react-client';

import { client } from './client';

function Greeting() {
  const state = useClientState();

  return <span>{state.hasAuth ? state.userData.displayName : 'Hello'}</span>;
}

export default function App() {
  return (
    <ClientProvider client={client} suspense={<SplashScreen />}>
      <Greeting />
    </ClientProvider>
  );
}
```

An application that also queries the API mounts `ClientWithQueryProvider` from `@proedis/react-query`
instead: it renders this provider inside, with a `QueryClient` wired to the client around it.

### 🪄 Type it once, globally

Rather than threading three generics through every call site, augment `ContextClientOverride` with
your own client and the whole surface resolves to it:

```ts
declare module '@proedis/react-client' {
  export interface ContextClientOverride {
    client: typeof client;
  }
}
```

From then on `useClient()` returns *your* client, `useClientState()` carries your user data,
`useClientStorage()` your stored shape, and `useClientToken()` only accepts the token names you
actually declared. The hooks of `@proedis/react-query` read the same augmentation, so their request
configs know your tokens too. Without it everything degrades to `Client<any, any, any>`: it still works,
it just stops helping.

## 📖 API

### 🧭 `ClientProvider`

```tsx
<ClientProvider client={client} suspense={<Splash />} renderEvenIfUnready={false}>
```

| Prop | Default | Does |
| --- | --- | --- |
| `client` | | the client to publish in context |
| `suspense` | | rendered *instead of* the children while the client is not ready |
| `renderEvenIfUnready` | `false` | render the children immediately, without waiting |

Its props are exported as `ClientProviderProps`.

### 🔗 Reading the client

```ts
const client = useClient();                        // the client itself
const state = useClientState();                    // { isReady, isLoaded } & auth state
const [ storage, setStorage ] = useClientStorage();
const refreshToken = useClientToken('refreshToken');
```

All four are backed by the same private bridge over the client's rxjs subjects: they read the
current value on mount and re-render on every emission, dropping the subscription on unmount.

`useClientState()` returns a **discriminated union on `hasAuth`**, so the narrowing is the point:
`userData` is `null` until it is not.

```ts
const state = useClientState();

if (state.hasAuth) {
  console.log(state.userData.displayName);   // userData is your AccountData here
}
```

`setStorage(key, value)` takes either a value or an updater (`setStorage('theme', c => c === 'dark'
? 'light' : 'dark')`) and returns the promise of the persist.

## 🔀 Migrating to 5.0

Everything that went through TanStack Query moved to `@proedis/react-query` 2.0, unchanged in
signature: the import path is what changes. Its README has the full guide.

| Was, in `@proedis/react-client` | Is now |
| --- | --- |
| `useClientQuery`, `useClientMutation` | `@proedis/react-query` |
| `usePaginatedClientQuery`, `PaginatedRequest`, `PaginatedResponse`, `PaginatedResponseMetadata` | `@proedis/react-query` |
| `ClientWithQueryProvider`, `ClientWithQueryProviderProps` | `@proedis/react-query` |
| `useQueryClientOptions`, `createQueryClientDefaultOptions`, `defaultStructuralSharing` | `@proedis/react-query` |
| peers `@tanstack/react-query`, `class-transformer`, `reflect-metadata` | not needed here any more; `@proedis/react-query` asks for the first two |
| dependency `@proedis/utils` | dropped, nothing here uses it |

`ClientProvider`, the four reading hooks and `ContextClientOverride` are untouched.

## 🤝 Compatibility

| Requirement | Range |
| --- | --- |
| `react` | `>=18.0.0 <20.0.0` |
| `@proedis/client` | `^3.0.2` |
| `@proedis/react` | `^2.1.1` |
| `typescript` | `>=5.2.0` |
| Runtime | ES2022, roughly Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The two `@proedis/*` ranges are **reflected from this repository at build time**, so they move
with every version cascade. The published `package.json` is the authority; the table states what the
latest release carries.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
