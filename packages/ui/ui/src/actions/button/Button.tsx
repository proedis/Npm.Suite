'use client';

import * as React from 'react';

import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva } from 'class-variance-authority';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';
import { linkProps } from '../../core/link';
import { responsiveClasses, toResponsiveMap } from '../../core/responsive';
import { TONE_CLASSES, TONE_COMPOUNDS, TONES } from '../../core/tone';

import { Stack } from '../../layout/Stack';

import { Spinner } from '../../primitives/Spinner';

import { CONTROL_HEIGHT } from '../../internal/control';

import { useLinkNavigate } from '../link/LinkProvider';

import type { BaseProps } from '../../core/base';
import type { ControlSize } from '../../core/control';
import type { LinkTarget } from '../../core/link';
import type { Responsive, SpacingValue } from '../../core/responsive';
import type { Tone, ToneFill } from '../../core/tone';


/* --------
 * Types Definition
 * -------- */

export type ButtonSize = ControlSize;

/**
 * How a button paints its tone: the three fills every component shares, and `ghost`, the subtle one
 * faded until it is reached, a fill of a button alone since only a control has a pointer to answer
 */
export type ButtonFill = ToneFill | 'ghost';

/**
 * The corner of a button: `default`, the theme's (`--button-radius`, which falls back to the corner of
 * every control), or a step of the radius scale
 */
export type ButtonRadius = 'default' | 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';

export interface StrictButtonProps extends BaseProps {
  /**
   * How the tone is painted: `solid` the action you want taken, `soft` the one beside it, `subtle` the
   * quiet one, `ghost` the quiet one repeated on every row, faded (`--button-ghost-opacity`, 0.8) until
   * the pointer, the focus or a press reaches it, and never a box around it. Defaults to `solid`
   */
  fill?: ButtonFill;

  /** Which of the seven tones. Defaults to `primary` */
  tone?: Tone;

  /** `sm` in a table row or a filter bar, `md` in forms and bars, `lg` for sign-in and empty states. Defaults to `md` */
  size?: ButtonSize;

  /**
   * The corner. `default` is the theme's: `--button-radius`, or `--control-radius` when only that is
   * declared, so a button keeps the shape of the fields beside it. A step of the radius scale, or
   * `full` for a pill, sets this one button. Defaults to `default`
   */
  radius?: ButtonRadius;

  /** An icon before the label, as a node: this package imports no icon library */
  leading?: React.ReactNode;

  /** An icon after the label */
  trailing?: React.ReactNode;

  /**
   * Takes the whole width of its container. Per breakpoint too: `{ base: true, md: false }` is the
   * whole-width button of a phone that goes back to its own width from `md`
   */
  block?: Responsive<boolean>;

  /**
   * Makes the button a real link to where the application says.
   *
   * It renders an `<a href>`, so the middle click, a new tab and the status bar keep working; a plain
   * click calls `go()`. Disabled or loading, the anchor loses its `href` and is `aria-disabled`.
   */
  to?: LinkTarget;

  children?: React.ReactNode;

  /** Classes for the button itself, last so they win. A string: the state is on `data-*` attributes */
  className?: string;
}

/**
 * `loadingLabel` is required with `loading`: a button that turns into a spinner and says nothing is
 * a button a screen reader user watches stop working.
 */
export type ButtonLoadingProps =
  | { loading?: false; loadingLabel?: string }
  | { loading: true; loadingLabel: string };

export type ButtonProps = StrictButtonProps & ButtonLoadingProps & Omit<
  ButtonPrimitive.Props,
  keyof StrictButtonProps | 'loading' | 'loadingLabel'
>;


/* --------
 * Constants Definition
 * -------- */

/** The root of a button, a link or an element rendered in its place: content centred on one line */
const ROOT_LAYOUT = { inline: true, direction: 'horizontal', align: 'center', justify: 'center' } as const;

const DEFAULT_VARIANTS = {
  block : false,
  fill  : 'solid',
  radius: 'default',
  size  : 'md',
  tone  : 'primary'
} as const;

/** The five tones that are colours rather than surfaces: their solid fill takes the state veil */
const COLOURED_TONES: readonly Tone[] = [ 'primary', 'success', 'warning', 'destructive', 'info' ];

/**
 * A translucent layer over the fill, as a gradient of one colour: it sits on top of the background
 * colour without replacing it, so every tone takes the same two rules. Never on a disabled button.
 */
