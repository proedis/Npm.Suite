import type { AvatarIdentity } from '../../display/person/Person';

import type { ThreadPerson } from './threadModel';


/** The identity an `Avatar` takes, without the id: spread onto the avatar it would become an `id` of the DOM */
export function identityOf(person: ThreadPerson): AvatarIdentity {
  const { id, ...identity } = person;

  return identity;
}
