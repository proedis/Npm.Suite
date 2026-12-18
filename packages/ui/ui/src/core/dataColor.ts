import type { ToneFill } from './tone';


/* --------
 * Constants Definition
 * -------- */

/**
 * What a colour from the data looks like at each fill: the `TONE_CLASSES` row of a colour that is not one
 * of the seven tones, the colour of a type or a state an application saved (a hex, `#3B82F6`).
 *
 * The classes read `--data-color`, which the component writes inline (`dataColorStyle`), through the
 * `data-color` tokens of `theme.css`: a value from the data cannot be a class, and an arbitrary value is
 * refused by the lint, so the colour travels as a variable and the classes stay literal. Appended after
 * the tone's classes, so `cn` replaces them, and a `className` of the caller still replaces these.
 *
 * A module apart from `tone.ts` so that a component painting only tones does not import these classes:
 * the theme reader of the documentation credits a page with every class of the modules it imports.
 */
export const DATA_COLOR_CLASSES: Readonly<Record<ToneFill, string>> = {
  solid : 'bg-data-color text-data-color-foreground',
  soft  : 'bg-data-color-soft text-data-color-soft-foreground',
  subtle: 'text-data-color-soft-foreground'
};


/**
 * The ink of a solid fill, as the variable it names: the two inks are declared on `:root`
 * (`--data-color-ink-light`, `--data-color-ink-dark`), and a colour that is not a hex writes with the
 * foreground. Written out whole, so each name is a literal a reader of the source can find.
 */
const SOLID_INK: Readonly<Record<'light' | 'dark' | 'none', string>> = {
  light: 'var(--data-color-ink-light)',
  dark : 'var(--data-color-ink-dark)',
  none : 'var(--foreground)'
};


/** `#RGB`, `#RGBA`, `#RRGGBB` or `#RRGGBBAA`: the alpha is read and ignored */
const HEX = /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i;


/* --------
 * Helpers
 * -------- */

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
 *
 * ⚠️ A solid fill always writes its ink, the foreground for a colour that is not a hex: `--data-color-ink`
 * inherits, and a solid box inside another would otherwise take the ink of the colour around it.
 */
export function dataColorStyle(color: string, fill?: ToneFill): Record<`--${string}`, string> {
  return fill === 'solid'
    ? { '--data-color': color, '--data-color-ink': SOLID_INK[dataColorInk(color) ?? 'none'] }
    : { '--data-color': color };
}
