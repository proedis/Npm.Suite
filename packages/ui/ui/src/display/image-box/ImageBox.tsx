'use client';

import * as React from 'react';

import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { ICON_BOX_DEFAULTS, ICON_BOX_RADIUS, ICON_BOX_SIDE } from '../icon-box/frame';
import { IconBox } from '../icon-box/IconBox';

import type { BaseProps } from '../../core/base';

import type { IconBoxRadius, IconBoxSize, StrictIconBoxProps } from '../icon-box/IconBox';


/* --------
 * Constants Definition
 * -------- */

/**
 * How long the frame stays empty while the image loads before the IconBox shows in its place. An image
 * from the cache arrives well within it, so a header that has its logo never flashes its icon first; on
 * a slow network the icon holds the place until the image arrives.
 */
const FALLBACK_DELAY = 300;


/* --------
 * Types Definition
 * -------- */

/** Where the image is, reported as `data-status`: none given, on its way, shown, or broken */
export type ImageBoxStatus = 'none' | 'loading' | 'loaded' | 'error';

export interface StrictImageBoxProps extends BaseProps {
  /** The side of the frame, and of the IconBox drawn in its place: an IconBox size. Defaults to `md` */
  size?: IconBoxSize | null;

  /** The corner of the frame, and of the IconBox drawn in its place: an IconBox radius. Defaults to `default` */
  radius?: IconBoxRadius | null;

  /**
   * The image, shown whole (`object-contain`) in the side and corner of an IconBox, with no tint and no
   * frame. Decorative, as an icon is: the box stands beside the name of what it shows. Empty, `null` or
   * an image that does not load, the IconBox of the other props shows instead, with its children or its
   * `initials`
   */
  src?: string | null;
}

/**
 * The own props, those of the IconBox drawn in place of the image (its children, `initials`, `fill`,
 * `tone`, `color`: every one but `halo`), and those of the frame's `span`
 */
export type ImageBoxProps = StrictImageBoxProps
  & Omit<StrictIconBoxProps, 'halo' | keyof StrictImageBoxProps>
  & Omit<React.ComponentProps<'span'>, keyof StrictIconBoxProps>;


/* --------
 * Internal Functions
 * -------- */

/** Base UI's status, with `idle` (before the first effect) folded into `loading` and no source named */
function statusOf(hasImage: boolean, status: 'idle' | 'loading' | 'loaded' | 'error'): ImageBoxStatus {
  if (!hasImage) {
    return 'none';
  }

  return status === 'idle' ? 'loading' : status;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The image of a record in the frame of an IconBox, and the IconBox when there is none.
 *
 * ```tsx
 * <ImageBox src={job.logo} size={'xl'} color={type.color}><Truck /></ImageBox>
 * <ImageBox src={job.logo} size={'xl'} initials={job.code.slice(0, 2)} />
 * ```
 *
 * Every prop of IconBox but `halo` goes to the IconBox drawn when the image is missing or broken (its
 * slot stays `icon-box`, so a rule written for IconBox reaches it); the frame takes its `size`, its
 * `radius`, the shared props and `className`. While the image loads the frame is empty, then the
 * IconBox shows if it is still loading after 300ms. The frame reports `data-status`: `none`, `loading`,
 * `loaded` or `error`.
 *
 * A component of its own, on Base UI's Avatar, because knowing that an image failed takes a script:
 * `IconBox` stays static and renderable from a Server Component.
 */
export function ImageBox(props: ImageBoxProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    color,
    fill,
    initials,
    radius = ICON_BOX_DEFAULTS.radius,
    size = ICON_BOX_DEFAULTS.size,
    src,
    tone,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  const resolvedRadius = radius ?? ICON_BOX_DEFAULTS.radius;
  const resolvedSize = size ?? ICON_BOX_DEFAULTS.size;
  const hasImage = typeof src === 'string' && src.trim() !== '';


  // ----
  // Component Render
  // ----
  return (
    <AvatarPrimitive.Root
      render={(rootProps, state) => (
        <Stack
          {...rootProps}
          gap={0}
          as={'span'}
          inline
          direction={'horizontal'}
          align={'center'}
          justify={'center'}
          data-status={statusOf(hasImage, state.imageLoadingStatus)}
        />
      )}
      data-slot={'image-box'}
      data-radius={resolvedRadius}
      data-size={resolvedSize}
      className={cn(
        'relative shrink-0 overflow-hidden select-none',
        ICON_BOX_SIDE[resolvedSize],
        ICON_BOX_RADIUS[resolvedRadius],
        baseClasses,
        className
      )}
      {...rest}
    >
      {hasImage && (
        <AvatarPrimitive.Image src={src} alt={''} data-slot={'image-box-image'} className={'size-full object-contain'} />
      )}
      <AvatarPrimitive.Fallback
        delay={hasImage ? FALLBACK_DELAY : undefined}
        render={(
          <IconBox
            color={color}
            fill={fill}
            initials={initials}
            radius={resolvedRadius}
            size={resolvedSize}
            tone={tone}
          />
        )}
      >
        {children}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );

}

ImageBox.displayName = 'ImageBox';
