/** The stops of a round, made up from its code: enough for a detail and for the rows under a round */
export interface Stop {
  readonly id: string;
  readonly address: string;
  readonly bins: number;
}

const STREETS = [ 'Via Nizza', 'Corso Dante', 'Piazza Bengasi', 'Via Madama Cristina', 'Corso Unione Sovietica' ] as const;

export function stopsOf(code: string): readonly Stop[] {
  const seed = Number(code.replace(/\D/g, '')) % 3;

  return STREETS.slice(0, 3 + seed).map((street, index) => ({
    id     : `${code}-${index}`,
    address: `${street} ${(index + 1) * 7}`,
    bins   : ((index + seed) % 4) + 1
  }));
}
