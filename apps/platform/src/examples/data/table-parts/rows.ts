import { ROUNDS } from '../fixtures';

import type { Round } from '../fixtures';


const STATES: readonly Round['status'][] = [ 'planned', 'running', 'late', 'completed', 'cancelled' ];

/** A handful of rounds, one in every state and one more, enough for a table that is read rather than scrolled */
export const FEW_ROUNDS: readonly Round[] = [
  ...STATES.map((state) => ROUNDS.find((round) => round.status === state) as Round),
  ROUNDS.find((round) => round.status === 'planned' && round.id !== ROUNDS.find((first) => first.status === 'planned')?.id) as Round
];

export const STATUS_LABEL: Readonly<Record<Round['status'], string>> = {
  planned  : 'Planned',
  running  : 'Running',
  completed: 'Completed',
  late     : 'Late',
  cancelled: 'Cancelled'
};
