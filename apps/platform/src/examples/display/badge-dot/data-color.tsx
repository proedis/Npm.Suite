import * as React from 'react';

import { BadgeDot } from '@proedis/ui/display/badge-dot';
import { Cluster, Stack } from '@proedis/ui/layout';


/** The states of a report as an application saves them, each with the colour a user chose */
const STATES: readonly { color: string; name: string }[] = [
  { color: '#3B82F6', name: 'Open' },
  { color: '#F97316', name: 'In progress' },
  { color: '#FACC15', name: 'On hold' },
  { color: '#22C55E', name: 'Closed' },
  { color: '#EF4444', name: 'Cancelled' }
];


export default function Example(): React.ReactNode {
  return (
    <Stack gap={'sm'}>
      {STATES.map(({ color, name }) => (
        <Cluster key={name} gap={'sm'} align={'center'}>
          <BadgeDot color={color} size={'md'} pulse={name === 'In progress'} />
          <span className={'text-sm'}>{name}</span>
        </Cluster>
      ))}
    </Stack>
  );
}
