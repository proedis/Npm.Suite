import * as React from 'react';

import { Timeline } from '@proedis/ui/data/timeline';
import { Avatar } from '@proedis/ui/display/person';


const ENTRIES = [
  { id: 'a3', who: { name: 'Bianchi Laura', initials: 'BL' }, what: 'Closed the report', when: '2026-12-17T10:42:00Z', text: '10:42' },
  { id: 'a2', who: { name: 'Rossi Mario', initials: 'RM' }, what: 'Attached two photos', when: '2026-12-17T09:15:00Z', text: '09:15' },
  { id: 'a1', who: { name: 'Verdi Paolo', initials: 'VP' }, what: 'Opened the report', when: '2026-12-16T17:03:00Z', text: 'Yesterday, 17:03' }
] as const;


/** A log of who did what: the mark is the avatar of the person, and the dots give way to it */
export default function Example(): React.ReactNode {
  return (
    <Timeline aria-label={'Activity on report 1042'} className={'w-full max-w-md'}>
      {ENTRIES.map((entry) => (
        <Timeline.Event key={entry.id} marker={<Avatar kind={'person'} {...entry.who} size={32} decorative />}>
          <Timeline.Title>{`${entry.who.name} · ${entry.what}`}</Timeline.Title>
          <Timeline.Meta>
            <Timeline.Time dateTime={entry.when}>{entry.text}</Timeline.Time>
          </Timeline.Meta>
        </Timeline.Event>
      ))}
    </Timeline>
  );
}
