import * as React from 'react';

import { IconBox } from '@proedis/ui/display/icon-box';
import { Stack } from '@proedis/ui/layout';

import type { ToneFill } from '@proedis/ui/core';
import type { IconBoxSize } from '@proedis/ui/display/icon-box';


/** Types with no icon, as an application saves them: a code and, maybe, a colour chosen by a user */
const TYPES: readonly { code: string; color: string | null }[] = [
  { code: 'DEV-UOT', color: '#3B82F6' },
  { code: 'MAN-STR', color: '#22C55E' },
  { code: 'WKS-OFF', color: '#FACC15' },
  { code: 'RIC-EXT', color: '#EC4899' },
  { code: 'NOL-BUS', color: '#1E3A8A' },
  { code: 'MAG-INT', color: '#E5E7EB' },
  { code: 'ALT-GEN', color: null }
];

const FILLS: readonly ToneFill[] = [ 'soft', 'solid', 'subtle' ];

const SIZES: readonly IconBoxSize[] = [ 'xs', 'sm', 'md', 'lg', 'xl', '2xl' ];


export default function Example(): React.ReactNode {
  return (
    <Stack gap={6}>
      <Stack gap={3}>
        {FILLS.map((fill) => (
          <Stack key={fill} direction={'horizontal'} align={'center'} gap={3}>
            <span className={'w-12 font-mono text-xs text-muted-foreground'}>{fill}</span>
            {TYPES.map(({ code, color }) => (
              <IconBox key={code} fill={fill} color={color} initials={code.slice(0, 2)} />
            ))}
          </Stack>
        ))}
      </Stack>
      <Stack direction={'horizontal'} align={'end'} gap={3}>
        {SIZES.map((size) => (
          <IconBox key={size} size={size} initials={'WM'} color={'#3B82F6'} />
        ))}
      </Stack>
      <Stack direction={'horizontal'} align={'center'} gap={3}>
        <IconBox tone={'primary'} halo initials={'NV'} />
        <span className={'text-sm text-muted-foreground'}>A tone and its halo, as with an icon</span>
      </Stack>
    </Stack>
  );
}
