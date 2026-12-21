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
 * The contrast of white with a colour at which white and black contrast alike: their product is always 21,
 * so they meet at its root. It is the default of `--data-color-ink-light-min-contrast` in `theme.css`, where
 * the light ink is kept while it contrasts at least this much, which is the rule of WCAG: the ink that
 * contrasts more.
 */
const EVEN_CONTRAST = Math.sqrt(21);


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
 * The contrast of white with `color` by the WCAG formula, from 1 (white) to 21 (black). `undefined` when
 * the colour is not a hex.
 *
 * ```ts
 * lightInkContrast('#FFFFFF'); // 1
 * lightInkContrast('#3B82F6'); // 3.68…
 * ```
 */
export function lightInkContrast(color: string): number | undefined {
  if (!HEX.test(color)) {
    return undefined;
  }

  const digits = color.slice(1);
  const long = digits.length <= 4 ? [ ...digits ].map((digit) => digit + digit).join('') : digits;
  const [ red, green, blue ] = [ 0, 2, 4 ].map((start) => linear(Number.parseInt(long.slice(start, start + 2), 16)));
  const luminance = (0.2126 * red) + (0.7152 * green) + (0.0722 * blue);

  return 1.05 / (luminance + 0.05);
}


/**
 * The ink that reads on a solid fill of `color` by the default rule, WCAG's: `light` or `dark`, whichever
 * contrasts more with it, white and black as the two ends. `undefined` when the colour is not a hex: the
 * fill then writes with the foreground.
 *
 * ⚠️ The components do not ask it: they hand the choice to the theme (`dataColorStyle`), so a product that
 * declares `--data-color-ink-light-min-contrast` gets its own rule. This function knows only the default.
 *
 * ```ts
 * dataColorInk('#FACC15'); // 'dark'
 * dataColorInk('#1E3A8A'); // 'light'
 * ```
 */
export function dataColorInk(color: string): 'light' | 'dark' | undefined {
  const contrast = lightInkContrast(color);

  if (contrast === undefined) {
    return undefined;
  }

  return contrast >= EVEN_CONTRAST ? 'light' : 'dark';
}


/**
 * The ink of a solid fill, chosen by the theme: the light ink while its contrast with the colour is at
 * least `--data-color-ink-light-min-contrast`, the dark one below. A step written as a mix of the two, all
 * of one or all of the other: the share of the light ink is the difference, scaled up and clamped to 0..1,
 * so one ten-thousandth under the threshold is already the dark ink. The contrast is a number counted
 * here, since CSS cannot read the luminance of a colour; the threshold is read where the fill is, so a
 * region of the page may declare its own.
 */
function solidInk(contrast: number): string {
  const share = `clamp(0, (${contrast.toFixed(4)} - var(--data-color-ink-light-min-contrast)) * 10000 + 1, 1)`;

  return `color-mix(in srgb, var(--data-color-ink-light) calc(${share} * 100%), var(--data-color-ink-dark))`;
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
  if (fill !== 'solid') {
    return { '--data-color': color };
  }

  const contrast = lightInkContrast(color);

  return { '--data-color': color, '--data-color-ink': contrast === undefined ? 'var(--foreground)' : solidInk(contrast) };
}
