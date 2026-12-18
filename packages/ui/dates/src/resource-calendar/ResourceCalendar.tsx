'use client';

import * as React from 'react';

import dayjs from 'dayjs';

import { cn, DATA_COLOR_CLASSES, dataColorStyle, hasDataColor, splitBaseProps, TONE_CLASSES } from '@proedis/ui/core';

import { Grid, Stack } from '@proedis/ui/layout';
import { Skeleton, VisuallyHidden } from '@proedis/ui/primitives';

import { Button, IconButton } from '@proedis/ui/actions/button';

import type { BaseProps } from '@proedis/ui/core';
import type { Dayjs } from 'dayjs';
import { ArrowGlyph } from '../calendar/ArrowGlyph';
import {
  alignedStart,
  daysOf,
  DEFAULT_SPAN,
  ISO,
  placeRow,
  shiftedStart,
  shownSpan,
  shownStart,
  spanEnd
} from './resourceCalendarModel';

import type { DayMeta } from '../calendar/Calendar';
import type {
  CalendarDay,
  PlacedPeriod,
  ResourceCalendarPeriod,
  ResourceCalendarResource,
  ResourceCalendarSpan
} from './resourceCalendarModel';


/* --------
 * Types Definition
 * -------- */

/** The words of the calendar: its buttons, and the head of the column of the resources */
export interface ResourceCalendarLabels {
  readonly previous: string;
  readonly next: string;
  readonly today: string;

  /** The head of the column of the resources, `"Operators"`. Left out, the corner stays empty */
  readonly resources?: string;
}

/** The days shown, both included, as ISO days */
export interface ResourceCalendarRange {
  readonly from: string;
  readonly to: string;
}

/** What `renderPeriod` is told about the bar it draws */
export interface ResourceCalendarPeriodState {
  /** How many of the days shown it covers */
  readonly days: number;

  /** It began before the first day shown */
  readonly clippedStart: boolean;

  /** It ends after the last day shown */
  readonly clippedEnd: boolean;

  /** It has no end */
  readonly open: boolean;
}

/** The day of a resource pressed: an empty one, where something can be created */
export interface ResourceCalendarDayPress<TResource extends ResourceCalendarResource> {
  readonly resource: TResource;
  readonly day: string;
}

/** The press on a day or a period, from the pointer or from Enter and Space */
export type ResourceCalendarPressEvent = React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>;

export interface StrictResourceCalendarProps<
  TResource extends ResourceCalendarResource = ResourceCalendarResource,
  TPeriod extends ResourceCalendarPeriod = ResourceCalendarPeriod
> extends BaseProps {
  /** The rows, in the order shown: the order and the filters are the caller's */
  resources: readonly TResource[];

  /** The periods of every row, matched to their row by `resourceId`, in any order */
  periods: readonly TPeriod[];

  /** Draws the head of a row: a `Person`, an `Item` with the icon of a vehicle. Left out, the `resourceLabel` */
  renderResource?: (resource: TResource) => React.ReactNode;

  /** The name of a row as text, for the name of each of its days, and its head when nothing draws it */
  resourceLabel: (resource: TResource) => string;

  /** Draws the content of a bar in place of its label: the bar stays the calendar's */
  renderPeriod?: (period: TPeriod, state: ResourceCalendarPeriodState) => React.ReactNode;

  /**
   * The language of the names of the days and months and of the first day of the week, as dayjs and `Intl`
   * know it. Defaults to the locale dayjs has
   */
  locale?: string;

  /**
   * How much is shown at a time, and how far the arrows move: `{ weeks: 1 }`, `{ months: 3 }`, a whole count of
   * one at least. Defaults to a month. A new kind of span shows the one holding the first day shown, from its start
   */
  span?: ResourceCalendarSpan;

  /** The first day shown, `"2027-01-01"`, controlled. Left out, the calendar keeps its own */
  from?: string;

  /** The first day shown first. Left out, the start of the week or of the month of today, by the `span` */
  defaultFrom?: string;

  /**
   * Called with the days shown: once when the calendar opens, then whenever the arrows, Today, the keyboard,
   * a new `span` or a new `from` show other days. The same days are never reported twice in a row
   */
  onRangeChange?: (range: ResourceCalendarRange) => void;

  /** What a day says besides its date, the same for every row: a holiday `muted`, with its name as `hint` */
  dayMeta?: (day: string) => DayMeta | undefined;

  /** A press on a period: its bar, or a day it covers */
  onPeriodPress?: (period: TPeriod, event: ResourceCalendarPressEvent) => void;

  /** A press on a day of a resource that no period covers */
  onDayPress?: (press: ResourceCalendarDayPress<TResource>, event: ResourceCalendarPressEvent) => void;

  /** What stands in place of the rows when there is none: an `EmptyState` */
  empty?: React.ReactNode;

  labels: ResourceCalendarLabels;

  ref?: React.Ref<HTMLDivElement>;
}

