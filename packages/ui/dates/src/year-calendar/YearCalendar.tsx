'use client';

import * as React from 'react';

import dayjs from 'dayjs';

import { bindable, cn, DATA_COLOR_CLASSES, dataColorStyle, hasDataColor, splitBaseProps, TONE_CLASSES } from '@proedis/ui/core';

import { Grid, Stack } from '@proedis/ui/layout';

import { IconButton } from '@proedis/ui/actions/button';

import { useFieldControl } from '@proedis/ui/forms/field';
import { useNonNativeFieldLabel } from '@proedis/ui/kit';

import type { BaseProps, BoundValue, Tone } from '@proedis/ui/core';
import type { Dayjs } from 'dayjs';
import { ArrowGlyph } from '../calendar/ArrowGlyph';
import { intlWeekStart } from '../calendar/dateText';

import type { DayMeta } from '../calendar/Calendar';


/* --------
 * Types Definition
 * -------- */

/** The words of a year: the arrows, and the counts of the days chosen, required when days are chosen */
export interface YearCalendarLabels {
  readonly previousYear: string;
  readonly nextYear: string;

  /**
   * The count of the days chosen in the year shown, in the header and announced:
   * `(count) => \`${count} days\``. Required when days are chosen, unused when they are pressed
   */
  readonly count?: (count: number) => string;

  /** The count of a month, beside its name, when days are chosen. Left out, the months show none */
  readonly monthCount?: (count: number) => string;
}

/** The words of a year whose days are chosen: the count is required */
export interface YearCalendarSelectionLabels extends YearCalendarLabels {
  readonly count: (count: number) => string;
}

/**
 * What a day of the year says besides its number: the `DayMeta` of the month grid (a holiday `muted`,
 * with its name as `hint`), and a colour: a `tone` of the package, or a `color` from the data, a hex
 * that wins over the tone. The colour paints the soft fill of the day; a chosen day stays in the primary.
 */
export interface YearDayMeta extends DayMeta {
  readonly tone?: Tone;
  readonly color?: string | null;
}

/** What `renderDay` is told about the day it draws */
export interface YearCalendarDayState {
  /** The number of the day in its month */
  readonly date: number;
  readonly selected: boolean;
  readonly today: boolean;
  readonly weekend: boolean;

  /** Out of `min` and `max`, or refused by `isDateUnavailable` */
  readonly unavailable: boolean;

  /** What `dayMeta` said of the day */
  readonly meta?: YearDayMeta;
}

/** The press on a day, from the pointer or from Enter and Space */
export type YearCalendarPressEvent = React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>;

export interface StrictYearCalendarProps extends BaseProps {
  /**
   * The language of the names and of the first day of the week, as dayjs and `Intl` know it. Defaults to
   * the locale dayjs has
   */
  locale?: string;

  /** The year shown, controlled. Left out, the calendar keeps its own, from `defaultYear` */
  year?: number;

  /** The year shown first: the year of the first day of the value, or this year, when left out */
  defaultYear?: number;

  /** Called when the arrows or the keyboard move to another year */
  onYearChange?: (year: number) => void;

  /** The first day that can be pressed, `"2027-01-01"`: the arrows stop at its year */
  min?: string;

  /** The last day that can be pressed: the arrows stop at its year */
  max?: string;

  /** Days that cannot be pressed: crossed out, still reached by the arrows */
  isDateUnavailable?: (day: string) => boolean;

  /** What a day says besides its number: muted with a `hint`, a `tone`, a `color` from the data */
  dayMeta?: (day: string) => YearDayMeta | undefined;

  /**
   * Draws the content of a day in place of its number: a dot, a count, a small icon. The cell stays the
   * calendar's (the button, its focus, its keys, its name and its size), which is about 32px square
   */
  renderDay?: (day: string, state: YearCalendarDayState) => React.ReactNode;

  /** The days chosen, as `"2027-01-04"`, in order. Controlled */
  value?: readonly string[];

