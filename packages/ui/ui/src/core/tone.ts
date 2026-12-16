/* --------
 * Types Definition
 * -------- */

/**
 * The semantic tones of the interface, named once.
 *
 * This is a vocabulary, not a palette: each name maps to a token pair declared in `theme.css`
 * (`--primary` / `--primary-foreground` and so on), and every component that offers a tone offers
 * **these** seven. It lives in `core` because it is a type with no JSX behind it, and it lives at all
 * because the alternative is measurable: in one frontend the same tone is called `danger` by its
 * Surface, `error` by its IconBox, and `destructive` by the token all three read.
 *
 * The names follow the tokens, deliberately. `destructive` rather than `danger` or `error`, `muted`
 * rather than `neutral` or `default`: when a component's prop and the CSS variable behind it share a
 * name, nobody has to hold a translation table in their head.
 *
 * ⚠️ Two of the seven are **surfaces**, not accents. `muted` and `secondary` are already the quiet
 * register, so a component that tints its tone (a tenth of the colour behind the colour) has to treat
 * them as an exception — a tenth of a near-white is invisible. `IconBox` shows the shape of that
 * exception; anything else offering a tinted fill owes the same two rows.
 */
export type Tone = 'muted' | 'secondary' | 'primary' | 'success' | 'warning' | 'destructive' | 'info';


/* --------
 * Constants Definition
 * -------- */

/** How a tone is painted: the surface carries it, a tenth of it, or nothing at all (`subtle`, the ink alone) */
export type ToneFill = 'solid' | 'soft' | 'subtle';


/**
 * What a tone looks like at each fill, in **one** place.
 *
 * Every component that offers `fill × tone` reads this table, which is the difference between a
 * `success` badge and a `success` icon box looking related and looking nearly the same. Two
 * hand-written 21-row tables is the shape of the problem this package exists to prevent.
 *
 * The classes are literal strings in a file the Tailwind scanner reads, so nothing here needs a
 * safelist entry — a component builds its variants **from** this table rather than interpolating
 * class names at runtime.
 *
 * The soft and subtle rows read the `{tone}-soft` / `{tone}-soft-foreground` tokens of `theme.css`.
 * With nothing declared they resolve to what these rows used to write by hand (a tenth of the tone,
 * the tone as ink), so a product that has no soft palette sees no change; one that has it declares
 * fourteen variables and every badge, icon box and button follows.
 *
 * The one exception in the subtle row is `destructive`, which writes with the tone itself: an error,
 * a destructive action and the border of an invalid field are one red, and the soft ink of the
 * destructive pair is darker, made to sit on its tinted fill, not on a white surface.
 *
 * ⚠️ Two of the seven tones are **surfaces**, not accents. `muted` and `secondary` are already the
 * quiet register, so the default of their `soft` is their own surface at half strength: a tenth of a
 * near-white is invisible. That exception lives in the token defaults now, not in this table.
 *
 * ⚠️ `muted` writes with the standard ink (`text-foreground`) on its solid and soft fills (Marco,
 * 2026-11-25): grey on grey read as a disabled control. It is the neutral tone of the package, the one a
 * secondary action takes; `primary` and `secondary` are the application's own. Its subtle row keeps the
 * quiet ink, since a subtle button has no surface to carry it and the standard ink would weigh it.
 */
export const TONE_CLASSES: Readonly<Record<ToneFill, Readonly<Record<Tone, string>>>> = {
  solid: {
    muted      : 'bg-muted text-foreground',
    secondary  : 'bg-secondary text-secondary-foreground',
    primary    : 'bg-primary text-primary-foreground',
    success    : 'bg-success text-success-foreground',
    warning    : 'bg-warning text-warning-foreground',
    destructive: 'bg-destructive text-destructive-foreground',
    info       : 'bg-info text-info-foreground'
  },

  soft: {
    muted      : 'bg-muted-soft text-foreground',
    secondary  : 'bg-secondary-soft text-secondary-soft-foreground',
    primary    : 'bg-primary-soft text-primary-soft-foreground',
    success    : 'bg-success-soft text-success-soft-foreground',
    warning    : 'bg-warning-soft text-warning-soft-foreground',
    destructive: 'bg-destructive-soft text-destructive-soft-foreground',
    info       : 'bg-info-soft text-info-soft-foreground'
  },

  subtle: {
    muted      : 'text-muted-soft-foreground',
    secondary  : 'text-secondary-soft-foreground',
    primary    : 'text-primary-soft-foreground',
    success    : 'text-success-soft-foreground',
    warning    : 'text-warning-soft-foreground',
    destructive: 'text-destructive',
    info       : 'text-info-soft-foreground'
  }
};


