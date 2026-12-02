import * as React from 'react';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import type { DefaultOptions, QueryClientConfig, QueryClientProviderProps } from '@tanstack/react-query';

import { mergeObjects } from '@proedis/utils';
import { ClientProvider } from '@proedis/react-client';

import type { ClientProviderProps } from '@proedis/react-client';

import { refetchOnWindowFocusGate } from '../invalidation/refetch-gate';

import { createQueryClientDefaultOptions } from './createQueryClientDefaultOptions';


/* --------
 * Props Definition
 * -------- */
export interface ClientWithQueryProviderProps extends ClientProviderProps {
  /** Replace the `QueryClientProvider`, for an app that wraps it in its own */
  queryClientProviderComponent?: React.ComponentType<QueryClientProviderProps>;

  /** Configuration merged over the defaults the provider builds from the client */
  queryClientConfig?: Partial<QueryClientConfig>;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The client and a `QueryClient` wired to it, in one provider.
 *
 * The `QueryClient` gets a default query function that sends every query through the client, which
 * is what lets `useClientQuery` describe a request by its key alone. It is rebuilt only when the client
 * or the configuration changes, so pass a stable `queryClientConfig`.
 */
export function ClientWithQueryProvider(props: React.PropsWithChildren<ClientWithQueryProviderProps>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,

    client,
    queryClientConfig           : userDefinedQueryClientConfig,
    queryClientProviderComponent: UserDefinedQueryClientProviderComponent,

    ...clientProviderProps
  } = props;


  // ----
  // Memoized Data
  // ----
  const queryClient = React.useMemo(
    () => {
      const built = new QueryClient(mergeObjects<QueryClientConfig>(
        { defaultOptions: createQueryClientDefaultOptions(client) },
        userDefinedQueryClientConfig || {}
      ));

      /**
       * The gate of `useRefetchPause`, wired to the client just built, which only the provider can do:
       * without it the hook is inert. Without a pause the gate answers `true`, the default it replaces.
       * An app that declared its own `refetchOnWindowFocus` keeps it.
       */
      if (userDefinedQueryClientConfig?.defaultOptions?.queries?.refetchOnWindowFocus === undefined) {
        const defaultOptions: DefaultOptions = built.getDefaultOptions();

        built.setDefaultOptions({
          ...defaultOptions,
          queries: { ...defaultOptions.queries, refetchOnWindowFocus: refetchOnWindowFocusGate(() => built) }
        });
      }

      return built;
    },
    [ client, userDefinedQueryClientConfig ]
  );

  const QueryClientProviderComponent = UserDefinedQueryClientProviderComponent ?? QueryClientProvider;


  // ----
  // Component Render
  // ----
  return (
    <ClientProvider client={client} {...clientProviderProps}>
      <QueryClientProviderComponent client={queryClient}>
        {children}
      </QueryClientProviderComponent>
    </ClientProvider>
  );

}

ClientWithQueryProvider.displayName = 'ClientWithQueryProvider';