/** A name is required: the grid is a landmark of the page for a screen reader */
export type ResourceCalendarNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string };

/** While the periods are read, rows of skeleton stand in their place and `loadingLabel` is announced */
export type ResourceCalendarLoadingProps =
  | { loading?: false; loadingLabel?: string }
  | { loading: boolean; loadingLabel: string };

export type ResourceCalendarProps<
  TResource extends ResourceCalendarResource = ResourceCalendarResource,
  TPeriod extends ResourceCalendarPeriod = ResourceCalendarPeriod
> = StrictResourceCalendarProps<TResource, TPeriod>
  & ResourceCalendarNameProps
  & ResourceCalendarLoadingProps
  & Omit<React.ComponentProps<'div'>, keyof StrictResourceCalendarProps | 'aria-label' | 'aria-labelledby' | 'children'>;

export type {
  ResourceCalendarPeriod,
  ResourceCalendarResource,
  ResourceCalendarSpan
} from './resourceCalendarModel';


/* --------
 * Constants Definition
 * -------- */

/**
 * The tracks of every row: the column of the heads, then one per day. Inline, since the count of days is the
 * data's; the two widths are variables of the theme, with their defaults here
 */
const HEAD_WIDTH = 'var(--resource-calendar-header-width, min(12rem, 40vw))';
const DAY_WIDTH = 'var(--resource-calendar-day-width, 2.5rem)';

const SKELETON_ROWS = 5;

/** A day of a row: its shading, its focus over the bars, the pointer when a press does something */
const CELL = [
  'min-h-8 border-e border-border/60 outline-none',
  'data-weekend:bg-muted/60 data-muted:bg-muted/60 data-today:bg-primary/5',
  'data-pressable:cursor-pointer data-pressable:hover:bg-accent',
  'focus-visible:z-2 focus-visible:bg-transparent focus-visible:outline-2 focus-visible:outline-solid',
  'focus-visible:-outline-offset-2 focus-visible:outline-ring'
].join(' ');

/**
 * A bar: under the pointer of its days, which take the press and the focus. Clipped, not hidden: a hidden
 * overflow is a scroll container, and the label could no longer stick beside the heads
 */
const BAR = [
  'pointer-events-none relative z-1 mx-px my-0.5 h-7 min-w-0 overflow-clip rounded-sm px-2 text-xs font-medium',
  'data-clipped-start:rounded-s-none data-clipped-end:rounded-e-none',
  'data-open:rounded-e-none data-open:mask-r-from-75%'
].join(' ');


/* --------
 * Helpers
 * -------- */

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1);
}

/** The cell of a row and a day, inside this calendar */
function cellSelector(resourceId: string, day: string): string {
  return `[data-resource="${CSS.escape(resourceId)}"][data-day="${day}"]`;
}


/* --------
 * Sub Components
 * -------- */

