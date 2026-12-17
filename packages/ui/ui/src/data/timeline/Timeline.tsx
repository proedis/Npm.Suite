'use client';

import * as React from 'react';

import { optionalContextBuilder, useForkRef } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';
import { hasDataColor } from '../../core/tone';

import { Stack } from '../../layout/Stack';

import { Skeleton } from '../../primitives/Skeleton';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { Button } from '../../actions/button/Button';

import { BadgeDot } from '../../display/badge-dot/BadgeDot';
import { IconBox } from '../../display/icon-box/IconBox';

import type { BaseProps } from '../../core/base';
import type { PolymorphicProps } from '../../core/polymorphic';
import type { Tone } from '../../core/tone';


/* --------
 * Types Definition
 * -------- */

/** The axis the events run along */
export type TimelineOrientation = 'vertical' | 'horizontal';

export interface StrictTimelineProps extends BaseProps {
  /**
   * The events, `Timeline.Event`, in the order they are read: the most recent first, by convention. The
   * timeline sorts nothing. A collapsible timeline counts its direct children: events from a `.map()` count
   * one by one, a `Fragment` around several counts as one
   */
  children?: React.ReactNode;

  /**
   * Whether a collapsible timeline starts open, when `expanded` is not given. Defaults to `false`
   */
  defaultExpanded?: boolean;

  /**
   * What stands in place of the events when there are none: an `EmptyState`, most often. Without it, an
   * empty timeline is an empty list
   */
  empty?: React.ReactNode;

  /**
   * Whether a collapsible timeline shows every event, controlled. Without it the timeline keeps the state
   * itself, starting from `defaultExpanded`
   */
  expanded?: boolean;

  /** Called with `true` when the person opens a collapsed timeline */
  onExpandedChange?: (expanded: boolean) => void;

  /**
   * `vertical`, the events one under the other on a line down the side; `horizontal`, side by side on a
   * line across the top, scrolling when they do not fit. Defaults to `vertical`
   */
  orientation?: TimelineOrientation;
}

/** A list always has a name, and the type asks for it */
export type TimelineNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string };

/** While the events are read, three of skeleton stand in their place and `loadingLabel` is announced */
export type TimelineLoadingProps =
  | { loading?: false; loadingLabel?: string }
  | { loading: boolean; loadingLabel: string };

/**
 * A long timeline can collapse to its first and last event, with a button between them that shows the rest.
 * The button says how many are hidden, so its text is asked for with `collapsible`
 */
export type TimelineCollapseProps =
  | { collapsible?: false; expandLabel?: (hidden: number) => string }
  | { collapsible: boolean; expandLabel: (hidden: number) => string };

export type TimelineProps = StrictTimelineProps & TimelineNameProps & TimelineLoadingProps & TimelineCollapseProps & Omit<
  React.ComponentProps<'ol'>,
  keyof StrictTimelineProps | 'aria-label' | 'aria-labelledby' | 'loading'
>;


export interface StrictTimelineEventProps extends BaseProps {
  /** The text of the event: `Timeline.Title`, `Timeline.Meta`, `Timeline.Description`, or anything */
  children?: React.ReactNode;

  /**
   * The commands of the event (an `IconButton`, a `Menu`), at the end of its first line. Only the ones the
   * caller allows: what a person may do is the application's to say
   */
  actions?: React.ReactNode;

  /**
   * A colour from the data, a hex (`#3B82F6`): the colour saved on a state or a type. It paints the mark in
   * place of `tone`. Empty or `null`, the tone paints
   */
  color?: string | null;

  /**
   * The event that holds now: the state a record is in. Its mark is filled (`solid`) and the item carries
   * `aria-current`. Defaults to `false`
   */
  current?: boolean;

  /** The icon of the mark, in an `IconBox`. Without it, the mark is a dot */
  icon?: React.ReactNode;

  /**
   * The mark whole, in place of the one drawn from `icon`, `tone` and `color`: an `Avatar` on a log of
   * who did what, the mark of an entity an application already draws. Sized by the caller; `size-8`
   * keeps the line aligned
   */
  marker?: React.ReactNode;

  /** The tone of the mark. Defaults to `muted` */
  tone?: Tone;
}