const VEIL_LAYER = [
  'not-data-disabled:hover:bg-linear-to-b not-data-disabled:hover:from-state-hover not-data-disabled:hover:to-state-hover',
  'not-data-disabled:active:bg-linear-to-b not-data-disabled:active:from-state-pressed not-data-disabled:active:to-state-pressed',
  'trigger-open:bg-linear-to-b trigger-open:from-state-pressed trigger-open:to-state-pressed'
].join(' ');

/*
 * The quiet fills take their own ink as the layer: 8% under the pointer, 16% pressed or open.
 *
 * ⚠️ Open is `trigger-open`, `aria-expanded` with `aria-haspopup`, which a menu, a popover or a list
 * writes on its trigger, never `data-popup-open`: Base UI writes that one on the trigger of a tooltip too, and an icon
 * button took the layer of a press once its tooltip showed, under a pointer that had pressed nothing.
 * `aria-expanded` alone would press the toggle of a row or of a section while it is open.
 */
const PRESSED_INK = [
  'not-data-disabled:active:bg-linear-to-b not-data-disabled:active:from-current/16 not-data-disabled:active:to-current/16',
  'trigger-open:bg-linear-to-b trigger-open:from-current/16 trigger-open:to-current/16'
].join(' ');

const INK_LAYER = `not-data-disabled:hover:bg-linear-to-b not-data-disabled:hover:from-current/8 not-data-disabled:hover:to-current/8 ${PRESSED_INK}`;

/** Between the icon and the label, on the content rather than the button: the spinner is out of the flow */
const CONTENT_GAP: Readonly<Record<ButtonSize, SpacingValue>> = {
  sm: 1,
  md: 1.5,
  lg: 2
};

/**
 * The layer of a `fill × tone`. A ghost takes none: it answers the pointer and an open menu with its
 * opacity, and a press with the give every button has (`button-press`), never with a box
 */
function layerOf(fill: ButtonFill, tone: Tone): string {
  if (fill === 'ghost') {
    return '';
  }

  return fill === 'solid' && COLOURED_TONES.includes(tone) ? VEIL_LAYER : INK_LAYER;
}

/** Which layer each `fill × tone` takes */
const LAYER_COMPOUNDS = ([ 'solid', 'soft', 'subtle', 'ghost' ] as const).flatMap((fill) => (
  TONES.map((tone) => ({ class: layerOf(fill, tone), fill, tone }))
));

/** A ghost writes with the ink of the subtle fill: the same quiet button, faded */
const GHOST_COMPOUNDS = TONES.map((tone) => ({ class: TONE_CLASSES.subtle[tone], fill: 'ghost' as const, tone }));


/* --------
 * Variants
 * -------- */

/**
 * The colour of each `fill × tone` comes from `TONE_COMPOUNDS`, the table `Badge` and `IconBox` read:
 * a `success` button and a `success` badge on one screen are the same green. This file owns the
 * geometry, the layers and the focus.
 */