function SkeletonRows(): React.ReactNode {
  return Array.from({ length: SKELETON_ROWS }, (_, index) => (
    <Stack key={index} direction={'horizontal'} align={'center'} gap={'sm'} data-slot={'resource-calendar-skeleton'}>
      <Stack gap={0} data-slot={'resource-calendar-skeleton-head'} className={'shrink-0'} style={{ width: HEAD_WIDTH }}>
        <Skeleton shape={'block'} className={'h-8'} />
      </Stack>
      <Skeleton shape={'block'} className={'h-8 flex-1'} />
    </Stack>
  ));
}


/* --------
 * Component Definition
 * -------- */

/**
 * The periods of many resources across many days: a row per resource, a column per day, a bar per period.
 *
 * ```tsx
 * <ResourceCalendar
 *   aria-label={'Absences'}
 *   resources={operators}
 *   periods={absences.map((absence) => ({
 *     id: absence.id, resourceId: absence.operatorId, start: absence.start, end: absence.end,
 *     label: absence.type.name, color: absence.type.color
 *   }))}
 *   resourceLabel={(operator) => operator.fullName}
 *   onRangeChange={setRange}
 *   onPeriodPress={(period) => openAbsence(period.id)}
 *   onDayPress={({ resource, day }) => createAbsence(resource.id, day)}
 *   labels={{ previous: 'Previous month', next: 'Next month', today: 'Today', resources: 'Operators' }}
 * />
 * ```
 *
 * `span` sets what is shown at a time and how far the arrows move, `{ months: 1 }` by default or
 * `{ weeks: 1 }`; Today shows the span holding today, from the start of its week or month.
 * `onRangeChange` reports the days shown when the calendar opens and after every move, the days to read
 * from the server; `resourceCalendarRange` computes the first ones beforehand. The head of the rows and the
 * days stay in place while the grid scrolls inside its frame: give the root a height to keep many rows in
 * view. A period covers every local day it touches; periods sharing a day go into lanes and the row grows.
 * An open period runs to the last day shown and fades; one cut by the edges of the days shown loses its
 * corner there. The colour is a `tone` or a `color` from the data, the soft fill of `IconBox`.
 *
 * The bars let the pointer through: a press lands on a day, and the lane under the pointer says which
 * period it meant, an empty lane the period on top; a day no period covers calls `onDayPress`. The keyboard
 * of a grid, one Tab stop: the arrows by day and row, into the span before or after at the edges, Home and
 * End to the ends of the row (with Ctrl, of the grid), Page Up and Down by a span, Enter and Space to press
 * the first period of the day or the day. Each day of a row is named by the resource, its date, its hint and
 * its periods.
 *
 * The widths read `--resource-calendar-header-width` (`min(12rem, 40vw)`) and
 * `--resource-calendar-day-width` (2.5rem). Slots: `resource-calendar` (with `data-span`, `data-from`,
 * `data-loading`), `resource-calendar-toolbar`, `resource-calendar-nav`, `resource-calendar-previous`,
 * `resource-calendar-today`, `resource-calendar-next`, `resource-calendar-title`,
 * `resource-calendar-loading`, `resource-calendar-skeleton`, `resource-calendar-skeleton-head`,
 * `resource-calendar-empty`,
 * `resource-calendar-scroller`, `resource-calendar-grid`, `resource-calendar-head`,
 * `resource-calendar-corner`, `resource-calendar-month` (with `data-month`), `resource-calendar-month-name`,
 * `resource-calendar-day` (with `data-day`, `data-today`, `data-weekend`, `data-muted`),
 * `resource-calendar-weekday`, `resource-calendar-date`, `resource-calendar-row` (with `data-resource`,
 * `data-lanes`), `resource-calendar-resource` (holding `resource-calendar-resource-label` when nothing draws
 * it), `resource-calendar-cell` (with `data-day`, `data-today`,
 * `data-weekend`, `data-muted`, `data-covered`, `data-pressable`) and `resource-calendar-period` (with
 * `data-period`, `data-tone`, `data-color`, `data-open`, `data-clipped-start`, `data-clipped-end`,
 * `data-custom`), with `resource-calendar-period-label`.
 */
export function ResourceCalendar<
  TResource extends ResourceCalendarResource,
  TPeriod extends ResourceCalendarPeriod = ResourceCalendarPeriod