export type TimelineEventProps = StrictTimelineEventProps & Omit<
  React.ComponentProps<'li'>,
  keyof StrictTimelineEventProps | 'color'
>;


export interface StrictTimelineTitleProps extends BaseProps {}

export type TimelineTitleProps<E extends React.ElementType = 'div'> = PolymorphicProps<E, StrictTimelineTitleProps>;


export interface StrictTimelineMetaProps extends BaseProps {}

export type TimelineMetaProps<E extends React.ElementType = 'div'> = PolymorphicProps<E, StrictTimelineMetaProps>;


export interface StrictTimelineTimeProps extends BaseProps {
  /**
   * The instant or the day, machine readable (`2026-12-17`, `2026-12-17T09:30:00Z`), on the `datetime` of
   * the element. The text is the children, formatted by the caller: the package formats no date
   */
  dateTime?: string;
}

export type TimelineTimeProps = StrictTimelineTimeProps & Omit<React.ComponentProps<'time'>, keyof StrictTimelineTimeProps>;


export interface StrictTimelineDescriptionProps extends BaseProps {}

export type TimelineDescriptionProps<E extends React.ElementType = 'div'> =
  PolymorphicProps<E, StrictTimelineDescriptionProps>;


/* --------
 * Context Definition
 * -------- */

interface TimelineContextValue {
  orientation: TimelineOrientation;
}

const [ TimelineContext, useTimelineContext ] = optionalContextBuilder<TimelineContextValue>(
  'Timeline',
  { orientation: 'vertical' }
);


/* --------
 * Constants Definition
 * -------- */

/** The events of skeleton shown while the timeline loads */
const SKELETON_EVENTS = 3;

/**
 * The fewest events a collapsed timeline hides. A button in place of a single event takes the room of the
 * event, so a timeline collapses from four events on
 */
const MIN_HIDDEN = 2;

/**
 * The width of an event across: never under 12rem, sharing what is left with the others. A few events
 * fill the row, many scroll
 */
const HORIZONTAL_EVENT = 'min-w-48 grow basis-0';

/*
 * The last event reached through child combinators from the event, never a `group-last` variant: a group
 * variant matches any ancestor, so a timeline nested in the last event of another would lose every line
 */

/** The line from one mark to the next. The last event has none */
const CONNECTOR = 'shrink-0 grow bg-border [[data-slot=timeline-event]:last-child>[data-slot=timeline-rail]>&]:hidden';

/**
 * Down the side, the text starts half a line lower, so the title sits on the middle of the mark; across,
 * under the mark, it needs no room
 */
const CONTENT_OFFSET: Readonly<Record<TimelineOrientation, string>> = {
  vertical  : 'pt-1.5',
  horizontal: ''
};

/** The room under an event, or after it across. The last event has none */
const BODY_ROOM: Readonly<Record<TimelineOrientation, string>> = {
  vertical  : 'pb-6 [[data-slot=timeline-event]:last-child>&]:pb-0',
  horizontal: 'pe-6 [[data-slot=timeline-event]:last-child>&]:pe-0'
};


/* --------
 * Internal Components
 * -------- */

/**
 * The mark of an event, in a box the side of a small `IconBox` whatever it holds, so that a dot and an
 * icon keep the line straight
 */
function EventMark(props: Pick<StrictTimelineEventProps, 'color' | 'current' | 'icon' | 'marker' | 'tone'>): React.ReactNode {
  const { color, current, icon, marker, tone = 'muted' } = props;

  const mark = marker ?? (
    icon
      ? (
        <IconBox size={'sm'} radius={'full'} fill={current ? 'solid' : 'soft'} tone={tone} color={color}>
          {icon}
        </IconBox>
      )
      : <BadgeDot size={'lg'} tone={tone} color={color} ring={current} />
  );

  return (
    <Stack
      as={'span'}
      data-slot={'timeline-marker'}
      inline
      direction={'horizontal'}
      align={'center'}
      justify={'center'}
      gap={0}
      className={'size-8 shrink-0'}
    >
      {mark}
    </Stack>
  );
}


