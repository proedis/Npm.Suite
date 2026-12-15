import { ROUNDS } from '../fixtures';

import type { Round } from '../fixtures';


const STATES: readonly Round['status'][] = [ 'planned', 'running', 'late', 'completed', 'cancelled' ];

/** A handful of rounds, one in every state and one more, enough for a table that is read rather than scrolled */
export const FEW_ROUNDS: readonly Round[] = [
  ...STATES.map((state) => ROUNDS.find((round) => round.status === state) as Round),
  ROUNDS.find((round) => round.status === 'planned' && round.id !== ROUNDS.find((first) => first.status === 'planned')?.id) as Round
];

/** What the operators wrote at the end of each round: one line, or a paragraph */
export const NOTES: readonly string[] = [
  'Planned.',
  'Two bins blocked by parked cars in Via Nizza, collected on the way back.',
  'Late start, the vehicle was in the workshop until nine.',
  'All stops collected. The container at the market was full and was emptied twice, once at the start of the round and again before noon.',
  'Cancelled: the road to the depot was closed for works.',
  'Planned.'
];
