'use client';

import * as React from 'react';

import { Popover as PopoverPrimitive } from '@base-ui/react/popover';

import { splitBaseProps } from '@proedis/ui/core';
import { cn } from '@proedis/ui/core';

import { Stack } from '@proedis/ui/layout';

import { ClearGlyph } from '@proedis/ui/kit';
import { EMPTY_MARK } from '@proedis/ui/kit';

import { IconButton } from '@proedis/ui/actions/button';
import { LIST_POSITIONER, LIST_SIDE_OFFSET } from '@proedis/ui/kit';
import { handleRovingKeyDown } from '@proedis/ui/kit';

import { useFieldControl } from '@proedis/ui/forms/field';
import { useNonNativeFieldLabel } from '@proedis/ui/kit';
import { FieldShell } from '@proedis/ui/forms/field-shell';


import type { BaseProps } from '@proedis/ui/core';
import type { ControlSize } from '@proedis/ui/core';

import type { RovingKeyboardEvent } from '@proedis/ui/kit';
import { EMPTY_PARTS, EMPTY_TIME_RANGE, minutesOf, partsOf, readPastedTime, timeOf, timesEvery } from './timeText';
import { RANGE_SEPARATOR } from '../calendar/dateText';

import type { TimeParts, TimeRange } from './timeText';


/*
 * The field behind TimeInput and TimeRangePicker: one implementation, which a time and a period of a
 * day share down to the segments, the keys and the list of times. Private to the package, reached by
 * relative path; the two public components are thin, each with its own props, labels and binding, the
 * way DatePicker and RangeDatePicker share `datePickerField`.
 *
 * A time is typed in two segments, hours and minutes, each a spinbutton, as in DurationInput, but it is
 * a time of day and not a duration: nothing carries from the minutes into the hours, and the hours stop
 * at 23. The list opened by the clock offers the times every `step` minutes, for a pointer.
 */


/* --------
 * Types Definition
 * -------- */

export interface TimeInputLabels {
  /** The names of the two segments, read as the focus moves into them: "Hours", "Minutes" */
  readonly hours: string;
  readonly minutes: string;

  /** Name and tooltip of the clock button, and the name of the list it opens */
  readonly list: string;

  /** Name and tooltip of the x that empties the field */
  readonly clear: string;
}

export interface TimeRangePickerLabels {
  /** The names of the four segments: "Start hours", "Start minutes", "End hours", "End minutes" */
  readonly fromHours: string;
  readonly fromMinutes: string;
  readonly toHours: string;
  readonly toMinutes: string;

  /** The titles of the two columns of the list: "Start", "End" */
  readonly start: string;
  readonly end: string;

  /** Name and tooltip of the clock button, and the name of the list it opens */
  readonly list: string;

  /** Name and tooltip of the x that empties the field */
  readonly clear: string;
}

/** Why a time was not taken, for the caller to write the message. `null` once it is fine */
export type TimeValidity =
  | { readonly code: 'outOfRange' }
  | { readonly code: 'order' }
  | { readonly code: 'open' }
  | null;

/** What a time and a period share: everything but the value, its texts and how it is reported */
export interface CommonTimeFieldProps extends BaseProps {
  /** The minutes between two times of the list, and the jump of the arrows on the minutes. Defaults to 15 */
  step?: number;

  /** Limits, included, as `"08:00"` */
  min?: string;
  max?: string;

  /** Fills its column, the text growing and the buttons at the end; off, as wide as the times it holds. Defaults to `false` */
  block?: boolean;

  /** `sm` in bars and tables. Defaults to `md` */
  size?: ControlSize;

  /** No x */
  required?: boolean;

  readOnly?: boolean;
  disabled?: boolean;
  invalid?: boolean;

  /** The name the value is submitted under; a period submits `<name>.from` and `<name>.to` */
  name?: string;

  /** Told when the focus leaves the whole field, its list included */
  onBlur?: () => void;

  id?: string;

  /** Classes for the frame, last so they win */
  className?: string;
}

export interface StrictTimeInputProps extends CommonTimeFieldProps {
  /** `"08:30"`, or `null` for empty. Never a `Date` */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;

  /** Told on leaving the field what was wrong, or `null` */
  onValidityChange?: (validity: TimeValidity, field: 'time') => void;

  labels: TimeInputLabels;

  /** The hours, the element a form focuses on an error */
  ref?: React.Ref<HTMLSpanElement>;
}