  /** The days chosen first, while the calendar keeps its own */
  defaultValue?: readonly string[];

  /** Called with every day chosen, in order, when a press adds or takes days */
  onValueChange?: (value: string[]) => void;

  /**
   * A press on a day does what the caller decides (opens it, shows what happens on it) and the calendar
   * chooses nothing: no value, no count. One or the other, with the value
   */
  onDayPress?: (day: string, event: YearCalendarPressEvent) => void;

  /**
   * A stretch of days pressed at once, with `onDayPress`: dragged across with the pointer (under a finger,
   * after a short hold), or reached with Shift from the last day pressed. Called with the days of the stretch
   * that can be pressed, in order. Where days are chosen, a stretch chooses or takes them all instead
   */
  onDaysPress?: (days: string[]) => void;

  /** The days chosen are shown and reached, and no press changes them. Defaults to `false` */
  readOnly?: boolean;

  /** No day can be reached or pressed; a `Field` that is disabled does the same. Defaults to `false` */
  disabled?: boolean;

  /** Submits every day chosen under this name, one hidden input each */
  name?: string;

  /** Called when the focus leaves the whole calendar */
  onBlur?: (event: React.FocusEvent<HTMLDivElement>) => void;

  labels: YearCalendarLabels;

  /** The day that holds the focus of the calendar, the one Tab reaches */
  ref?: React.Ref<HTMLButtonElement>;
}

/**
 * Days chosen, with the words of their count; or days pressed, with a handler of the caller. A calendar
 * that pressed and chose at once would leave a press with two meanings
 */
export type YearCalendarValueProps =
  | { onDayPress?: never; onDaysPress?: never; labels: YearCalendarSelectionLabels }
  | {
    onDayPress: (day: string, event: YearCalendarPressEvent) => void;
    onDaysPress?: (days: string[]) => void;
    value?: never;
    defaultValue?: never;
    onValueChange?: never;
    readOnly?: never;
    name?: never;
  };

export type YearCalendarProps = StrictYearCalendarProps
  & YearCalendarValueProps
  & Omit<React.ComponentProps<'div'>, keyof StrictYearCalendarProps | 'children' | 'defaultValue'>;


/* --------
 * Constants Definition
 * -------- */

const ISO = 'YYYY-MM-DD';

const EMPTY: readonly string[] = [];

/** Six rows in every month, so the months of a row line up */
const GRID_DAYS = 42;

const HEAD_BUTTON = 'size-7 rounded-sm [&_svg]:size-4';

/**
 * How narrow a month may get before the months wrap: seven days of 32px, 14rem, retuned by a theme with
 * `--year-calendar-month-width`. Inline, as the template of a `Grid` always is, with the variable read there
 */
const MONTHS_TEMPLATE = 'repeat(auto-fill, minmax(min(var(--year-calendar-month-width, 14rem), 100%), 1fr))';

/** A day: a button centring its content, as a Stack (`as={'button'}`) */
const DAY = [
  'relative h-8 w-full rounded-sm text-sm tabular-nums outline-none select-none',
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring',
  'data-today:font-semibold data-today:inset-ring data-today:inset-ring-primary',
  'data-selected:bg-primary data-selected:font-semibold data-selected:text-primary-foreground',
  'data-selected:focus-visible:inset-ring-2 data-selected:focus-visible:inset-ring-primary-foreground',
  'data-unavailable:cursor-not-allowed data-unavailable:line-through data-unavailable:opacity-50',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'data-in-stretch:inset-ring-2 data-in-stretch:inset-ring-primary'
].join(' ');

/** How long a finger holds a day before a drag marks days instead of scrolling the page */
const TOUCH_HOLD = 250;

/** How far a finger may move during the hold before it is a scroll */
const TOUCH_SLOP = 8;

/** A day with no colour: the layer under the pointer */
const DAY_PLAIN = 'hover:bg-accent hover:text-accent-foreground';

