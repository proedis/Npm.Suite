/* --------
 * The frame of an IconBox, shared with ImageBox
 * --------
 *
 * Private to the package: `index.ts` does not re-export it. `ImageBox` draws a frame of the same side and
 * corner around an image, and reads them from here, so the two cannot drift.
 */

/**
 * The resolved defaults, in **one** place, because two things need them: `cva`, to apply them, and
 * the component, to report them as `data-*`. A component cannot report a variant it does not know it
 * has, and `cva` resolves its defaults internally where the caller cannot see them.
 */
export const ICON_BOX_DEFAULTS = {
  fill  : 'soft',
  radius: 'default',
  size  : 'md',
  tone  : 'muted'
} as const;


/**
 * The side of a box per size: the scale every proportion reads (`--icon-box-scale`) and the `size-*`
 * step it equals. The glyph is IconBox's own business, so it is not here.
 */
export const ICON_BOX_SIDE = {
  xs   : 'icon-box-scale-xs size-6',
  sm   : 'icon-box-scale-sm size-8',
  md   : 'icon-box-scale-md size-10',
  lg   : 'icon-box-scale-lg size-14',
  xl   : 'icon-box-scale-xl size-18',
  '2xl': 'icon-box-scale-2xl size-22'
} as const;


/**
 * The corner, as the step a `md` box would show, scaled with the size. `default` is the theme's
 * (`--icon-box-radius`, `2xl` undeclared); `none` and `full` are absolutes, the same at every size.
 */
export const ICON_BOX_RADIUS = {
  default: 'rounded-icon-box',
  none   : 'rounded-none',
  xs     : 'rounded-icon-box icon-box-corner-xs',
  sm     : 'rounded-icon-box icon-box-corner-sm',
  md     : 'rounded-icon-box icon-box-corner-md',
  lg     : 'rounded-icon-box icon-box-corner-lg',
  xl     : 'rounded-icon-box icon-box-corner-xl',
  '2xl'  : 'rounded-icon-box icon-box-corner-2xl',
  '3xl'  : 'rounded-icon-box icon-box-corner-3xl',
  full   : 'rounded-full'
} as const;