export interface StrictTimeRangePickerProps extends CommonTimeFieldProps {
  /** Two `"08:30"`, each `null` while empty */
  value?: TimeRange;
  defaultValue?: TimeRange;
  onValueChange?: (value: TimeRange) => void;

  /** Told on leaving the field what was wrong with each end, or `null` */
  onValidityChange?: (validity: TimeValidity, field: 'from' | 'to') => void;

  labels: TimeRangePickerLabels;

  /** The hours of the start, the element a form focuses on an error */
  ref?: React.Ref<HTMLSpanElement>;
}

/** The private field: the props of either component, told apart by `mode` */
export type TimeFieldProps =
  | (StrictTimeInputProps & { mode: 'time' })
  | (StrictTimeRangePickerProps & { mode: 'range' });

type End = 'from' | 'to';

type Unit = 'hours' | 'minutes';

type Segment = `${End}.${Unit}`;

type Ends = Readonly<Record<End, TimeParts>>;


/* --------
 * Constants Definition
 * -------- */

/** An empty segment: two marks of a value missing, the hyphen of every empty value, never a long dash */
const EMPTY_SEGMENT = `${EMPTY_MARK}${EMPTY_MARK}`;

const DEFAULT_STEP = 15;

const LIMIT: Readonly<Record<Unit, number>> = { hours: 23, minutes: 59 };

/** What moves to the next segment, besides one that is full; in a period a dash moves to the end */
const SEPARATORS = new Set([ ':', '.', ',', ' ', '-' ]);

const SEGMENT = [
  'cursor-text rounded-sm px-0.5 outline-none caret-transparent',
  'focus:bg-primary-soft focus:text-primary-soft-foreground',
  'data-empty:text-placeholder'
].join(' ');

/** A time of the list: the corner of an item, the chosen one in the weight and colour of a choice */
const OPTION = [
  'min-h-8 shrink-0 cursor-pointer rounded-list-item px-3 text-sm tabular-nums outline-none select-none',
  'hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground',
  'aria-selected:font-semibold aria-selected:text-primary',
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-50'
].join(' ');


/* --------
 * Glyphs
 * -------- */

function ClockGlyph(): React.ReactNode {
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
      <circle cx={12} cy={12} r={9} />
      <path d={'M12 7v5l3 2'} />
    </svg>
  );
}


/* --------
 * Helpers
 * -------- */

function setRef<T>(ref: React.Ref<T> | undefined, element: T | null): void {
  if (typeof ref === 'function') {
    ref(element);
  }
  else if (ref) {
    (ref as React.RefObject<T | null>).current = element;
  }
}

function endsOf(props: TimeFieldProps, value: unknown): Ends {
  if (props.mode === 'time') {
    return { from: partsOf(value as string | null | undefined), to: EMPTY_PARTS };
  }

  const range = (value as TimeRange | undefined) ?? EMPTY_TIME_RANGE;

  return { from: partsOf(range.from), to: partsOf(range.to) };
}

/**
 * The next multiple of `step` above or below `minutes`, inside the hour: past the last multiple it stays
 * there (with 30, 30 and not 59), since nothing carries into the hours
 */
function stepMinutes(minutes: number | null, step: number, direction: 1 | -1): number {
  const every = Math.max(1, Math.round(step));
  const current = minutes ?? (direction === 1 ? -1 : 60);
  const next = direction === 1
    ? (Math.floor(current / every) + 1) * every
    : (Math.ceil(current / every) - 1) * every;
  const lastMultiple = Math.floor(LIMIT.minutes / every) * every;

  return Math.min(lastMultiple, Math.max(0, next));
}


/* --------
 * Component Definition
 * -------- */

/**
 * The field of TimeInput and TimeRangePicker, see their documentation. `mode` tells the two apart and
 * never changes during the life of a field.
 */
