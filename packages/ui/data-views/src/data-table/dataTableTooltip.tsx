'use client';

import * as React from 'react';

import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

import { cn } from '@proedis/ui/core';


/* --------
 * Helpers
 * -------- */

/** Whether the text of a cell is cut: the first descendant marked `data-truncate`, or the cell */
export function isTruncated(element: Element): boolean {
  const target = element.querySelector('[data-truncate]') ?? element;

  return target.scrollWidth > target.clientWidth;
}


/* --------
 * Parts
 * -------- */

export type TruncationTooltipHandle = ReturnType<typeof TooltipPrimitive.createHandle<string>>;

/**
 * One tooltip for every cell of a table: a cell is a `TooltipPrimitive.Trigger` with this handle and its
 * whole text as payload, and the tooltip opens only when that text is cut.
 */
export function TruncationTooltip(props: { handle: TruncationTooltipHandle }): React.ReactNode {
  return (
    <TooltipPrimitive.Root
      handle={props.handle}
      onOpenChange={(open, details) => {
        if (open && (!details.trigger || !isTruncated(details.trigger))) {
          details.cancel();
        }
      }}
    >
      {({ payload }) => (
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner side={'top'} align={'start'} sideOffset={8} collisionPadding={8} className={'z-tooltip'}>
            <TooltipPrimitive.Popup
              aria-hidden={'true'}
              data-slot={'tooltip'}
              className={cn(
                'max-w-70 rounded-sm bg-tooltip px-2 py-1 text-xs text-tooltip-foreground wrap-anywhere',
                'outline-1 -outline-offset-1 outline-transparent',
                'transition-opacity duration-150 data-starting-style:opacity-0',
                'data-ending-style:transition-none data-instant:transition-none motion-reduce:transition-none'
              )}
            >
              {payload}
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  );
}
