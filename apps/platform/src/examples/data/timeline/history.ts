/* --------
 * The steps of the state of a vehicle, the latest first, shared by the examples
 * -------- */

export interface Step {
  readonly id: string;
  readonly state: string;
  readonly color: string;
  readonly kind: 'service' | 'repair' | 'stop' | 'new';
  readonly from: string;
  readonly to?: string;
  readonly by: { readonly name: string; readonly initials: string };
  readonly notes?: string;
}

export const STEPS: readonly Step[] = [
  {
    id   : 's4',
    state: 'In service',
    color: '#10B981',
    kind : 'service',
    from : '2026-12-09',
    by   : { name: 'Rossi Mario', initials: 'RM' }
  },
  {
    id   : 's3',
    state: 'Under repair',
    color: '#F59E0B',
    kind : 'repair',
    from : '2026-11-28',
    to   : '2026-12-08',
    by   : { name: 'Bianchi Laura', initials: 'BL' },
    notes: 'Hydraulic arm replaced at the Chieri workshop.'
  },
  {
    id   : 's2',
    state: 'In service',
    color: '#10B981',
    kind : 'service',
    from : '2026-03-02',
    to   : '2026-11-27',
    by   : { name: 'Rossi Mario', initials: 'RM' }
  },
  {
    id   : 's1',
    state: 'Registered',
    color: '#3B82F6',
    kind : 'new',
    from : '2026-02-15',
    to   : '2026-03-01',
    by   : { name: 'Verdi Paolo', initials: 'VP' },
    notes: 'Delivered by the dealer, waiting for the plates.'
  }
];

const DAY = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

/** The period of a step on one line: the caller formats, the timeline writes no date */
export function periodOf(step: Step): string {
  const from = DAY.format(new Date(step.from));

  return step.to ? `${from} – ${DAY.format(new Date(step.to))}` : `Since ${from}`;
}
