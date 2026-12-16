import * as React from 'react';

import { ImageBox } from '@proedis/ui/display/image-box';
import { Stack } from '@proedis/ui/layout';

import type { IconBoxSize } from '@proedis/ui/display/icon-box';
import { BROKEN_LOGO, SQUARE_LOGO, WIDE_LOGO } from './logos';


const SIZES: readonly IconBoxSize[] = [ 'sm', 'md', 'lg', 'xl' ];


/** Whole in the frame at every size, and the initials of the record when there is no image to show */
export default function Example(): React.ReactNode {
  return (
    <Stack gap={4}>
      {[ WIDE_LOGO, SQUARE_LOGO, BROKEN_LOGO ].map((src) => (
        <Stack key={src} direction={'horizontal'} align={'center'} gap={3}>
          {SIZES.map((size) => (
            <ImageBox key={size} src={src} size={size} initials={'RY'} color={'#B45309'} />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