/** The tone vocabulary as a list, for a component that has to enumerate it */
export const TONES: readonly Tone[] = [
  'muted', 'secondary', 'primary', 'success', 'warning', 'destructive', 'info'
];


/** Every `fill × tone` pair, ready for a `cva` compound variant list */
export const TONE_COMPOUNDS: readonly { class: string; fill: ToneFill; tone: Tone }[] =
  (Object.keys(TONE_CLASSES) as ToneFill[]).flatMap((fill) => (
    TONES.map((tone) => ({ class: TONE_CLASSES[fill][tone], fill, tone }))
  ));


/* --------
 * A colour from the data
 * -------- */

/**
 * What a colour from the data looks like at each fill: the `TONE_CLASSES` row of a colour that is not one
 * of the seven tones, the colour of a type or a state an application saved (a hex, `#3B82F6`).
 *
 * The classes read `--data-color`, which the component writes inline (`dataColorStyle`), through the
 * `data-color` tokens of `theme.css`: a value from the data cannot be a class, and an arbitrary value is
 * refused by the lint, so the colour travels as a variable and the classes stay literal. Appended after
 * the tone's classes, so `cn` replaces them, and a `className` of the caller still replaces these.
 */
export const DATA_COLOR_CLASSES: Readonly<Record<ToneFill, string>> = {
  solid : 'bg-data-color text-data-color-foreground',
  soft  : 'bg-data-color-soft text-data-color-soft-foreground',
  subtle: 'text-data-color-soft-foreground'
};


/** `#RGB`, `#RGBA`, `#RRGGBB` or `#RRGGBBAA`: the alpha is read and ignored */
const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;

/** A channel of sRGB, 0 to 255, to its linear value (WCAG 2) */
function linear(channel: number): number {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}


/**
 * The ink that reads on a solid fill of `color`: `light` or `dark`, whichever contrasts more with it by
 * the WCAG formula, white and black as the two ends. `undefined` when the colour is not a hex: the fill
 * then writes with the foreground.
 *
 * ```ts
 * dataColorInk('#FACC15'); // 'dark'
 * dataColorInk('#1E3A8A'); // 'light'
 * ```
 */
export function dataColorInk(color: string): 'light' | 'dark' | undefined {
  if (!HEX.test(color)) {
    return undefined;
  }

  const digits = color.slice(1);
  const long = digits.length <= 4 ? [ ...digits ].map((digit) => digit + digit).join('') : digits;
  const [ red, green, blue ] = [ 0, 2, 4 ].map((start) => linear(Number.parseInt(long.slice(start, start + 2), 16)));
  const luminance = (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);

  /** Contrast with black is (L + 0.05) / 0.05, with white 1.05 / (L + 0.05): equal at L ≈ 0.179 */
  return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? 'dark' : 'light';
}


/**
 * Whether a `color` prop paints anything: a value from the data may arrive empty or `null` (a type with
 * no colour), and then the tone does.
 */
export function hasDataColor(color: string | null | undefined): color is string {
  return typeof color === 'string' && color.trim() !== '';
}


/**
 * The inline variables of a colour from the data, read by `DATA_COLOR_CLASSES`. The ink is written only for
 * a solid fill, the one that needs it; without a fill (a dot, which has no ink) the colour alone.
 */
export function dataColorStyle(color: string, fill?: ToneFill): Record<`--${string}`, string> {
  const ink = fill === 'solid' ? dataColorInk(color) : undefined;

  return ink === undefined
    ? { '--data-color': color }
    : { '--data-color': color, '--data-color-ink': `var(--data-color-ink-${ink})` };
}
