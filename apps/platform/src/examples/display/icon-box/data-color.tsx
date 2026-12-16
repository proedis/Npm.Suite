import * as React from 'react';

import { Bus, Car, Forklift, Recycle, Tractor, Truck, Wrench } from 'lucide-react';

import { IconBox } from '@proedis/ui/display/icon-box';
import { Stack } from '@proedis/ui/layout';

import type { ToneFill } from '@proedis/ui/core';


/** Types of vehicle as an application saves them: a name, an icon and a colour chosen by a user */
const TYPES: readonly { color: string | null; icon: React.ReactNode }[] = [
  { color: '#3B82F6', icon: <Truck /> },
  { color: '#22C55E', icon: <Recycle /> },
  { color: '#FACC15', icon: <Tractor /> },
  { color: '#EC4899', icon: <Car /> },
  { color: '#1E3A8A', icon: <Bus /> },
  { color: '#E5E7EB', icon: <Forklift /> },
  { color: null, icon: <Wrench /> }
];

const FILLS: readonly ToneFill[] = [ 'soft', 'solid', 'subtle' ];


export default function Example(): React.ReactNode {
  return (
    <Stack gap={3}>
      <Stack direction={'horizontal'} align={'center'} gap={3}>
        <span className={'w-12'} />
        {TYPES.map(({ color }) => (
          <span key={color ?? 'none'} className={'w-10 text-center font-mono text-2xs text-muted-foreground'}>
            {color ?? 'null'}
          </span>
        ))}
      </Stack>
      {FILLS.map((fill) => (
        <Stack key={fill} direction={'horizontal'} align={'center'} gap={3}>
          <span className={'w-12 font-mono text-xs text-muted-foreground'}>{fill}</span>
          {TYPES.map(({ color, icon }) => (
            <IconBox key={color ?? 'none'} fill={fill} color={color}>{icon}</IconBox>
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
