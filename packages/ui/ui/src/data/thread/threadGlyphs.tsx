import * as React from 'react';


/* --------
 * Glyphs
 * --------
 *
 * The marks of the commands of a thread, drawn here because the package imports no icon library. One
 * grid of 24, a stroke of 2, the size of the box that holds them.
 */

function Glyph(props: { children: React.ReactNode }): React.ReactNode {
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
      {props.children}
    </svg>
  );
}


/** An arrow back over the message: answer it */
export function ReplyGlyph(): React.ReactNode {
  return (
    <Glyph>
      <path d={'M9 15 4 10l5-5'} />
      <path d={'M4 10h10a6 6 0 0 1 6 6v3'} />
    </Glyph>
  );
}


/** A pencil: change the text */
export function EditGlyph(): React.ReactNode {
  return (
    <Glyph>
      <path d={'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z'} />
      <path d={'m13.5 6.5 4 4'} />
    </Glyph>
  );
}


/** A bin: remove the message */
export function DeleteGlyph(): React.ReactNode {
  return (
    <Glyph>
      <path d={'M4 7h16'} />
      <path d={'M9 7V4h6v3'} />
      <path d={'m6 7 1 13h10l1-13'} />
      <path d={'M10 11v5M14 11v5'} />
    </Glyph>
  );
}


/** A clip: attach files */
export function AttachGlyph(): React.ReactNode {
  return (
    <Glyph>
      <path d={'m20 11-7.5 7.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-7.5 7.5a2 2 0 0 1-3-3L14 7'} />
    </Glyph>
  );
}


/** A paper plane: send */
export function SendGlyph(): React.ReactNode {
  return (
    <Glyph>
      <path d={'M4 12 20 4l-5 16-3-7Z'} />
      <path d={'m12 13 8-9'} />
    </Glyph>
  );
}