/** The rail of an event: its mark and the line to the next one, down or across */
function EventRail(props: React.ComponentProps<typeof EventMark> & { orientation: TimelineOrientation }): React.ReactNode {
  const { orientation, ...mark } = props;

  const vertical = orientation === 'vertical';

  return (
    <Stack
      data-slot={'timeline-rail'}
      direction={vertical ? 'vertical' : 'horizontal'}
      align={'center'}
      gap={1}
      className={'shrink-0'}
    >
      <EventMark {...mark} />
      <span aria-hidden data-slot={'timeline-connector'} className={cn(CONNECTOR, vertical ? 'w-px' : 'h-px')} />
    </Stack>
  );
}


/**
 * The place of the hidden events in a collapsed timeline: the line goes on, dashed, beside the button that
 * shows them. A `li`, so the list announces it with the events it stands among
 */
function CollapsedEvents(props: {
  controls: string;
  label: string;
  onExpand: () => void;
  orientation: TimelineOrientation;
}): React.ReactNode {
  const { controls, label, onExpand, orientation } = props;

  const vertical = orientation === 'vertical';

  return (
    <Stack
      as={'li'}
      data-slot={'timeline-collapsed'}
      direction={vertical ? 'horizontal' : 'vertical'}
      gap={3}
      className={cn(!vertical && 'shrink-0')}
    >
      <Stack
        data-slot={'timeline-rail'}
        direction={vertical ? 'vertical' : 'horizontal'}
        align={'center'}
        gap={0}
        className={cn('shrink-0', vertical ? 'w-8' : 'h-8')}
      >
        <span
          aria-hidden
          data-slot={'timeline-connector'}
          className={cn(
            'grow border-dashed border-border',
            vertical ? 'w-0 border-s' : 'h-0 border-t'
          )}
        />
      </Stack>

      <Stack
        data-slot={'timeline-body'}
        direction={'horizontal'}
        align={'start'}
        gap={0}
        className={BODY_ROOM[orientation]}
      >
        <Button
          data-slot={'timeline-expand'}
          size={'sm'}
          fill={'subtle'}
          tone={'muted'}
          aria-expanded={false}
          aria-controls={controls}
          onClick={onExpand}
        >
          {label}
        </Button>
      </Stack>
    </Stack>
  );
}


/** One event of skeleton, in the shape of a real one */
function SkeletonEvent(props: { orientation: TimelineOrientation }): React.ReactNode {
  const vertical = props.orientation === 'vertical';

  return (
    <Stack
      data-slot={'timeline-event'}
      direction={vertical ? 'horizontal' : 'vertical'}
      gap={3}
      className={cn(!vertical && HORIZONTAL_EVENT)}
    >
      <Stack data-slot={'timeline-rail'} direction={vertical ? 'vertical' : 'horizontal'} align={'center'} gap={1}>
        <Skeleton shape={'block'} className={'size-8 shrink-0 rounded-full'} />
        <span aria-hidden className={cn(CONNECTOR, vertical ? 'w-px' : 'h-px')} />
      </Stack>
      <Stack gap={1.5} className={cn('min-w-0 grow', CONTENT_OFFSET[props.orientation], BODY_ROOM[props.orientation])}>
        <Skeleton size={'sm'} className={'w-1/2'} />
        <Skeleton size={'xs'} className={'w-1/3'} />
      </Stack>
    </Stack>
  );
}


/* --------
 * Parts Definition
 * -------- */

/**
 * One event: its mark on the line, its text, its commands. A `li`, so the timeline reads as a list and
 * its count is announced.
 */
function TimelineEvent(props: TimelineEventProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    actions,
    children,
    className,
    color,
    current = false,
    icon,
    marker,
    tone = 'muted',
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  const { orientation } = useTimelineContext();

  const vertical = orientation === 'vertical';

  const painted = hasDataColor(color);


  // ----
  // Component Render
  // ----
  return (
    <Stack
      as={'li'}
      data-slot={'timeline-event'}
      data-tone={painted ? 'color' : tone}
      data-color={painted ? color : undefined}
      data-current={current || undefined}
      aria-current={current || undefined}
      direction={vertical ? 'horizontal' : 'vertical'}
      gap={3}
      className={cn(!vertical && HORIZONTAL_EVENT, baseClasses, className)}
      {...rest}
    >
      <EventRail orientation={orientation} color={color} current={current} icon={icon} marker={marker} tone={tone} />

      <Stack
        data-slot={'timeline-body'}
        direction={'horizontal'}
        align={'start'}
        gap={3}
        className={cn('min-w-0 grow', BODY_ROOM[orientation])}
      >
        <Stack data-slot={'timeline-content'} gap={1} className={cn('min-w-0 grow', CONTENT_OFFSET[orientation])}>
          {children}
        </Stack>

        {actions && (
          <Stack
            data-slot={'timeline-actions'}
            direction={'horizontal'}
            align={'center'}
            gap={1.5}
            className={'shrink-0'}
          >
            {actions}
          </Stack>
        )}
      </Stack>
    </Stack>
  );

}

