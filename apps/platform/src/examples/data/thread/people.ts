import type { ThreadMessage, ThreadPerson } from '@proedis/ui/data/thread';
import { mentionToken } from '@proedis/ui/display/markdown';


export const ME: ThreadPerson = { id: 'u1', kind: 'person', name: 'Marco Bianchi', initials: 'MB', current: true };

export const PEOPLE: readonly ThreadPerson[] = [
  ME,
  { id: 'u2', kind: 'person', name: 'Giulia Ferraris', initials: 'GF' },
  { id: 'u3', kind: 'person', name: 'Luca De Santis', initials: 'LD' },
  { id: 'u4', kind: 'person', name: 'Sara Conti', initials: 'SC' },
  { id: 'u5', kind: 'person', name: 'Ángel Núñez', initials: 'AN' }
];

const [ , GIULIA, LUCA, SARA ] = PEOPLE;

/** An instant a number of days and minutes before now, so the days of the example read "Yesterday" and "Today" */
function ago(days: number, hours: number, minutes: number): string {
  const date = new Date();

  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);

  return date.toISOString();
}

/** The comments of round 14, two days of them */
export const MESSAGES: readonly ThreadMessage[] = [
  {
    id       : 'm1',
    author   : GIULIA,
    createdAt: ago(1, 16, 5),
    text     : 'Round **14** ended at 21:40, with two bins left at *Via Roma 12*: the gate was closed.'
  },
  {
    id       : 'm2',
    author   : GIULIA,
    createdAt: ago(1, 16, 12),
    text     : `${mentionToken('Luca De Santis')} can you call the building manager tomorrow morning?`,
    replies  : [
      { id: 'm2r1', author: LUCA, createdAt: ago(1, 17, 2), text: 'Sure, first thing at 8:00.' },
      { id: 'm2r2', author: GIULIA, createdAt: ago(1, 17, 10), text: 'Thanks!' }
    ]
  },
  {
    id         : 'm3',
    author     : LUCA,
    createdAt  : ago(0, 8, 20),
    editedAt   : ago(0, 8, 31),
    text       : 'Called: the gate is open from **7:00**. The bins move to round 15:\n\n- [x] FG-482\n- [ ] FG-517',
    attachments: [
      { id: 'a1', name: 'gate-photo.jpg', meta: 'JPG · 1.2 MB', status: 'done' }
    ]
  },
  {
    id       : 'm4',
    author   : LUCA,
    createdAt: ago(0, 8, 34),
    text     : 'The photo shows the new opening hours on the gate.'
  },
  {
    id       : 'm5',
    author   : SARA,
    createdAt: ago(0, 9, 2),
    text     : `Planned on round 15, ${mentionToken('Giulia Ferraris')}.`
  }
];