>(props: ResourceCalendarProps<TResource, TPeriod>): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    className,
    dayMeta,
    defaultFrom,
    empty,
    from,
    labels,
    loading = false,
    loadingLabel,
    locale,
    onDayPress,
    onPeriodPress,
    onRangeChange,
    periods,
    renderPeriod,
    renderResource,
    resourceLabel,
    resources,
    span: ownSpan = DEFAULT_SPAN,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal State
  // ----
  const intlLocale = locale ?? dayjs.locale();
  const span = shownSpan(ownSpan);
  const spanKind = 'weeks' in span ? 'weeks' : 'months';

  const [ ownFrom, setOwnFrom ] = React.useState<string>(() => shownStart(defaultFrom, span, intlLocale).format(ISO));

  /**
   * The kind of span the days kept here were aligned to: a week shown from the first of a month would start
   * on any day, and a month from a Monday would end on the 13th. A new kind aligns them again, at once
   */
  const [ alignedTo, setAlignedTo ] = React.useState(spanKind);

  if (alignedTo !== spanKind) {
    setAlignedTo(spanKind);
    setOwnFrom(alignedStart(dayjs(ownFrom), span, intlLocale).format(ISO));
  }

  /** The cell last reached, by its row and its day: the one stop of Tab while it is shown */
  const [ focused, setFocused ] = React.useState<{ resourceId: string; day: string } | null>(null);

  const gridRef = React.useRef<HTMLDivElement>(null);
  const moveFocusRef = React.useRef(false);

  /** The days last reported to `onRangeChange`, so the same days are never reported twice in a row */
  const reportedRef = React.useRef<string | null>(null);


  // ----
  // Computed Values
  // ----
  const firstDay = shownStart(from ?? ownFrom, span, intlLocale);
  const lastDay = spanEnd(firstDay, span);
  const days = daysOf(firstDay, lastDay);
  const firstIso = days[0].iso;
  const lastIso = days[days.length - 1].iso;

  const byResource = new Map<string, TPeriod[]>();

  periods.forEach((period) => {
    const list = byResource.get(period.resourceId);

    if (list === undefined) {
      byResource.set(period.resourceId, [ period ]);
    }
    else {
      list.push(period);
    }
  });

  const rows = resources.map((resource) => ({ resource, ...placeRow(byResource.get(resource.id) ?? [], days) }));

  const todayIso = dayjs().format(ISO);
  const inView = (day: string): boolean => day >= firstIso && day <= lastIso;

  /** The one stop of Tab: the cell last reached, while shown; else today, or the first day, of the first row */
  const active = ((): { resourceId: string; day: string } | null => {
    if (resources.length === 0) {
      return null;
    }

    if (focused !== null && inView(focused.day) && resources.some((resource) => resource.id === focused.resourceId)) {
      return focused;
    }

    return { resourceId: resources[0].id, day: inView(todayIso) ? todayIso : firstIso };
  })();


  // ----
  // Lifecycle Events
  // ----
  /** After a move of the keyboard, the focus follows the cell reached, on these days or the next ones */
  React.useEffect(() => {
    if (!moveFocusRef.current || active === null) {
      return;
    }

    moveFocusRef.current = false;
    gridRef.current?.querySelector<HTMLElement>(cellSelector(active.resourceId, active.day))?.focus();
  });


  /** The days shown, reported when the calendar opens and after any change the handlers below did not report */
  React.useEffect(() => {
    const key = `${firstIso}/${lastIso}`;

    if (reportedRef.current !== key) {
      reportedRef.current = key;
      onRangeChange?.({ from: firstIso, to: lastIso });
    }
  }, [ firstIso, lastIso, onRangeChange ]);


  // ----
  // Handlers
  // ----
  /**
   * Shows the span starting at `next`. The caller hears of it here, not after the render: with `from`
   * controlled, this report is the request to move
   */
  const showFrom = (next: Dayjs): void => {
    const nextIso = next.format(ISO);
    const nextTo = spanEnd(next, span).format(ISO);

    if (nextIso === firstIso) {
      return;
    }

    if (from === undefined) {
      setOwnFrom(nextIso);
    }

    reportedRef.current = `${nextIso}/${nextTo}`;
    onRangeChange?.({ from: nextIso, to: nextTo });
  };

  /** Reaches a day of a row, showing the span that holds it when it is out of the days shown */
  const goTo = (resourceId: string, target: Dayjs): void => {
    const iso = target.format(ISO);

    moveFocusRef.current = true;
    setFocused({ resourceId, day: iso });

    if (iso < firstIso) {
      showFrom(shiftedStart(firstDay, span, -1));
    }
    else if (iso > lastIso) {
      showFrom(shiftedStart(firstDay, span, 1));
    }
  };

  /** A press on a day: its first period, or the day itself when none covers it */
  const pressCell = (
    resource: TResource,
    day: CalendarDay,
    period: PlacedPeriod<TPeriod> | undefined,
    event: ResourceCalendarPressEvent
  ): void => {
    setFocused({ resourceId: resource.id, day: day.iso });

    if (period !== undefined) {
      onPeriodPress?.(period.period, event);
      return;
    }

    onDayPress?.({ resource, day: day.iso }, event);
  };

  /**
   * The bars let the pointer through to the days under them, so a click lands on a day: the lane under the
   * pointer says which of its periods it meant
   */
  const handleCellClick = (
    resource: TResource,
    day: CalendarDay,
    covering: readonly PlacedPeriod<TPeriod>[],
    lanes: number,
    event: React.MouseEvent<HTMLElement>
  ): void => {
    const box = event.currentTarget.getBoundingClientRect();
    /** A click with no point of its own (from a script, from assistive technology) reads as the top lane */
    const lane = Math.max(0, Math.min(lanes - 1, Math.floor(((event.clientY - box.top) / box.height) * lanes)));

    /** An empty lane of a day some period covers is a press on its top period: `onDayPress` is for an empty day */
    pressCell(resource, day, covering.find((each) => each.lane === lane) ?? covering[0], event);
  };

  /** The keys of a grid: a day, a row, the ends of the row and of the grid, a span with Page Up and Down */
  const handleCellKeyDown = (
    rowIndex: number,
    day: CalendarDay,
    covering: readonly PlacedPeriod<TPeriod>[],
    event: React.KeyboardEvent<HTMLElement>
  ): void => {
    const resource = resources[rowIndex];
    const toRow = (index: number): string => resources[Math.max(0, Math.min(resources.length - 1, index))].id;

    const moves: Record<string, () => [ string, Dayjs ]> = {
      ArrowLeft : () => [ resource.id, day.day.subtract(1, 'day') ],
      ArrowRight: () => [ resource.id, day.day.add(1, 'day') ],
      ArrowUp   : () => [ toRow(rowIndex - 1), day.day ],
      ArrowDown : () => [ toRow(rowIndex + 1), day.day ],
      Home      : () => [ event.ctrlKey || event.metaKey ? resources[0].id : resource.id, firstDay ],
      End       : () => [ event.ctrlKey || event.metaKey ? toRow(resources.length - 1) : resource.id, lastDay ],
      PageUp    : () => [ resource.id, shiftedStart(day.day, span, -1) ],
      PageDown  : () => [ resource.id, shiftedStart(day.day, span, 1) ]
    };

    const move = moves[event.key];

    if (move) {
      event.preventDefault();

      const [ resourceId, target ] = move();

      /** Page Up and Down show the span before or after, whatever day they land on */
      if (event.key === 'PageUp' || event.key === 'PageDown') {
        moveFocusRef.current = true;
        setFocused({ resourceId, day: target.format(ISO) });
        showFrom(shiftedStart(firstDay, span, event.key === 'PageUp' ? -1 : 1));
        return;
      }

      goTo(resourceId, target);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pressCell(resource, day, covering[0], event);
    }
  };


  // ----
  // Component Render
  // ----
  const longDay = new Intl.DateTimeFormat(intlLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const shortWeekday = new Intl.DateTimeFormat(intlLocale, { weekday: 'short' });
  const monthName = new Intl.DateTimeFormat(intlLocale, { month: 'long' });
  const monthYear = new Intl.DateTimeFormat(intlLocale, { month: 'long', year: 'numeric' });
  const shortMonthYear = new Intl.DateTimeFormat(intlLocale, { month: 'short', year: 'numeric' });
  const dayMonthYear = new Intl.DateTimeFormat(intlLocale, { day: 'numeric', month: 'short', year: 'numeric' });

  /** The days shown, in words: a month by its name, whole months by theirs, else from one day to the other */
  const title = ((): string => {
    const wholeMonths = firstDay.date() === 1 && lastDay.isSame(lastDay.endOf('month'), 'day');

    if (wholeMonths && firstDay.isSame(lastDay, 'month')) {
      return capitalize(monthYear.format(firstDay.toDate()));
    }

    if (wholeMonths) {
      return `${capitalize(shortMonthYear.format(firstDay.toDate()))} - ${capitalize(shortMonthYear.format(lastDay.toDate()))}`;
    }

    return `${dayMonthYear.format(firstDay.toDate())} - ${dayMonthYear.format(lastDay.toDate())}`;
  })();

  const metas = days.map((day) => dayMeta?.(day.iso));
  const dayNames = days.map((day, index) => {
    const hint = metas[index]?.hint;

    return hint ? `${longDay.format(day.day.toDate())}, ${hint}` : longDay.format(day.day.toDate());
  });

  /** The months shown, each over its days */
  const months = days.reduce<{ key: string; first: number; length: number; name: string }[]>((list, day, index) => {
    const key = day.iso.slice(0, 7);
    const last = list[list.length - 1];

    if (last !== undefined && last.key === key) {
      last.length += 1;
    }
    else {
      list.push({ key, first: index, length: 1, name: capitalize(monthName.format(day.day.toDate())) });
    }

    return list;
  }, []);

  /** A day is at least its width, and the days share what the frame has beyond them: a week fills it */
  const columns = `${HEAD_WIDTH} repeat(${days.length}, minmax(${DAY_WIDTH}, 1fr))`;
  const pressable = onDayPress !== undefined || onPeriodPress !== undefined;

  const toolbar = (
    <Stack gap={'sm'} data-slot={'resource-calendar-toolbar'} direction={'horizontal'} align={'center'} wrap>
      <Stack gap={1} data-slot={'resource-calendar-nav'} direction={'horizontal'} align={'center'}>
        <IconButton
          data-slot={'resource-calendar-previous'}
          label={labels.previous}
          icon={<ArrowGlyph direction={'left'} />}
          size={'sm'}
          fill={'ghost'}
          onClick={() => showFrom(shiftedStart(firstDay, span, -1))}
        />
        <Button
          data-slot={'resource-calendar-today'}
          size={'sm'}
          fill={'soft'}
          tone={'muted'}
          onClick={() => showFrom(alignedStart(dayjs(), span, intlLocale))}
        >
          {labels.today}
        </Button>
        <IconButton
          data-slot={'resource-calendar-next'}
          label={labels.next}
          icon={<ArrowGlyph direction={'right'} />}
          size={'sm'}
          fill={'ghost'}
          onClick={() => showFrom(shiftedStart(firstDay, span, 1))}
        />
      </Stack>
      <span data-slot={'resource-calendar-title'} aria-live={'polite'} className={'text-sm font-semibold'}>
        {title}
      </span>
    </Stack>
  );

  return (
    <Stack
      gap={'sm'}
      data-slot={'resource-calendar'}
      data-span={'weeks' in span ? 'weeks' : 'months'}
      data-from={firstIso}
      data-loading={loading || undefined}
      className={cn('min-h-0', baseClasses, className)}
      {...rest}
    >
      {toolbar}

      {loading && (
        <Stack gap={'sm'} role={'status'} aria-busy={'true'} data-slot={'resource-calendar-loading'}>
          {/* A live region announces its text, not its name */}
          <VisuallyHidden>{loadingLabel}</VisuallyHidden>
          <SkeletonRows />
        </Stack>
      )}

      {!loading && resources.length === 0 && empty !== undefined && (
        <Stack gap={0} data-slot={'resource-calendar-empty'}>{empty}</Stack>
      )}

      {!loading && (resources.length > 0 || empty === undefined) && (
        <Stack
          gap={0}
          data-slot={'resource-calendar-scroller'}
          className={'min-h-0 overflow-auto rounded-md border border-border'}
          style={{ scrollPaddingInlineStart: HEAD_WIDTH }}
        >
          <Stack
            gap={0}
            ref={gridRef}
            role={'grid'}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledBy}
            aria-readonly={!pressable || undefined}
            data-slot={'resource-calendar-grid'}
            className={'shrink-0'}
            style={{ minWidth: `calc(${HEAD_WIDTH} + ${days.length} * ${DAY_WIDTH})` }}
          >
            <Grid
              gap={0}
              role={'row'}
              data-slot={'resource-calendar-head'}
              className={'sticky top-0 z-4 border-b border-border bg-background'}
              style={{ gridTemplateColumns: columns, gridTemplateRows: 'auto auto' }}
            >
              <Stack
                gap={0}
                role={'columnheader'}
                data-slot={'resource-calendar-corner'}
                direction={'horizontal'}
                align={'end'}
                className={'sticky start-0 z-1 border-e border-border bg-background px-3 py-1.5 text-xs font-semibold text-muted-foreground'}
                style={{ gridColumn: 1, gridRow: '1 / 3' }}
              >
                {labels.resources}
              </Stack>
              {months.map((month) => (
                <span
                  key={month.key}
                  aria-hidden={'true'}
                  data-slot={'resource-calendar-month'}
                  data-month={month.key}
                  className={'border-e border-b border-border py-1 text-xs font-semibold'}
                  style={{ gridColumn: `${month.first + 2} / span ${month.length}`, gridRow: 1 }}
                >
                  {/* The name stays beside the heads while its month scrolls under them */}
                  <span
                    data-slot={'resource-calendar-month-name'}
                    className={'sticky inline-block max-w-full truncate px-2 align-top'}
                    style={{ insetInlineStart: HEAD_WIDTH }}
                  >
                    {month.name}
                  </span>
                </span>
              ))}
              {days.map((day, index) => (
                <Stack
                  gap={0}
                  key={day.iso}
                  role={'columnheader'}
                  aria-label={dayNames[index]}
                  title={metas[index]?.hint}
                  data-slot={'resource-calendar-day'}
                  data-day={day.iso}
                  data-today={day.today || undefined}
                  data-weekend={day.weekend || undefined}
                  data-muted={metas[index]?.muted || undefined}
                  align={'center'}
                  justify={'center'}
                  className={cn(
                    'border-e border-border/60 py-1 text-xs tabular-nums',
                    'data-weekend:bg-muted/60 data-weekend:text-muted-foreground',
                    'data-muted:bg-muted/60 data-muted:text-muted-foreground'
                  )}
                  style={{ gridColumn: index + 2, gridRow: 2 }}
                >
                  <span aria-hidden={'true'} data-slot={'resource-calendar-weekday'}>{shortWeekday.format(day.day.toDate()).slice(0, 2)}</span>
                  <Stack
                    gap={0}
                    as={'span'}
                    aria-hidden={'true'}
                    data-slot={'resource-calendar-date'}
                    align={'center'}
                    justify={'center'}
                    className={cn('size-6 rounded-full font-semibold', day.today && 'bg-primary text-primary-foreground')}
                  >
                    {day.day.date()}
                  </Stack>
                </Stack>
              ))}
            </Grid>

            {rows.map((row, rowIndex) => {
              const name = resourceLabel(row.resource);

              return (
                <Grid
                  gap={0}
                  key={row.resource.id}
                  role={'row'}
                  data-slot={'resource-calendar-row'}
                  data-resource={row.resource.id}
                  data-lanes={row.lanes}
                  className={'border-b border-border last:border-b-0'}
                  style={{ gridTemplateColumns: columns, gridTemplateRows: `repeat(${row.lanes}, auto)` }}
                >
                  <Stack
                    gap={0}
                    role={'rowheader'}
                    data-slot={'resource-calendar-resource'}
                    justify={'center'}
                    className={'sticky start-0 z-3 min-w-0 border-e border-border bg-background px-3 py-1'}
                    style={{ gridColumn: 1, gridRow: `1 / ${row.lanes + 1}` }}
                  >
                    {renderResource === undefined
                      ? <span data-slot={'resource-calendar-resource-label'} className={'truncate text-sm'}>{name}</span>
                      : renderResource(row.resource)}
                  </Stack>

                  {days.map((day, index) => {
                    const covering = row.covering[index];
                    const isActive = active !== null && active.resourceId === row.resource.id && active.day === day.iso;
                    const cellName = [ name, dayNames[index], ...covering.map((each) => each.period.label) ].join(', ');

                    return (
                      <div
                        key={day.iso}
                        role={'gridcell'}
                        tabIndex={isActive ? 0 : -1}
                        aria-label={cellName}
                        data-slot={'resource-calendar-cell'}
                        data-resource={row.resource.id}
                        data-day={day.iso}
                        data-today={day.today || undefined}
                        data-weekend={day.weekend || undefined}
                        data-muted={metas[index]?.muted || undefined}
                        data-covered={covering.length > 0 || undefined}
                        data-pressable={(covering.length > 0 ? onPeriodPress : onDayPress) !== undefined || undefined}
                        className={CELL}
                        style={{ gridColumn: index + 2, gridRow: `1 / ${row.lanes + 1}` }}
                        onClick={(event) => handleCellClick(row.resource, day, covering, row.lanes, event)}
                        onKeyDown={(event) => handleCellKeyDown(rowIndex, day, covering, event)}
                      />
                    );
                  })}

                  {row.placed.map((placed) => {
                    const colored = hasDataColor(placed.period.color);
                    const tone = placed.period.tone ?? 'primary';
                    const state: ResourceCalendarPeriodState = {
                      days        : placed.last - placed.first + 1,
                      clippedStart: placed.clippedStart,
                      clippedEnd  : placed.clippedEnd,
                      open        : placed.open
                    };

                    return (
                      <Stack
                        gap={0}
                        key={placed.period.id}
                        aria-hidden={'true'}
                        data-slot={'resource-calendar-period'}
                        data-period={placed.period.id}
                        data-tone={colored ? 'color' : tone}
                        data-color={colored ? placed.period.color : undefined}
                        data-open={placed.open || undefined}
                        data-clipped-start={placed.clippedStart || undefined}
                        data-clipped-end={placed.clippedEnd || undefined}
                        data-custom={renderPeriod !== undefined || undefined}
                        direction={'horizontal'}
                        align={'center'}
                        className={cn(BAR, TONE_CLASSES.soft[tone], colored && DATA_COLOR_CLASSES.soft)}
                        style={{
                          gridColumn: `${placed.first + 2} / ${placed.last + 3}`,
                          gridRow   : placed.lane + 1,
                          ...(colored ? dataColorStyle(placed.period.color as string, 'soft') : undefined)
                        } as React.CSSProperties}
                      >
                        {renderPeriod === undefined
                          ? (
                            <span
                              data-slot={'resource-calendar-period-label'}
                              className={'sticky min-w-0 truncate'}
                              style={{ insetInlineStart: `calc(${HEAD_WIDTH} + var(--spacing) * 2)` }}
                            >
                              {placed.period.label}
                            </span>
                          )
                          : renderPeriod(placed.period, state)}
                      </Stack>
                    );
                  })}
                </Grid>
              );
            })}
          </Stack>
        </Stack>
      )}
    </Stack>
  );

}


ResourceCalendar.displayName = 'ResourceCalendar';