/**
 * The quiet ink of a weekend and of a muted day, on a day neither chosen nor coloured: written in JS, since
 * `data-weekend:` comes after `data-selected:` in the CSS and took the ink of a chosen Saturday (measured,
 * grey on the primary)
 */
const DAY_QUIET = 'data-weekend:text-muted-foreground data-muted:text-muted-foreground';

/** A day with a colour keeps its fill under the pointer, and takes a ring of its ink */
const DAY_PAINTED = 'hover:inset-ring hover:inset-ring-current';


/* --------
 * Helpers
 * -------- */

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** Every day from one to the other, both included, in order whatever the order given */
function daysBetween(one: string, other: string): string[] {
  const [ from, to ] = one <= other ? [ dayjs(one), dayjs(other) ] : [ dayjs(other), dayjs(one) ];
  const days: string[] = [];

  for (let day = from; !day.isAfter(to, 'day'); day = day.add(1, 'day')) {
    days.push(day.format(ISO));
  }

  return days;
}


/* --------
 * Component Definition
 * -------- */

function YearCalendarBase(props: YearCalendarProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    dayMeta,
    defaultValue,
    defaultYear,
    disabled: ownDisabled = false,
    isDateUnavailable,
    labels,
    locale,
    max,
    min,
    name,
    onBlur,
    onDayPress,
    onDaysPress,
    onValueChange,
    onYearChange,
    readOnly = false,
    ref,
    renderDay,
    value,
    year,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();
  useNonNativeFieldLabel();

  const baseId = React.useId();


  // ----
  // Internal State
  // ----
  const selecting = onDayPress === undefined;
  const disabled = ownDisabled || field.disabled;
  const intlLocale = locale ?? dayjs.locale();
  const today = dayjs().startOf('day');

  const [ ownValue, setOwnValue ] = React.useState<readonly string[]>(defaultValue ?? EMPTY);
  const chosen = value ?? ownValue;

  const [ ownYear, setOwnYear ] = React.useState<number>(() => (
    defaultYear ?? (chosen.length > 0 ? dayjs(chosen[0]).year() : today.year())
  ));
  const shownYear = year ?? ownYear;

  const [ focusedDay, setFocusedDay ] = React.useState<string | null>(null);

  /** The stretch being dragged across, drawn as a ring on its days until the pointer lets go */
  const [ stretch, setStretch ] = React.useState<{ from: string; to: string } | null>(null);

  const rootRef = React.useRef<HTMLDivElement>(null);
  const moveFocusRef = React.useRef(false);

  /** The day a Shift press reaches from: the last one pressed */
  const anchorRef = React.useRef<string | null>(null);

  /** A click that ends a drag on a day is the drag's, not a press */
  const suppressClickRef = React.useRef(false);


  // ----
  // Computed Values
  // ----
  const chosenSet = new Set(chosen);
  const minDay = min ? dayjs(min) : null;
  const maxDay = max ? dayjs(max) : null;

  /**
   * The one stop of Tab in the whole year: the day last reached, while it is in the year shown; else
   * today, the first day chosen, or the first of January
   */
  const active = ((): string => {
    if (focusedDay !== null && dayjs(focusedDay).year() === shownYear) {
      return focusedDay;
    }

    if (today.year() === shownYear) {
      return today.format(ISO);
    }

    return chosen.find((day) => dayjs(day).year() === shownYear) ?? `${shownYear}-01-01`;
  })();


  // ----
  // Lifecycle Events
  // ----
  /** After a move of the keyboard, the focus follows the day reached, in this year or the next */
  React.useEffect(() => {
    if (!moveFocusRef.current) {
      return;
    }

    moveFocusRef.current = false;
    rootRef.current?.querySelector<HTMLElement>(`[data-day="${active}"]`)?.focus();
  });


  // ----
  // Handlers
  // ----
  const isUnavailable = (day: Dayjs): boolean => (
    (minDay !== null && day.isBefore(minDay, 'day'))
    || (maxDay !== null && day.isAfter(maxDay, 'day'))
    || (isDateUnavailable?.(day.format(ISO)) ?? false)
  );

  const changeYear = (next: number): void => {
    if (year === undefined) {
      setOwnYear(next);
    }

    onYearChange?.(next);
  };

  /** Moves the focus to a day, within the limits, turning the year when the day is in another */
  const goTo = (target: Dayjs): void => {
    const day = minDay !== null && target.isBefore(minDay, 'day') ? minDay
      : maxDay !== null && target.isAfter(maxDay, 'day') ? maxDay
        : target;

    moveFocusRef.current = true;
    setFocusedDay(day.format(ISO));

    if (day.year() !== shownYear) {
      changeYear(day.year());
    }
  };

  /** Chooses the days or takes them all out, in the value */
  const commitDays = (days: readonly string[], adding: boolean): void => {
    const next = new Set(chosen);

    days.forEach((each) => (adding ? next.add(each) : next.delete(each)));

    const sorted = [ ...next ].sort();

    if (value === undefined) {
      setOwnValue(sorted);
    }

    onValueChange?.(sorted);
  };

  /**
   * A stretch from one day to another, by a drag or by Shift: the days of it that can be pressed go to
   * `onDaysPress`, or are chosen or taken out together, the way `pivot` goes
   */
  const pressStretch = (from: string, to: string, pivot: string): void => {
    const days = daysBetween(from, to).filter((each) => !isUnavailable(dayjs(each)));

    anchorRef.current = to;
    setFocusedDay(to);

    if (onDayPress !== undefined) {
      onDaysPress?.(days);
      return;
    }

    if (!readOnly) {
      commitDays(days, !chosenSet.has(pivot));
    }
  };

  /** Whether a stretch does anything here: days chosen and not read only, or a caller of `onDaysPress` */
  const stretches = !disabled && (onDayPress === undefined ? !readOnly : onDaysPress !== undefined);

  /**
   * A press on a day: the caller's, with `onDayPress`; else it chooses the day or takes it back. With
   * Shift, the stretch from the last day pressed
   */
  const press = (day: Dayjs, event: YearCalendarPressEvent): void => {
    const iso = day.format(ISO);
    const anchor = anchorRef.current;

    setFocusedDay(iso);

    if (disabled || isUnavailable(day)) {
      return;
    }

    if (event.shiftKey && stretches && anchor !== null && anchor !== iso) {
      pressStretch(anchor, iso, iso);
      return;
    }

    anchorRef.current = iso;

    if (onDayPress !== undefined) {
      onDayPress(iso, event);
      return;
    }

    if (!readOnly) {
      commitDays([ iso ], !chosenSet.has(iso));
    }
  };

  /** The day under a point of the screen, inside this calendar */
  const dayAt = (x: number, y: number): string | null => {
    const element = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-day]');

    return element && rootRef.current?.contains(element) ? element.dataset.day ?? null : null;
  };

  /**
   * A drag across days marks the stretch: at once with a mouse or a pen, after a hold under a finger so a
   * swipe still scrolls the page. The days it crosses are ringed; on letting go the stretch is pressed,
   * Esc drops it. A press that never leaves its day stays a click
   */
  const handleDayPointerDown = (iso: string, event: React.PointerEvent<HTMLElement>): void => {
    if (!stretches || event.button !== 0 || event.shiftKey) {
      return;
    }

    const touch = event.pointerType === 'touch';
    const drag = { from: iso, to: iso, painting: !touch, x: event.clientX, y: event.clientY, timer: 0 };
    const { pointerId } = event;

    /** Every listener of the drag goes with one abort */
    const listening = new AbortController();
    const { signal } = listening;

    const stop = (): void => {
      window.clearTimeout(drag.timer);
      listening.abort();
      setStretch(null);
    };

    const handleMove = (moved: PointerEvent): void => {
      if (moved.pointerId !== pointerId) {
        return;
      }

      if (!drag.painting) {
        if (Math.hypot(moved.clientX - drag.x, moved.clientY - drag.y) > TOUCH_SLOP) {
          stop();
        }
        return;
      }

      const day = dayAt(moved.clientX, moved.clientY);

      if (day !== null && day !== drag.to) {
        drag.to = day;
        setStretch({ from: drag.from, to: day });
      }
    };

    const handleUp = (released: PointerEvent): void => {
      if (released.pointerId !== pointerId) {
        return;
      }

      stop();

      if (drag.painting && drag.from !== drag.to) {
        moveFocusRef.current = true;
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        });
        pressStretch(drag.from, drag.to, drag.from);
      }
    };

    const handleKey = (key: KeyboardEvent): void => {
      if (key.key === 'Escape') {
        key.preventDefault();
        key.stopPropagation();
        stop();
      }
    };

    /** While a finger marks days, the page does not scroll under it */
    const handleTouchMove = (moved: TouchEvent): void => {
      if (drag.painting) {
        moved.preventDefault();
      }
    };

    window.addEventListener('pointermove', handleMove, { signal });
    window.addEventListener('pointerup', handleUp, { signal });
    window.addEventListener('pointercancel', stop, { signal });
    window.addEventListener('keydown', handleKey, { capture: true, signal });
    window.addEventListener('touchmove', handleTouchMove, { passive: false, signal });

    if (touch) {
      drag.timer = window.setTimeout(() => {
        drag.painting = true;
        setStretch({ from: iso, to: iso });
      }, TOUCH_HOLD);
    }
  };

  /** The keys of a grid, across the months: a day, a week, the ends of the week, a month, with Shift a year */
  const handleDayKeyDown = (day: Dayjs, event: React.KeyboardEvent<HTMLElement>): void => {
    const weekStart = intlWeekStart(intlLocale) ?? dayjs.Ls[intlLocale]?.weekStart ?? 0;
    const startOfWeek = day.subtract((day.day() - weekStart + 7) % 7, 'day');

    const moves: Record<string, () => Dayjs> = {
      ArrowLeft : () => day.subtract(1, 'day'),
      ArrowRight: () => day.add(1, 'day'),
      ArrowUp   : () => day.subtract(1, 'week'),
      ArrowDown : () => day.add(1, 'week'),
      Home      : () => startOfWeek,
      End       : () => startOfWeek.add(6, 'day'),
      PageUp    : () => day.subtract(1, event.shiftKey ? 'year' : 'month'),
      PageDown  : () => day.add(1, event.shiftKey ? 'year' : 'month')
    };

    const move = moves[event.key];

    if (move) {
      event.preventDefault();
      goTo(move());
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      press(day, event);
    }
  };

  /**
   * Space presses on its way down, in `handleDayKeyDown`: the click a button fires on its way up (Firefox
   * fires it even after a refused keydown) would press the day a second time
   */
  const handleDayKeyUp = (event: React.KeyboardEvent<HTMLElement>): void => {
    if (event.key === ' ') {
      event.preventDefault();
    }
  };

  /** The focus left the whole calendar, not one day for another */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      onBlur?.(event);
    }
  };


  // ----
  // Component Render
  // ----
  const weekStart = intlWeekStart(intlLocale) ?? dayjs.Ls[intlLocale]?.weekStart ?? 0;
  const firstOfYear = dayjs(`${shownYear}-01-01`);

  const longDay = new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const shortWeekday = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });
  const longWeekday = new Intl.DateTimeFormat(intlLocale, { weekday: 'long' });
  const monthName = new Intl.DateTimeFormat(intlLocale, { month: 'long' });

  /** The seven days of a week, from the first day of the language, for the names over the columns */
  const firstWeekday = firstOfYear.subtract((firstOfYear.day() - weekStart + 7) % 7, 'day');
  const weekdays = Array.from({ length: 7 }, (_, index) => firstWeekday.add(index, 'day'));

  const selectionLabels = selecting ? labels as YearCalendarSelectionLabels : null;
  const yearCount = chosen.filter((day) => day.startsWith(`${shownYear}-`)).length;

  const previousDisabled = disabled || (minDay !== null && minDay.year() >= shownYear);
  const nextDisabled = disabled || (maxDay !== null && maxDay.year() <= shownYear);

  return (
    <Stack
      ref={rootRef}
      gap={'md'}
      role={'group'}
      aria-labelledby={field.labelId}
      data-slot={'year-calendar'}
      data-mode={selecting ? 'select' : 'press'}
      data-year={shownYear}
      data-readonly={readOnly || undefined}
      data-disabled={disabled || undefined}
      data-invalid={field.invalid || undefined}
      data-stretching={stretch !== null || undefined}
      className={cn(baseClasses, className)}
      onBlur={handleBlur}
      {...rest}
    >
      <Stack gap={'sm'} data-slot={'year-calendar-header'} direction={'horizontal'} align={'center'} justify={'between'}>
        <Stack gap={1} data-slot={'year-calendar-nav'} direction={'horizontal'} align={'center'}>
          <IconButton
            data-slot={'year-calendar-previous'}
            label={labels.previousYear}
            icon={<ArrowGlyph direction={'left'} />}
            size={'sm'}
            disabled={previousDisabled}
            className={HEAD_BUTTON}
            onClick={() => changeYear(shownYear - 1)}
          />
          <span data-slot={'year-calendar-title'} aria-live={'polite'} className={'min-w-12 text-center font-semibold tabular-nums'}>
            {shownYear}
          </span>
          <IconButton
            data-slot={'year-calendar-next'}
            label={labels.nextYear}
            icon={<ArrowGlyph direction={'right'} />}
            size={'sm'}
            disabled={nextDisabled}
            className={HEAD_BUTTON}
            onClick={() => changeYear(shownYear + 1)}
          />
        </Stack>
        {selectionLabels !== null && (
          <span data-slot={'year-calendar-count'} aria-live={'polite'} className={'text-sm text-muted-foreground'}>
            {selectionLabels.count(yearCount)}
          </span>
        )}
      </Stack>

      <Grid gap={'lg'} data-slot={'year-calendar-months'} style={{ gridTemplateColumns: MONTHS_TEMPLATE }}>
        {Array.from({ length: 12 }, (_, index) => firstOfYear.month(index)).map((month) => {
          const monthId = `${baseId}-month-${month.month()}`;
          const offset = (month.day() - weekStart + 7) % 7;
          const length = month.daysInMonth();
          const cells = Array.from({ length: GRID_DAYS }, (_, cell) => (
            cell >= offset && cell < offset + length ? month.date(cell - offset + 1) : null
          ));
          const weeks = Array.from({ length: 6 }, (_, row) => cells.slice(row * 7, row * 7 + 7));
          const monthPrefix = month.format('YYYY-MM-');
          const monthChosen = chosen.filter((day) => day.startsWith(monthPrefix)).length;

          /** An empty count, the way a caller says nothing for a month with no day, draws no slot at all */
          const monthCountText = selectionLabels?.monthCount?.(monthChosen) ?? '';

          return (
            <Stack gap={1} key={month.month()} data-slot={'year-calendar-month'} data-month={month.month() + 1}>
              <Stack
                gap={'sm'}
                data-slot={'year-calendar-month-header'}
                direction={'horizontal'}
                align={'baseline'}
                justify={'between'}
                className={'px-1'}
              >
                <span id={monthId} data-slot={'year-calendar-month-name'} className={'text-sm font-semibold'}>
                  {capitalize(monthName.format(month.toDate()))}
                </span>
                {monthCountText !== '' && (
                  <span data-slot={'year-calendar-month-count'} className={'text-xs text-muted-foreground'}>
                    {monthCountText}
                  </span>
                )}
              </Stack>

              <div
                role={'grid'}
                aria-labelledby={monthId}
                aria-multiselectable={selecting || undefined}
                aria-readonly={(selecting && readOnly) || undefined}
                data-slot={'year-calendar-grid'}
              >
                <Stack gap={0} role={'row'} data-slot={'year-calendar-weekdays'} columns={7}>
                  {weekdays.map((weekday) => (
                    <Stack
                      gap={0}
                      as={'span'}
                      key={weekday.day()}
                      role={'columnheader'}
                      aria-label={longWeekday.format(weekday.toDate())}
                      data-slot={'year-calendar-weekday'}
                      direction={'horizontal'}
                      align={'center'}
                      justify={'center'}
                      className={'h-7 text-xs font-semibold text-muted-foreground'}
                    >
                      {shortWeekday.format(weekday.toDate()).slice(0, 2)}
                    </Stack>
                  ))}
                </Stack>

                {weeks.map((week, row) => (
                  <Stack gap={0} key={row} role={'row'} data-slot={'year-calendar-week'} columns={7}>
                    {week.map((day, column) => {
                      if (day === null) {
                        return <div key={column} role={'gridcell'} data-slot={'year-calendar-cell'} className={'p-px'} />;
                      }

                      const iso = day.format(ISO);
                      const meta = dayMeta?.(iso);
                      const selected = selecting && chosenSet.has(iso);
                      const isToday = day.isSame(today, 'day');
                      const weekend = day.day() === 0 || day.day() === 6;
                      const unavailable = isUnavailable(day);
                      const colored = hasDataColor(meta?.color);
                      const painted = colored || meta?.tone !== undefined;
                      const isActive = iso === active;
                      const inStretch = stretch !== null
                        && iso >= (stretch.from < stretch.to ? stretch.from : stretch.to)
                        && iso <= (stretch.from < stretch.to ? stretch.to : stretch.from);

                      const fill = colored ? DATA_COLOR_CLASSES.soft
                        : meta?.tone !== undefined ? TONE_CLASSES.soft[meta.tone]
                          : DAY_PLAIN;

                      const state: YearCalendarDayState = {
                        date : day.date(),
                        today: isToday,
                        meta,
                        selected,
                        unavailable,
                        weekend
                      };

                      return (
                        <div
                          key={iso}
                          role={'gridcell'}
                          aria-selected={selecting ? selected : undefined}
                          data-slot={'year-calendar-cell'}
                          className={'p-px'}
                        >
                          <Stack
                            gap={0}
                            as={'button'}
                            type={'button'}
                            ref={isActive ? ref : undefined}
                            tabIndex={isActive ? 0 : -1}
                            disabled={disabled}
                            aria-label={meta?.hint ? `${longDay.format(day.toDate())}, ${meta.hint}` : longDay.format(day.toDate())}
                            aria-disabled={unavailable || undefined}
                            aria-current={isToday ? 'date' : undefined}
                            title={meta?.hint}
                            data-day={iso}
                            data-slot={'year-calendar-day'}
                            data-field-control={isActive || undefined}
                            data-selected={selected || undefined}
                            data-today={isToday || undefined}
                            data-weekend={weekend || undefined}
                            data-muted={meta?.muted || undefined}
                            data-unavailable={unavailable || undefined}
                            data-tone={colored ? 'color' : meta?.tone}
                            data-color={colored ? meta?.color : undefined}
                            data-custom={renderDay !== undefined || undefined}
                            data-in-stretch={inStretch || undefined}
                            direction={'horizontal'}
                            align={'center'}
                            justify={'center'}
                            className={cn(DAY, fill, painted && DAY_PAINTED, !painted && !selected && DAY_QUIET)}
                            style={colored ? dataColorStyle(meta?.color as string, 'soft') as React.CSSProperties : undefined}
                            onClick={(event: React.MouseEvent<HTMLElement>) => {
                              if (suppressClickRef.current) {
                                suppressClickRef.current = false;
                                return;
                              }

                              press(day, event);
                            }}
                            onPointerDown={(event: React.PointerEvent<HTMLElement>) => handleDayPointerDown(iso, event)}
                            onKeyDown={(event: React.KeyboardEvent<HTMLElement>) => handleDayKeyDown(day, event)}
                            onKeyUp={handleDayKeyUp}
                          >
                            {renderDay === undefined ? day.date() : renderDay(iso, state)}
                          </Stack>
                        </div>
                      );
                    })}
                  </Stack>
                ))}
              </div>
            </Stack>
          );
        })}
      </Grid>

      {selecting && name !== undefined && chosen.map((day) => <input key={day} type={'hidden'} name={name} value={day} />)}
    </Stack>
  );

}

