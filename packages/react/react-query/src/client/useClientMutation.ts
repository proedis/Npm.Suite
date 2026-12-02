import { useMutation } from '@tanstack/react-query';

import type { UseMutationOptions, UseMutationResult } from '@tanstack/react-query';

import { useClient } from '@proedis/react-client';

import type { ClientRequestConfig, RequestError } from '@proedis/client';
import type { ClientTokens } from '@proedis/react-client';


/* --------
 * Public Types
 * -------- */
type MutationMethod<R> = ClientRequestConfig<ClientTokens, R>['method'];

export type ClientMutationOptions<D, R> = Omit<UseMutationOptions<R, RequestError, D>, 'mutationKey' | 'mutationFn'>;


/* --------
 * Hook Definition
 * -------- */

/**
 * Send data to an endpoint through the client in context.
 *
 * The key, the method and the request config can each be a function of the data being sent, which
 * is how one mutation updates the entity whose id travels in the payload.
 *
 * ```ts
 * const update = useClientMutation<ProjectDto, ProjectDto>(
 *   (project) => [ 'projects', project.id ],
 *   'PUT',
 *   (project) => ({ data: project, transformer: ProjectDto })
 * );
 * ```
 *
 * @param key The parts of the url, or a function of the data returning them
 * @param method The http method, or a function of the data returning it
 * @param requestConfig A function of the data returning the rest of the request config
 * @param options Options forwarded to `useMutation`
 */
export function useClientMutation<D, R = unknown>(
  key: (string | number)[] | ((data: D) => (string | number)[]),
  method: MutationMethod<R> | ((data: D) => MutationMethod<R>),
  requestConfig?: (data: D) => Omit<ClientRequestConfig<ClientTokens, R>, 'url' | 'method'>,
  options?: ClientMutationOptions<D, R>
): UseMutationResult<R, RequestError, D> {

  // ----
  // Internal Hooks
  // ----
  const client = useClient();


  // ----
  // Mutation
  // ----
  return useMutation<R, RequestError, D>({
    ...options,
    mutationFn: (data) => client.request<R>({
      ...(typeof requestConfig === 'function' ? requestConfig(data) : {}),
      url   : (typeof key === 'function' ? key(data) : key).join('/'),
      method: typeof method === 'function' ? method(data) : method
    })
  });

}