TimelineEvent.displayName = 'Timeline.Event';


/** What happened, on one line of its own: the name of a state, the title of a step */
function TimelineTitle<E extends React.ElementType = 'div'>(props: TimelineTitleProps<E>): React.ReactNode {
  const { as: Component = 'div', className, ...others } = props as TimelineTitleProps<'div'>;

  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <Component
      data-slot={'timeline-title'}
      className={cn('text-sm font-medium text-foreground', baseClasses, className)}
      {...rest}
    />
  );
}

TimelineTitle.displayName = 'Timeline.Title';


/**
 * The quiet line under the title: when, and who. Its children sit side by side and wrap, a `Timeline.Time`
 * beside a `Person`
 */
function TimelineMeta<E extends React.ElementType = 'div'>(props: TimelineMetaProps<E>): React.ReactNode {
  const { as: Component = 'div', className, ...others } = props as TimelineMetaProps<'div'>;

  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <Stack
      as={Component}
      data-slot={'timeline-meta'}
      direction={'horizontal'}
      align={'center'}
      wrap
      gap={'sm'}
      className={cn('text-xs text-muted-foreground', baseClasses, className)}
      {...rest}
    />
  );
}

TimelineMeta.displayName = 'Timeline.Meta';


/** The time of the event, a `<time>`: the text formatted by the caller, the value machine readable */
function TimelineTime(props: TimelineTimeProps): React.ReactNode {
  const { className, ...others } = props;

  const { baseClasses, rest } = splitBaseProps(others);

  return <time data-slot={'timeline-time'} className={cn('tabular-nums', baseClasses, className)} {...rest} />;
}

TimelineTime.displayName = 'Timeline.Time';


/** The notes of the event, under the rest, wrapping on as many lines as they take */
function TimelineDescription<E extends React.ElementType = 'div'>(props: TimelineDescriptionProps<E>): React.ReactNode {
  const { as: Component = 'div', className, ...others } = props as TimelineDescriptionProps<'div'>;

  const { baseClasses, rest } = splitBaseProps(others);

  return (
    <Component
      data-slot={'timeline-description'}
      className={cn('text-sm text-muted-foreground wrap-break-word', baseClasses, className)}
      {...rest}
    />
  );
}

TimelineDescription.displayName = 'Timeline.Description';


/* --------
 * Component Definition
 * -------- */

/**
 * A sequence of events in time: the steps of the state of a record, the history of a report. Each event is
 * a mark on a line, what happened, when and who, and the commands the caller allows.
 *
 * ```tsx
 * <Timeline aria-label={'States of FT-234-KL'}>
 *   <Timeline.Event icon={<Truck />} color={'#10B981'} current actions={<IconButton label={'Edit'} icon={<Pencil />} />}>
 *     <Timeline.Title>In service</Timeline.Title>
 *     <Timeline.Meta>
 *       <Timeline.Time dateTime={'2026-12-09'}>Since 9 Dec 2026</Timeline.Time>
 *     </Timeline.Meta>
 *   </Timeline.Event>
 *   <Timeline.Event icon={<Wrench />} color={'#F59E0B'}>
 *     <Timeline.Title>Under repair</Timeline.Title>
 *     <Timeline.Meta>
 *       <Timeline.Time dateTime={'2026-11-28'}>28 Nov – 8 Dec 2026</Timeline.Time>
 *     </Timeline.Meta>
 *     <Timeline.Description>Hydraulic arm replaced.</Timeline.Description>
 *   </Timeline.Event>
 * </Timeline>
 * ```
 *
 * It knows no API and writes no text: the events arrive as children, in the order they are read (the most
 * recent first, by convention), each date is formatted by the caller, and the commands are the ones the
 * caller renders. `vertical` runs the events down a line on the side; `horizontal` lays them across a line
 * on top, a few filling the row and many scrolling. `collapsible` folds a long one to its first and last
 * event, with a button between them that shows the rest.
 */