YearCalendarBase.displayName = 'YearCalendar';


/**
 * A whole year, month by month, whose days are chosen or pressed.
 *
 * ```tsx
 * const [ days, setDays ] = React.useState<string[]>([]);
 *
 * <YearCalendar
 *   value={days}
 *   onValueChange={setDays}
 *   dayMeta={(day) => (day.endsWith('-12-25') ? { muted: true, hint: 'Christmas Day' } : undefined)}
 *   labels={{ previousYear: 'Previous year', nextYear: 'Next year', count: (count) => `${count} days` }}
 * />
 *
 * <YearCalendar
 *   onDayPress={(day) => setOpened(day)}
 *   dayMeta={(day) => (day.endsWith('-01') ? { tone: 'info' } : undefined)}
 *   labels={{ previousYear: 'Previous year', nextYear: 'Next year' }}
 * />
 * ```
 *
 * Twelve months in a grid that wraps by its width, a month at least seven days of 32px, six weeks each so
 * the months of a row line up; the arrows and the keyboard turn the year. Two ways to use it, one or the
 * other: the days **chosen**, a `string[]` of ISO days in order (`value`, `onValueChange`), a press adding
 * or taking a day, a drag across days or Shift every day of the stretch, with their count in the header and
 * announced; or the days **pressed**, `onDayPress`, the caller deciding what a press does and the calendar
 * choosing nothing, and `onDaysPress` the days of a stretch, dragged or reached with Shift. A drag starts at
 * once with a mouse or a pen, after a hold of 250ms under a finger so a swipe still scrolls; its days are
 * ringed (`data-in-stretch`) until the pointer lets go, Esc drops it. `dayMeta` gives a day a `tone` or a
 * `color` from the data, its soft fill, `muted` and a `hint`; `renderDay` draws its content.
 *
 * The keyboard of a grid across the twelve months: one Tab stop, the arrows by day and week, Home and End
 * to the ends of the week, Page Up and Down by month, with Shift by year, Enter and Space to press, with
 * Shift to reach from the last day pressed. Each month is a `grid` named by its month.
 *
 * Bound as `options`, with `[]` as the empty value, as `TagsInput`: a schema with `.min(1)` makes it
 * required. A month is at least `--year-calendar-month-width` wide (14rem) before the months wrap. Slots:
 * `year-calendar` (with `data-mode`, `data-year`, `data-readonly`, `data-disabled`, `data-invalid`,
 * `data-stretching`), `year-calendar-header`,
 * `year-calendar-nav`, `year-calendar-previous`, `year-calendar-title`, `year-calendar-next`,
 * `year-calendar-count`, `year-calendar-months`, `year-calendar-month` (with `data-month`),
 * `year-calendar-month-header`, `year-calendar-month-name`, `year-calendar-month-count`,
 * `year-calendar-grid`, `year-calendar-weekdays`, `year-calendar-weekday`, `year-calendar-week`,
 * `year-calendar-cell` and `year-calendar-day` (with `data-day`, `data-selected`, `data-today`,
 * `data-weekend`, `data-muted`, `data-unavailable`, `data-tone`, `data-color`, `data-custom`,
 * `data-in-stretch`).
 */
export const YearCalendar = bindable(YearCalendarBase, {
  kind: 'options',
  bind: (field: BoundValue<string[]>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? EMPTY,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
