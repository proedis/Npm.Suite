import type * as React from 'react';


/* --------
 * Component Definition
 * -------- */

/**
 * The arrow of the header of a calendar, to the previous or the next month or year. Private to the
 * package: the month grid and the year view draw it, and no barrel exports it.
 */
export function ArrowGlyph(props: { direction: 'left' | 'right' }): React.ReactNode {
  return (
    <svg
      viewBox={'0 0 24 24'}
      fill={'none'}
      stroke={'currentColor'}
      strokeWidth={2}
      strokeLinecap={'round'}
      strokeLinejoin={'round'}
      aria-hidden={'true'}
      focusable={'false'}
    >
      <path d={props.direction === 'left' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  );
}