const buttonVariants = cva(
  [
    'relative shrink-0 cursor-pointer',
    'border font-medium whitespace-nowrap select-none',
    'transition duration-100 motion-reduce:transition-none button-press',

    /* A 2px outline 2px away, and a halo of the same colour reaching 3px past it. Keyboard only */
    'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:ring-7',

    /*
     * Disabled stays reachable when Base UI keeps it focusable (loading, icon only): that is when
     * its tooltip explains why. So no `pointer-events-none`, which would swallow the hover too.
     */
    'disabled:cursor-not-allowed disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:opacity-50',

    '[&_svg]:pointer-events-none [&_svg]:shrink-0'
  ],
  {
    variants: {
      size: {
        sm: [
          CONTROL_HEIGHT.sm,
          'px-2.5 text-xs [&_svg]:size-3.5',
          'has-[[data-slot=button-leading]]:ps-2 has-[[data-slot=button-trailing]]:pe-2'
        ],
        md: [
          CONTROL_HEIGHT.md,
          'min-w-16 px-3 text-sm [&_svg]:size-4',
          'has-[[data-slot=button-leading]]:ps-2.5 has-[[data-slot=button-trailing]]:pe-2.5'
        ],
        lg: [
          CONTROL_HEIGHT.lg,
          'min-w-16 px-4 text-sm [&_svg]:size-4',
          'has-[[data-slot=button-leading]]:ps-3 has-[[data-slot=button-trailing]]:pe-3'
        ]
      },

      block: {
        true : 'w-full',
        false: ''
      },

      radius: {
        default: 'rounded-button',
        none   : 'rounded-none',
        sm     : 'rounded-sm',
        md     : 'rounded-md',
        lg     : 'rounded-lg',
        xl     : 'rounded-xl',
        '2xl'  : 'rounded-2xl',
        '3xl'  : 'rounded-3xl',
        full   : 'rounded-full'
      },

      /**
       * The quiet fills have no border to show. The solid one takes its colour from `button-finish`,
       * the tone itself unless a theme shades it: a `border-transparent` there would beat the finish
       */
      fill: { solid: '', soft: 'border-transparent', subtle: 'border-transparent', ghost: 'border-transparent button-ghost' },

      /**
       * The focus follows the tone; amber on white is 2:1, so warning uses its darker ink. `tone-*` sets
       * `--tone`, the colour a theme derives the finish from
       */
      tone: {
        muted      : 'tone-muted focus-visible:outline-ring focus-visible:ring-ring/20 not-data-disabled:hover:text-foreground',
        secondary  : 'tone-secondary focus-visible:outline-ring focus-visible:ring-ring/20',
        primary    : 'tone-primary focus-visible:outline-ring focus-visible:ring-ring/20',
        success    : 'tone-success focus-visible:outline-success focus-visible:ring-success/20',
        warning    : 'tone-warning focus-visible:outline-warning-soft-foreground focus-visible:ring-warning-soft-foreground/20',
        destructive: 'tone-destructive focus-visible:outline-destructive focus-visible:ring-destructive/20',
        info       : 'tone-info focus-visible:outline-info focus-visible:ring-info/20'
      }
    },

    /** The finish of the theme (gradient, border, highlight, glow) reaches the solid fill only: all zero by default */
    compoundVariants: [ ...TONE_COMPOUNDS, ...GHOST_COMPOUNDS, ...LAYER_COMPOUNDS, { fill: 'solid', class: 'button-finish' } ],

    defaultVariants: DEFAULT_VARIANTS
  }
);


/* --------
 * Component Definition
 * -------- */