export function Timeline(props: TimelineProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    collapsible = false,
    defaultExpanded = false,
    empty,
    expandLabel,
    expanded: expandedProp,
    loading = false,
    loadingLabel,
    onExpandedChange,
    orientation = 'vertical',
    ref,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Collapse
  // ----
  const [ expandedState, setExpandedState ] = React.useState(defaultExpanded);

  const expanded = expandedProp ?? expandedState;

  const listRef = React.useRef<HTMLOListElement>(null);

  const setRefs = useForkRef(listRef, ref);

  const autoId = React.useId();

  const listId = rest.id ?? autoId;

  /** Set by the button alone: an `expanded` changed from outside moves no focus */
  const focusRevealed = React.useRef(false);

  const events = React.Children.toArray(children);

  const hidden = events.length - 2;

  const collapsed = collapsible && !expanded && hidden >= MIN_HIDDEN;

  /**
   * The button that showed the events leaves with them, and the focus would fall to the page: it moves
   * to the first event revealed, which takes it from code alone
   */
  React.useEffect(
    () => {
      if (!expanded || !focusRevealed.current) {
        return;
      }

      focusRevealed.current = false;

      const revealed = listRef.current?.children.item(1);

      if (revealed instanceof HTMLElement) {
        if (!revealed.hasAttribute('tabindex')) {
          revealed.tabIndex = -1;
        }

        revealed.focus();
      }
    },
    [ expanded ]
  );

  const handleExpand = (): void => {
    focusRevealed.current = true;
    setExpandedState(true);
    onExpandedChange?.(true);
  };

  const vertical = orientation === 'vertical';

  const classes = cn(vertical ? '' : 'overflow-x-auto', baseClasses, className);


  // ----
  // Loading
  // ----
  /** Out of the list, the name of the list names nothing: a status region and an empty state get the rest */
  const { 'aria-label': _label, 'aria-labelledby': _labelledBy, ...shell } = rest;

  if (loading) {
    return (
      <Stack
        data-slot={'timeline'}
        data-orientation={orientation}
        data-loading
        role={'status'}
        aria-busy
        direction={vertical ? 'vertical' : 'horizontal'}
        gap={0}
        className={classes}
        {...(shell as React.ComponentProps<'div'>)}
      >
        <VisuallyHidden>{loadingLabel}</VisuallyHidden>
        {Array.from({ length: SKELETON_EVENTS }, (_, index) => (
          <SkeletonEvent key={index} orientation={orientation} />
        ))}
      </Stack>
    );
  }


  // ----
  // Empty
  // ----
  if (empty !== undefined && React.Children.toArray(children).length === 0) {
    return (
      <div
        data-slot={'timeline'}
        data-orientation={orientation}
        data-empty
        className={cn(baseClasses, className)}
        {...(shell as React.ComponentProps<'div'>)}
      >
        {empty}
      </div>
    );
  }


  // ----
  // Component Render
  // ----
  return (
    <TimelineContext.Provider value={{ orientation }}>
      <Stack
        as={'ol'}
        data-slot={'timeline'}
        data-orientation={orientation}
        data-collapsed={collapsed || undefined}
        direction={vertical ? 'vertical' : 'horizontal'}
        gap={0}
        className={classes}
        {...rest}
        ref={setRefs}
        id={listId}
      >
        {/* One array either way, keyed alike, so the first and the last event survive the opening */}
        {collapsed
          ? [
            events[0],
            <CollapsedEvents
              key={'timeline-collapsed'}
              controls={listId}
              label={expandLabel?.(hidden) ?? ''}
              onExpand={handleExpand}
              orientation={orientation}
            />,
            events[events.length - 1]
          ]
          : events}
      </Stack>
    </TimelineContext.Provider>
  );

}

Timeline.displayName = 'Timeline';
Timeline.Description = TimelineDescription;
Timeline.Event = TimelineEvent;
Timeline.Meta = TimelineMeta;
Timeline.Time = TimelineTime;
Timeline.Title = TimelineTitle;