export function TimeField(props: TimeFieldProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    block = false,
    className,
    defaultValue,
    disabled = false,
    id,
    invalid = false,
    labels,
    max,
    min,
    mode,
    name,
    onBlur,
    onValidityChange,
    onValueChange,
    readOnly = false,
    ref,
    required = false,
    size = 'md',
    step = DEFAULT_STEP,
    value: valueProp,
    ...others
  } = props as TimeFieldProps & Partial<StrictTimeRangePickerProps>;

  const { baseClasses, rest } = splitBaseProps(others);

  const isRange = mode === 'range';
  const ends: readonly End[] = isRange ? [ 'from', 'to' ] : [ 'from' ];
  const order: readonly Segment[] = ends.flatMap((end): Segment[] => [ `${end}.hours`, `${end}.minutes` ]);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();

  useNonNativeFieldLabel();

  const uid = React.useId();
  const segmentRefs = React.useRef<Partial<Record<Segment, HTMLSpanElement | null>>>({});
  const rootRef = React.useRef<HTMLDivElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);


  // ----
  // Internal State
  // ----
  const [ parts, setParts ] = React.useState<Ends>(() => endsOf(props, valueProp ?? defaultValue));
  const [ typing, setTyping ] = React.useState<{ segment: Segment; text: string } | null>(null);
  const [ open, setOpen ] = React.useState(false);

  /** A value set from outside replaces the segments, adjusted while rendering, as in DurationInput */
  const [ seenValue, setSeenValue ] = React.useState<unknown>(valueProp);

  const valueOf = (next: Ends): string | null | TimeRange => (
    isRange ? { from: timeOf(next.from), to: timeOf(next.to) } : timeOf(next.from)
  );

  const sameValue = (a: unknown, b: unknown): boolean => {
    if (!isRange) {
      return a === b;
    }

    const first = (a as TimeRange | undefined) ?? EMPTY_TIME_RANGE;
    const second = (b as TimeRange | undefined) ?? EMPTY_TIME_RANGE;

    return first.from === second.from && first.to === second.to;
  };

  if (!sameValue(valueProp, seenValue)) {
    setSeenValue(valueProp);

    if (valueProp !== undefined && !sameValue(valueProp, valueOf(parts))) {
      setParts(endsOf(props, valueProp));
    }
  }

  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const isRequired = required || field.required;
  const hasValue = ends.some((end) => timeOf(parts[end]) !== null);
  const canClear = !isRequired && !readOnly && !isDisabled && hasValue;


  // ----
  // Handlers
  // ----
  const commit = (next: Ends): void => {
    setParts(next);
    (onValueChange as ((value: unknown) => void) | undefined)?.(valueOf(next));
  };

  const commitTime = (end: End, time: string | null): void => {
    commit({ ...parts, [end]: partsOf(time) });
  };

  const focusSegment = (segment: Segment | undefined): void => {
    if (segment) {
      segmentRefs.current[segment]?.focus();
    }
  };

  const neighbour = (segment: Segment, direction: 1 | -1): Segment | undefined => order[order.indexOf(segment) + direction];

  const outOfLimits = (time: string | null): boolean => {
    if (time === null) {
      return false;
    }

    return (min !== undefined && minutesOf(time) < minutesOf(min)) || (max !== undefined && minutesOf(time) > minutesOf(max));
  };

  /** What was wrong with each end, told on leaving the whole field */
  const report = (): void => {
    const tell = onValidityChange as ((validity: TimeValidity, field: End | 'time') => void) | undefined;
    const from = timeOf(parts.from);

    if (!isRange) {
      tell?.(outOfLimits(from) ? { code: 'outOfRange' } : null, 'time');
      return;
    }

    const to = timeOf(parts.to);

    let fromValidity: TimeValidity = null;
    let toValidity: TimeValidity = null;

    if (outOfLimits(from)) {
      fromValidity = { code: 'outOfRange' };
    }
    else if (from === null && to !== null) {
      fromValidity = { code: 'open' };
    }

    if (outOfLimits(to)) {
      toValidity = { code: 'outOfRange' };
    }
    else if (to === null && from !== null) {
      toValidity = { code: 'open' };
    }
    else if (from !== null && to !== null && minutesOf(to) <= minutesOf(from)) {
      toValidity = { code: 'order' };
    }

    tell?.(fromValidity, 'from');
    tell?.(toValidity, 'to');
  };

  const handleOpenChange = (next: boolean): void => {
    if (next && (readOnly || isDisabled)) {
      return;
    }

    setOpen(next);
  };

  /** Leaving the frame and the list together: the end of an edit */
  const handleBlur = (event: React.FocusEvent<HTMLElement>): void => {
    const to = event.relatedTarget as Node | null;

    const insideField = rootRef.current ? rootRef.current.contains(to) : false;
    const insideList = popupRef.current ? popupRef.current.contains(to) : false;

    if (insideField || insideList) {
      return;
    }

    setTyping(null);
    report();
    onBlur?.();
  };

  const handleKeyDown = (segment: Segment) => (event: React.KeyboardEvent<HTMLSpanElement>): void => {
    const [ end, unit ] = segment.split('.') as [ End, Unit ];
    const { key } = event;

    if (event.altKey && key === 'ArrowDown') {
      event.preventDefault();
      handleOpenChange(true);
      return;
    }

    if (event.altKey || event.metaKey || event.ctrlKey) {
      return;
    }

    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      event.preventDefault();
      setTyping(null);
      focusSegment(neighbour(segment, key === 'ArrowRight' ? 1 : -1));
      return;
    }

    if (readOnly || isDisabled) {
      return;
    }

    const current = parts[end][unit];

    if (key === 'ArrowUp' || key === 'ArrowDown') {
      event.preventDefault();
      setTyping(null);

      const direction = key === 'ArrowUp' ? 1 : -1;
      const next = unit === 'minutes'
        ? stepMinutes(current, step, direction)
        : Math.min(LIMIT.hours, Math.max(0, (current ?? (direction === 1 ? -1 : 24)) + direction));

      commit({ ...parts, [end]: { ...parts[end], [unit]: next } });
      return;
    }

    if (key === 'Home' || key === 'End') {
      event.preventDefault();
      setTyping(null);
      commit({ ...parts, [end]: { ...parts[end], [unit]: key === 'Home' ? 0 : LIMIT[unit] } });
      return;
    }

    if (key === 'Backspace' || key === 'Delete') {
      event.preventDefault();
      setTyping(null);

      if (current === null && key === 'Backspace') {
        focusSegment(neighbour(segment, -1));
      }
      else {
        commit({ ...parts, [end]: { ...parts[end], [unit]: null } });
      }

      return;
    }

    if (SEPARATORS.has(key)) {
      event.preventDefault();
      setTyping(null);
      /* A dash in the start moves to the end; any separator moves on by one segment */
      focusSegment(key === '-' && end === 'from' && isRange ? 'to.hours' : neighbour(segment, 1));
      return;
    }

    if (/^\d$/.test(key)) {
      event.preventDefault();

      const text = typing?.segment === segment ? `${typing.text}${key}` : key;
      const number = Math.min(Number(text), LIMIT[unit]);

      /* Full at two digits, or at one that cannot start two: a 3 in the hours, a 6 in the minutes */
      const full = text.length >= 2 || (Number(text) * 10) > LIMIT[unit];

      commit({ ...parts, [end]: { ...parts[end], [unit]: number } });

      if (full) {
        setTyping(null);
        focusSegment(neighbour(segment, 1));
      }
      else {
        setTyping({ segment, text });
      }
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLDivElement>): void => {
    if (readOnly || isDisabled) {
      return;
    }

    const text = event.clipboardData.getData('text');
    const [ first, second ] = text.split(/\s*[–—-]\s*/);
    const from = readPastedTime(first ?? '');
    const to = isRange && second !== undefined ? readPastedTime(second) : null;

    if (from === null) {
      return;
    }

    event.preventDefault();
    setTyping(null);

    const end = !isRange || to !== null ? 'from' : ((event.target as HTMLElement).dataset.end as End | undefined) ?? 'from';

    commit(to !== null ? { from: partsOf(from), to: partsOf(to) } : { ...parts, [end]: partsOf(from) });
  };

  const clearAll = (): void => {
    setTyping(null);
    commit({ from: EMPTY_PARTS, to: EMPTY_PARTS });
    focusSegment('from.hours');
  };


  // ----
  // List
  // ----
  const listTimes = timesEvery(step, min, max);

  /** In a period, the end column does not offer the times up to the start */
  const optionDisabled = (end: End, time: string): boolean => {
    const from = timeOf(parts.from);

    return end === 'to' && from !== null && minutesOf(time) <= minutesOf(from);
  };

  /**
   * The time of the list a column puts the focus on: the chosen one, else the first it allows from the
   * chosen time on (09:59 opens on 10:00), else the first it allows
   */
  const tabbableOf = (end: End): string | undefined => {
    const chosen = timeOf(parts[end]);
    const allowed = listTimes.filter((time) => !optionDisabled(end, time));

    if (chosen === null) {
      return allowed[0];
    }

    return allowed.find((time) => minutesOf(time) >= minutesOf(chosen)) ?? allowed[allowed.length - 1];
  };

  const pick = (end: End, time: string): void => {
    if (optionDisabled(end, time)) {
      return;
    }

    commitTime(end, time);

    /* In a period the start leads to the end; the end, or a single time, closes the list */
    if (isRange && end === 'from') {
      const to = timeOf(parts.to);
      const nextTo = to !== null && minutesOf(to) > minutesOf(time)
        ? to
        : listTimes.find((entry) => minutesOf(entry) > minutesOf(time));

      requestAnimationFrame(() => {
        popupRef.current?.querySelector<HTMLElement>(`[data-end=to] [data-time="${nextTo ?? ''}"]`)?.focus();
      });

      return;
    }

    handleOpenChange(false);
    focusSegment(`${end}.hours`);
  };

  const handleListKeyDown = (end: End) => (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (isRange && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault();
      popupRef.current?.querySelector<HTMLElement>(`[data-end=${end === 'from' ? 'to' : 'from'}] [tabindex="0"]`)?.focus();
      return;
    }

    handleRovingKeyDown(event as RovingKeyboardEvent, '[role=option]', 'vertical');
  };

  /** Once open, each column shows its chosen time in the middle */
  const handleOpenChangeComplete = (isOpen: boolean): void => {
    if (isOpen) {
      popupRef.current?.querySelectorAll<HTMLElement>('[role=option][tabindex="0"]').forEach((option) => {
        option.scrollIntoView({ block: 'center' });
      });
    }
  };


  // ----
  // Component Render
  // ----
  const segmentLabel = (segment: Segment): string => {
    if (!isRange) {
      return segment === 'from.hours' ? (labels as TimeInputLabels).hours : (labels as TimeInputLabels).minutes;
    }

    const rangeLabels = labels as TimeRangePickerLabels;
    const names: Record<Segment, string> = {
      'from.hours'  : rangeLabels.fromHours,
      'from.minutes': rangeLabels.fromMinutes,
      'to.hours'    : rangeLabels.toHours,
      'to.minutes'  : rangeLabels.toMinutes
    };

    return names[segment];
  };

  const renderSegment = (segment: Segment): React.ReactNode => {
    const [ end, unit ] = segment.split('.') as [ End, Unit ];
    const current = parts[end][unit];
    const shown = typing?.segment === segment ? typing.text : (current === null ? EMPTY_SEGMENT : String(current).padStart(2, '0'));

    return (
      <span
        ref={(element) => {
          segmentRefs.current[segment] = element;

          /* The ref is the first segment, the element a form focuses on an error */
          if (segment === 'from.hours') {
            setRef(ref, element);
          }
        }}
        role={'spinbutton'}
        tabIndex={isDisabled ? -1 : 0}
        aria-label={segmentLabel(segment)}
        aria-valuemin={0}
        aria-valuemax={LIMIT[unit]}
        aria-valuenow={current ?? undefined}
        aria-valuetext={current === null ? '' : String(current).padStart(2, '0')}
        aria-readonly={readOnly || undefined}
        aria-disabled={isDisabled || undefined}
        inputMode={'numeric'}
        data-field-control={''}
        data-slot={`${isRange ? 'time-range-picker' : 'time-input'}-segment`}
        data-end={isRange ? end : undefined}
        data-unit={unit}
        data-empty={current === null || undefined}
        className={SEGMENT}
        onKeyDown={handleKeyDown(segment)}
        onFocus={() => setTyping(null)}
      >
        {shown}
      </span>
    );
  };

  const slot = isRange ? 'time-range-picker' : 'time-input';

  const renderEnd = (end: End): React.ReactNode => (
    <React.Fragment>
      {renderSegment(`${end}.hours`)}
      <span aria-hidden data-slot={`${slot}-separator`} className={'px-px text-muted-foreground'}>:</span>
      {renderSegment(`${end}.minutes`)}
    </React.Fragment>
  );

  const renderColumn = (end: End): React.ReactNode => {
    const chosen = timeOf(parts[end]);
    const tabbable = tabbableOf(end);
    const title = isRange ? (end === 'from' ? (labels as TimeRangePickerLabels).start : (labels as TimeRangePickerLabels).end) : null;
    const titleId = `${uid}-${end}-title`;

    return (
      <Stack key={end} gap={1} data-slot={`${slot}-column`} data-end={end} className={'min-w-24'}>
        {title && <span id={titleId} data-slot={`${slot}-column-title`} className={'px-3 pt-1 text-xs font-medium text-muted-foreground'}>{title}</span>}
        <Stack
          gap={0}
          role={'listbox'}
          aria-label={title ? undefined : labels.list}
          aria-labelledby={title ? titleId : undefined}
          data-slot={`${slot}-list`}
          className={'max-h-60 overflow-y-auto scrollbar-thin'}
          onKeyDown={handleListKeyDown(end)}
        >
          {listTimes.map((time) => {
            const unavailable = optionDisabled(end, time);

            return (
              <Stack
                key={time}
                as={'button'}
                type={'button'}
                gap={0}
                direction={'horizontal'}
                align={'center'}
                role={'option'}
                aria-selected={time === chosen}
                aria-disabled={unavailable || undefined}
                tabIndex={time === tabbable ? 0 : -1}
                data-slot={`${slot}-option`}
                data-time={time}
                className={OPTION}
                onClick={() => pick(end, time)}
              >
                {time}
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    );
  };

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
      modal={false}
    >
      <FieldShell
        ref={rootRef}
        data-slot={slot}
        size={size}
        invalid={isInvalid}
        disabled={isDisabled}
        readOnly={readOnly}
        /* As wide as the times it holds, so the clock stays at the end of them; with `block` it fills its field */
        data-block={block || undefined}
        className={cn(!block && 'w-auto justify-self-start', baseClasses, className)}
        onBlur={handleBlur}
      >
        <Stack
          {...rest}
          id={id}
          role={'group'}
          aria-labelledby={field.labelId}
          aria-invalid={isInvalid || undefined}
          aria-required={isRequired || undefined}
          data-slot={`${slot}-segments`}
          direction={'horizontal'}
          align={'center'}
          gap={0}
          className={cn('tabular-nums', block && 'grow')}
          onPaste={handlePaste}
        >
          {renderEnd('from')}
          {isRange && <span aria-hidden data-slot={`${slot}-range-separator`} className={'whitespace-pre text-muted-foreground'}>{RANGE_SEPARATOR}</span>}
          {isRange && renderEnd('to')}
        </Stack>

        {!readOnly && (
          <Stack as={'span'} data-slot={`${slot}-actions`} direction={'horizontal'} align={'center'} gap={0.5} className={'-me-1 ms-1 shrink-0'}>
            {/* Its place is kept while it is hidden, so the field does not change width */}
            {!isRequired && (
              <IconButton
                label={labels.clear}
                icon={<ClearGlyph />}
                tabIndex={-1}
                size={size === 'sm' ? 'sm' : 'md'}
                aria-hidden={!canClear || undefined}
                data-slot={`${slot}-clear`}
                className={cn('size-6 rounded-sm', !canClear && 'invisible')}
                onMouseDown={(event) => event.preventDefault()}
                onClick={clearAll}
              />
            )}
            <PopoverPrimitive.Trigger
              render={(
                <IconButton
                  label={labels.list}
                  icon={<ClockGlyph />}
                  tabIndex={-1}
                  disabled={isDisabled}
                  size={size === 'sm' ? 'sm' : 'md'}
                  data-slot={`${slot}-list-button`}
                  className={'size-6 rounded-sm'}
                />
              )}
            />
          </Stack>
        )}

        {name && !isRange && <input type={'hidden'} name={name} value={timeOf(parts.from) ?? ''} />}
        {name && isRange && (
          <React.Fragment>
            <input type={'hidden'} name={`${name}.from`} value={timeOf(parts.from) ?? ''} />
            <input type={'hidden'} name={`${name}.to`} value={timeOf(parts.to) ?? ''} />
          </React.Fragment>
        )}
      </FieldShell>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner anchor={rootRef} side={'bottom'} align={'start'} sideOffset={LIST_SIDE_OFFSET} className={LIST_POSITIONER}>
          <PopoverPrimitive.Popup
            ref={popupRef}
            aria-label={labels.list}
            initialFocus={() => popupRef.current?.querySelector<HTMLElement>('[role=option][tabindex="0"]') ?? true}
            data-slot={`${slot}-panel`}
            className={cn(
              'rounded-list-panel bg-popover p-1 text-popover-foreground shadow-md outline-none',
              'transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none'
            )}
            onBlur={handleBlur}
          >
            <Stack gap={1} direction={'horizontal'} divided>
              {ends.map(renderColumn)}
            </Stack>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );

}