/**
 * The button: four fills, seven tones, three sizes, a corner of the theme's or of its own.
 *
 * Flat by default. A theme can give the solid fill a finish from `:root` (`--button-gradient`,
 * `--button-border-shade`, `--button-highlight`, `--button-glow`), each derived from `--tone`, the
 * colour of the button's tone, which the button sets on itself.
 *
 * ```tsx
 * <Button leading={<Plus />}>New signal</Button>
 * <Button fill={'soft'} loading loadingLabel={'Saving'}>Save</Button>
 * <Button to={navigation.signals.detail(id)} fill={'subtle'}>Open</Button>
 * ```
 *
 * On Base UI's `Button`, which keeps a disabled button focusable when asked (`focusableWhenDisabled`)
 * and announces it as `aria-disabled`. A loading button is exactly that: it keeps the focus, cannot
 * be pressed again, keeps its width (the label stays, transparent, under the spinner) and announces
 * `loadingLabel`. The state "open" comes from `aria-expanded` with `aria-haspopup`, which a menu or a
 * popover writes on the button that opened it.
 *
 * `type` defaults to `button`, as in Base UI: a submit is said out loud.
 *
 * Parts with a slot: `button` (with `data-fill`, `data-tone`, `data-size`, `data-radius`, `data-block`,
 * `data-loading`), `button-content`, `button-leading`, `button-trailing`, `button-spinner`.
 *
 * Not the suite's to enforce, and kept in review by each design system: which fill and tone go where,
 * one solid primary per group, the combinations a product rules out.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {

  // ----
  // Props Deconstruct
  // ----
  const {
    block = DEFAULT_VARIANTS.block,
    children,
    className,
    disabled = false,
    fill = DEFAULT_VARIANTS.fill,
    focusableWhenDisabled,
    leading,
    loading = false,
    loadingLabel,
    radius = DEFAULT_VARIANTS.radius,
    size = DEFAULT_VARIANTS.size,
    to,
    tone = DEFAULT_VARIANTS.tone,
    trailing,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  /* The router's navigation, for a `to` written as a string */
  const navigate = useLinkNavigate();


  // ----
  // Style Computation
  // ----
  /** One value goes through the variant; a map becomes a width per breakpoint, `w-auto` undoing `w-full` */
  const responsiveBlock = typeof block === 'object';
  const blockBase = responsiveBlock ? (toResponsiveMap(block).base ?? false) : block;

  const classes = cn(
    buttonVariants({ block: responsiveBlock ? false : block, fill, radius, size, tone }),
    responsiveBlock && responsiveClasses(block, (value) => (value ? 'w-full' : 'w-auto')),
    baseClasses,
    className
  );

  /** A component built on this one names its own part (`text-input-action`); the variants stay reported */
  const ownSlot = (rest as Record<string, unknown>)['data-slot'];

  const dataAttributes = {
    'data-slot'   : typeof ownSlot === 'string' ? ownSlot : 'button',
    'data-fill'   : fill,
    'data-tone'   : tone,
    'data-size'   : size,
    'data-radius' : radius,
    'data-block'  : blockBase || undefined,
    'data-loading': loading || undefined
  };


  // ----
  // Component Render
  // ----
  const content = (
    <React.Fragment>
      <Stack
        as={'span'}
        data-slot={'button-content'}
        inline
        direction={'horizontal'}
        align={'center'}
        gap={CONTENT_GAP[size]}
        className={cn(loading && 'opacity-0')}
      >
        {leading !== null && leading !== undefined && (
          <Stack gap={0} as={'span'} data-slot={'button-leading'} inline direction={'horizontal'}>{leading}</Stack>
        )}
        {children}
        {trailing !== null && trailing !== undefined && (
          <Stack gap={0} as={'span'} data-slot={'button-trailing'} inline direction={'horizontal'}>{trailing}</Stack>
        )}
      </Stack>

      {loading && (
        <Stack
          gap={0}
          as={'span'}
          data-slot={'button-spinner'}
          inline
          direction={'horizontal'}
          align={'center'}
          justify={'center'}
          className={'absolute inset-0'}
        >
          <Spinner size={'sm'} className={size === 'sm' ? 'size-3.5' : undefined} label={loadingLabel} />
        </Stack>
      )}
    </React.Fragment>
  );

  /*
   * A link is an anchor, not Base UI's button rendered as one: with a non-native element Base UI
   * writes `role="button"`, and the anchor stops being announced as a link.
   */
  if (to) {
    const inert = disabled || loading;
    const {
      form: _form,
      formAction: _formAction,
      nativeButton: _nativeButton,
      render: _render,
      type: _type,
      value: _value,
      ...anchorProps
    } = rest as typeof rest & { form?: unknown; formAction?: unknown; value?: unknown };

    const { onClick: onAnchorClick, ...anchorRest } = anchorProps as React.ComponentProps<'a'>;
    const link = linkProps(to, navigate);

    /*
     * The caller's click runs first, so a `preventDefault` in it keeps the navigation from happening,
     * which is what `linkProps` is written to honour. A disabled or loading link runs neither: it has
     * no `href`, and a handler still firing on it would be the one effect a disabled control must not
     * have.
     */
    const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>): void => {
      if (inert) {
        event.preventDefault();
        return;
      }

      onAnchorClick?.(event);
      link.onClick(event);
    };

    return (
      <Stack
        gap={0}
        as={'a'}
        {...anchorRest}
        {...dataAttributes}
        {...(inert ? { 'aria-disabled': true, 'data-disabled': '', role: 'link' } : { href: link.href })}
        ref={ref as React.Ref<HTMLAnchorElement>}
        aria-busy={loading || undefined}
        {...ROOT_LAYOUT}
        className={classes}
        onClick={handleAnchorClick}
      >
        {content}
      </Stack>
    );
  }

  /*
   * The root is laid out by Stack, through Base UI's render. A render element of the caller's is kept
   * and rendered through Stack in its place, so it keeps the layout too; a render function is the
   * caller's to lay out, since its element is only known once it runs.
   */
  const ownRender = rest.render;
  const render = React.isValidElement<Record<string, unknown>>(ownRender)
    ? <Stack gap={0} as={ownRender.type as React.ElementType} {...ownRender.props} {...ROOT_LAYOUT} />
    : ownRender ?? <Stack gap={0} as={'button'} {...ROOT_LAYOUT} />;

  return (
    <ButtonPrimitive
      {...rest}
      {...dataAttributes}
      render={render}
      ref={ref}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      aria-busy={loading || undefined}
      className={classes}
    >
      {content}
    </ButtonPrimitive>
  );

});

Button.displayName = 'Button';
