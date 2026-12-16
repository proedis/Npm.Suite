import * as React from 'react';

import { Badge } from '@proedis/ui/display/badge';
import { Stack } from '@proedis/ui/layout';

import type { ToneFill } from '@proedis/ui/core';


/** The states of a report as an application saves them: a name and a colour chosen by a user */
const STATES: readonly { color: string | null; name: string }[] = [
  { color: '#3B82F6', name: 'Open' },
  { color: '#F97316', name: 'In progress' },
  { color: '#FACC15', name: 'On hold' },
  { color: '#22C55E', name: 'Closed' },
  { color: '#EF4444', name: 'Cancelled' },
  { color: '#E5E7EB', name: 'Draft' },
  { color: null, name: 'No colour' }
];

const FILLS: readonly ToneFill[] = [ 'soft', 'solid', 'subtle' ];


export default function Example(): React.ReactNode {
  return (
    <Stack gap={3}>
      {STATES.map(({ color, name }) => (
        <Stack key={name} direction={'horizontal'} align={'center'} gap={4}>
          <span className={'w-24 font-mono text-xs text-muted-foreground'}>{color ?? 'null'}</span>
          {FILLS.map((fill) => (
            <Stack gap={0} key={fill} direction={'horizontal'} className={'w-28'}>
              <Badge fill={fill} color={color} dot={fill === 'subtle'}>{name}</Badge>
            </Stack>
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
