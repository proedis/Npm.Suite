'use client';

import * as React from 'react';

import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';

import { inertValue, optionalContextBuilder, useOverflowItems } from '@proedis/react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { CONTROL_HEIGHT } from '../../internal/control';


import { Button } from '../button/Button';
import { ChevronGlyph } from '../list-panel/listPanel';
import { Menu } from '../menu/Menu';
import { RAIL_RADIUS, RAIL_SURFACE } from '../rail/rail';
import { Tooltip } from '../tooltip/Tooltip';

import type { BaseProps } from '../../core/base';
import type { SpacingValue } from '../../core/responsive';

import type { RailRadius, RailVariant } from '../rail/rail';


/* --------
 * Types Definition
 * -------- */

export type TabsSize = 'sm' | 'md';

export type TabsVariant = RailVariant;

export type TabsRadius = RailRadius;

export type TabsOrientation = 'horizontal' | 'vertical';

/** A tab, as its panel declares it */
export interface TabItem {
  readonly value: string;

  /** The visible name, one or two words: it never truncates nor wraps */
  readonly label: React.ReactNode;

  /** On every tab or on none */
  readonly leading?: React.ReactNode;

  /** Only on sections that are lists, 0 included; past 999 it reads "999+". Comes with the record */
  readonly count?: number;

  /** Required with `count`: what a screen reader hears after the name, "12 movements" */
  readonly countLabel?: string;

  /** A section that exists but is not needed now, with the reason. Never the open one */
  readonly disabled?: boolean;
  readonly disabledReason?: React.ReactNode;
}

export interface TabsLabels {
  /** The text of the "More" button that holds the tabs that do not fit */
  readonly overflow: string;
}

export interface StrictTabsProps extends BaseProps {
  onValueChange?: (value: string) => void;

  /** `sm` in a drawer or a card, `md` in a page. Defaults to `md` */
  size?: TabsSize;

  /**
   * `elevated`, a white rail raised like a card; `contained`, the grey rail of a SegmentedControl;
   * `plain`, no rail, only the fill that slides. Defaults to `elevated`
   */
  variant?: TabsVariant;

  /**
   * The corner of the rail; the tabs and the fill take it less the padding, concentric. Defaults to
   * `default`, the theme's `--tabs-radius` (`lg` undeclared)
   */
  radius?: TabsRadius;

  /**
   * `vertical` puts the tabs in a column at the start and the panel beside them; every tab shows, with no
   * "More", the arrows going up and down. Defaults to `horizontal`
   */
  orientation?: TabsOrientation;

  labels: TabsLabels;

  /**
   * The panels, `Tabs.Panel`, in the order of their tabs: the first is the most read. Each one declares its
   * tab. They are read as children, so they sit straight in `Tabs` (a fragment is fine), never inside a
   * component of yours
   */
  children?: React.ReactNode;

  className?: string;
}

/** The open tab: one of `value` and `defaultValue` */
export type TabsValueProps =
  | { value: string; defaultValue?: undefined }
  | { value?: undefined; defaultValue: string };

/** The name of the list, normally the id of the page's or the drawer's title: one of the two */
export type TabsNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string };

/** The native props reach the root, around the list and the panels; the name goes to the list */
export type TabsProps = StrictTabsProps & TabsValueProps & TabsNameProps & Omit<
  React.ComponentProps<'div'>,
  keyof StrictTabsProps | 'value' | 'defaultValue' | 'aria-label' | 'aria-labelledby' | 'ref' | 'onChange'
>;

/** A panel declares its own tab: the props of `TabItem`, the content as children */
export interface StrictTabsPanelProps extends BaseProps, TabItem {
  children?: React.ReactNode;
  className?: string;
}

export type TabsPanelProps = StrictTabsPanelProps & Omit<React.ComponentProps<'div'>, keyof StrictTabsPanelProps | 'ref' | 'title'>;

interface TabsContextValue {
  value: string | undefined;
  hidden: ReadonlySet<string>;
}


/* --------
 * Constants Definition
 * -------- */

/** No height of its own: a tab at the height of a control, and one step of padding around it. Its surface is the variant's */
const RAIL: Readonly<Record<TabsSize, string>> = {
  md: 'rounded-tabs p-1',
  sm: 'rounded-tabs p-1'
};

/** A tab, real or measured: the row of a button, centred */
const TAB_LAYOUT = { inline: true, direction: 'horizontal', align: 'center', justify: 'center' } as const;

const TAB_BASE = [
  'group/tab relative shrink-0 cursor-pointer',
  'border border-transparent font-medium whitespace-nowrap select-none outline-none',
  'transition-colors duration-200 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0',
  'after:absolute',

  /* Closed: a muted ink that darkens under the pointer, a layer of its own ink at 8% and 16% */
  'not-data-active:text-muted-foreground',
  'not-data-active:not-data-disabled:hover:text-foreground',
  'not-data-active:not-data-disabled:hover:bg-linear-to-b not-data-active:not-data-disabled:hover:from-current/8 not-data-active:not-data-disabled:hover:to-current/8',
  'not-data-active:not-data-disabled:active:bg-linear-to-b not-data-active:not-data-disabled:active:from-current/16 not-data-active:not-data-disabled:active:to-current/16',

  /*
   * Open: the ink of `primary`, no change under the pointer. The fill is not the tab's: it is the
   * indicator below it, which slides from the tab that was open, so the two never fade at once
   */
  'data-active:cursor-default data-active:text-primary-foreground forced-colors:data-active:forced-highlight',

  /* The focus inside a closed tab, outside the open one */
  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring data-active:focus-visible:outline-offset-1',

  'data-disabled:cursor-not-allowed'
].join(' ');

const TAB_SIZES: Readonly<Record<TabsSize, string>> = {
  md: `${CONTROL_HEIGHT.md} rounded-tabs-inner px-4 text-sm has-[[data-slot=tabs-tab-leading]]:ps-3.5 [&_svg]:size-4 after:-inset-x-0.5 after:-inset-y-1`,
  sm: `${CONTROL_HEIGHT.sm} rounded-tabs-inner px-3.5 text-xs has-[[data-slot=tabs-tab-leading]]:ps-3 [&_svg]:size-3.5 after:-inset-x-0.5 after:-inset-y-1`
};

const CONTENT_GAP: Readonly<Record<TabsSize, SpacingValue>> = { md: 1.5, sm: 1 };

/**
 * The fill of the open tab, one element for the whole list: Base UI measures the open tab into the
 * `--active-tab-*` variables, and the fill slides there. Before it, the open tab painted its own fill
 * and the closed one faded its own out, and for a moment both were half there. Under forced colours
 * the tab is Highlight itself, so the indicator steps aside
 */
const INDICATOR = [
  'pointer-events-none absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width)',
  'bg-primary transition-all duration-200 ease-out motion-reduce:transition-none forced-colors:hidden'
].join(' ');

const INDICATOR_RADIUS: Readonly<Record<TabsSize, string>> = { md: 'rounded-tabs-inner', sm: 'rounded-tabs-inner' };

const PILL = [
  'h-4 min-w-4 rounded-full px-1 text-xs leading-none font-semibold tabular-nums',
  'bg-muted text-muted-foreground group-hover/tab:bg-border',
  'group-data-active/tab:bg-card group-data-active/tab:text-primary-soft-foreground'
].join(' ');

const [ TabsContext, useTabsContext ] = optionalContextBuilder<TabsContextValue>('Tabs', { value: undefined, hidden: new Set() });


/* --------
 * Helpers
 * -------- */

/** The padding of the rail, which the tabs cannot use, as the page lays it out */
function railInset(row: HTMLElement): number {
  const rail = row.querySelector<HTMLElement>('[data-slot=tabs-rail]');

  if (!rail) {
    return 0;
  }

  const style = getComputedStyle(rail);

  return (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
}

function countText(count: number): string {
  return count > 999 ? '999+' : String(count);
}

/** The count of a tab, a pill: on the tab and on its item in "More" */
function CountPill(props: { count: number; slot: string }): React.ReactNode {
  return (
    <Stack gap={0} as={'span'} aria-hidden data-slot={props.slot} inline direction={'horizontal'} align={'center'} justify={'center'} className={PILL}>
      {countText(props.count)}
    </Stack>
  );
}

function TabContent(props: { item: TabItem; size: TabsSize }): React.ReactNode {
  const { item, size } = props;

  return (
    <Stack
      as={'span'}
      data-slot={'tabs-tab-content'}
      inline
      direction={'horizontal'}
      align={'center'}
      gap={CONTENT_GAP[size]}
      className={'group-data-disabled/tab:opacity-50'}
    >
      {item.leading !== null && item.leading !== undefined && (
        <Stack gap={0} as={'span'} data-slot={'tabs-tab-leading'} inline direction={'horizontal'}>{item.leading}</Stack>
      )}
      {item.label}
      {item.count !== undefined && (
        <React.Fragment>
          <CountPill count={item.count} slot={'tabs-tab-count'} />
          {item.countLabel && <VisuallyHidden>{`, ${item.countLabel}`}</VisuallyHidden>}
        </React.Fragment>
      )}
    </Stack>
  );
}


/* --------
 * Parts
 * -------- */

/** A panel: mounted the first time its tab opens, then kept */
const TabsPanel = React.forwardRef<HTMLDivElement, TabsPanelProps>((props, ref) => {
  /* The props of the tab are read by Tabs from the element; the panel itself renders none of them */
  const {
    children,
    className,
    count: _count,
    countLabel: _countLabel,
    disabled: _disabled,
    disabledReason: _disabledReason,
    label,
    leading: _leading,
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);
  const { hidden, value: active } = useTabsContext();

  const isActive = active === value;
  const [ visited, setVisited ] = React.useState(isActive);

  if (isActive && !visited) {
    setVisited(true);
  }

  /* The tab of a panel in "More" is not in the list: the panel takes its name from it */
  const name = hidden.has(value) && typeof label === 'string' ? label : undefined;

  return (
    <TabsPrimitive.Panel
      {...rest}
      ref={ref}
      value={value}
      keepMounted={visited}
      aria-label={name}
      data-slot={'tabs-panel'}
      data-visited={visited || undefined}
      className={cn(
        /* Beside a column of tabs the panel takes the rest of the row; under a row of them grow does nothing */
        'min-w-0 grow outline-none',
        'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring',
        baseClasses,
        className
      )}
    >
      {visited ? children : null}
    </TabsPrimitive.Panel>
  );
});

TabsPanel.displayName = 'Tabs.Panel';


/**
 * The tabs, read from the panels among the children while rendering: no registry filled by effects, so
 * the first render, and a render on the server, already has every tab. A fragment is opened; a panel
 * inside a component of the caller is not seen, which is why the panels sit straight in `Tabs`.
 */
function collectTabs(children: React.ReactNode): TabItem[] {
  const items: TabItem[] = [];

  const visit = (node: React.ReactNode): void => {
    React.Children.forEach(node, (child) => {
      if (!React.isValidElement(child)) {
        return;
      }

      if (child.type === React.Fragment) {
        visit((child.props as { children?: React.ReactNode }).children);
        return;
      }

      if (child.type === TabsPanel) {
        const { count, countLabel, disabled, disabledReason, label, leading, value } = child.props as TabsPanelProps;

        items.push({ value, label, leading, count, countLabel, disabled, disabledReason });
      }
    });
  };

  visit(children);

  return items;
}


/* --------
 * Component Definition
 * -------- */

/**
 * The sections of one thing, read one at a time: the data, the movements, the attachments of a
 * container. A white rail raised like a card, with the tabs inside; the open one is filled with
 * `primary`. Above the panel, in a detail page, a drawer or a card.
 *
 * ```tsx
 * <Tabs aria-labelledby={titleId} value={tab} onValueChange={setTab} labels={{ overflow: 'More' }}>
 *   <Tabs.Panel value={'data'} label={'Data'}>…</Tabs.Panel>
 *   <Tabs.Panel value={'moves'} label={'Movements'} count={12} countLabel={'12 movements'}>…</Tabs.Panel>
 * </Tabs>
 * ```
 *
 * The arrows move the focus, not the open tab: a panel that loads does not start while passing over
 * it. Tab enters on the open tab. Disabled tabs stay in the arrow cycle with the reason in their
 * tooltip. What does not fit goes into "More", a menu after a divider, outside the tab list; a tab
 * chosen there takes the last visible place, and the open one is never in the menu. A panel mounts
 * the first time it opens and is kept, with its filters and scroll.
 *
 * Each panel declares its tab (`label`, `leading`, `count`, `disabled`), and Tabs reads them from its
 * children while rendering: the overflow measures the tabs, reorders them and draws them again as menu
 * items, so they are data, but the data sits on the panel it opens. The panels must be children of
 * Tabs itself (a fragment is fine): one inside a component of the caller is not seen.
 *
 * Three variants, the ones of SegmentedControl: `elevated` (the default, a white rail raised like a
 * card), `contained` (a grey rail) and `plain` (no rail).
 *
 * ⚠️ The row takes the whole width it is given, and that width has to come from the parent. Inside
 * a container that sizes to its content (a centred column, an `inline-flex`, a cell of an auto table)
 * the width the tabs measure is their own: a tab sent into "More" shrinks the content, the container
 * shrinks with it, and the row stays narrower than it could be. Give such a container a width.
 *
 * Parts with a slot: `tabs` (the root, where `className` lands), `tabs-row`, `tabs-rail` (with
 * `data-size`, `data-variant`), `tabs-list`, `tabs-indicator`, `tabs-tab`, `tabs-tab-content`, `tabs-tab-leading`,
 * `tabs-tab-count`, `tabs-more`, `tabs-panel`, and `tabs-measure`, the hidden copy whose tabs carry
 * `tabs-tab` too.
 */
const TabsRoot = React.forwardRef<HTMLDivElement, TabsProps>((props, ref) => {

  // ----
  // Props Deconstruct
  // ----
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    children,
    className,
    defaultValue,
    labels,
    onValueChange,
    orientation = 'horizontal',
    radius = 'default',
    size = 'md',
    value: valueProp,
    variant = 'elevated',
    ...others
  } = props;

  const vertical = orientation === 'vertical';

  const items = collectTabs(children);

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const rowRef = React.useRef<HTMLDivElement>(null);
  const copyRef = React.useRef<HTMLDivElement>(null);


  // ----
  // Internal State
  // ----
  const [ ownValue, setOwnValue ] = React.useState(defaultValue ?? items[0]?.value);
  const [ focusInside, setFocusInside ] = React.useState(false);

  const value = valueProp ?? ownValue;
  const activeIndex = items.findIndex((item) => item.value === value);

  /*
   * Gap and padding are read from the page, never written here in pixels: they are `gap-1` and `p-1`,
   * steps of `--spacing`, and a product that rescales it or restyles the rail would otherwise get the
   * fit computed on the default widths.
   */
  const { overflow, visible } = useOverflowItems(rowRef, copyRef, {
    count    : items.length,
    pinned   : activeIndex >= 0 ? activeIndex : undefined,
    available: (container) => container.clientWidth - railInset(container)
  });


  // ----
  // Memoized Data
  // ----
  /* A column shows every tab: the overflow measures a row, and has nothing to say about a column */
  const shown = vertical ? items.map((_, index) => index) : visible;
  const hiddenIndexes = vertical ? [] : overflow;

  const context: TabsContextValue = {
    value,
    hidden: new Set(hiddenIndexes.map((index) => items[index].value))
  };


  // ----
  // Handlers
  // ----
  const select = (next: string): void => {
    if (valueProp === undefined) {
      setOwnValue(next);
    }

    onValueChange?.(next);
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    if (!(event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget))) {
      setFocusInside(false);
    }
  };


  // ----
  // Component Render
  // ----
  const renderTab = (item: TabItem): React.ReactNode => {
    const isActive = item.value === value;
    const tabStop = focusInside ? {} : { tabIndex: isActive ? 0 : -1 };

    const tab = (
      <TabsPrimitive.Tab
        {...tabStop}
        value={item.value}
        disabled={item.disabled && !isActive}
        data-slot={'tabs-tab'}
        render={<Stack gap={0} as={'button'} {...TAB_LAYOUT} />}
        className={cn(TAB_BASE, TAB_SIZES[size], vertical && 'w-full justify-start')}
      >
        <TabContent item={item} size={size} />
      </TabsPrimitive.Tab>
    );

    if (item.disabled && item.disabledReason !== undefined && item.disabledReason !== null) {
      return (
        <Tooltip key={item.value} content={item.label} description={item.disabledReason}>
          {tab}
        </Tooltip>
      );
    }

    return <React.Fragment key={item.value}>{tab}</React.Fragment>;
  };

  const moreButton = (
    <Button
      size={'sm'}
      fill={'subtle'}
      tone={'muted'}
      trailing={<ChevronGlyph />}
      data-slot={'tabs-more'}
      className={size === 'sm' ? undefined : CONTROL_HEIGHT.md}
    >
      {labels.overflow}
    </Button>
  );

  return (
    <TabsContext.Provider value={context}>
      <TabsPrimitive.Root
        {...rest}
        ref={ref}
        value={value}
        onValueChange={(next: string, details: TabsPrimitive.Root.ChangeEventDetails) => {
          /* Only a choice of the user: never a tab picked by Base UI because another went away */
          if (details.reason === 'none') {
            select(next);
          }
        }}
        orientation={orientation}
        data-slot={'tabs'}
        data-orientation={orientation}
        render={<Stack gap={vertical ? 'lg' : 3} direction={vertical ? 'horizontal' : 'vertical'} align={vertical ? 'start' : undefined} />}
        className={cn('min-w-0', baseClasses, className)}
      >
        <Stack
          gap={0}
          ref={rowRef}
          data-slot={'tabs-row'}
          direction={'horizontal'}
          className={cn('relative min-w-0', vertical ? 'shrink-0' : 'w-full')}
        >
          <Stack
            data-slot={'tabs-rail'}
            data-size={size}
            data-variant={variant}
            data-radius={radius}
            inline
            direction={vertical ? 'vertical' : 'horizontal'}
            align={vertical ? 'stretch' : 'center'}
            gap={1}
            className={cn('max-w-full', RAIL_SURFACE[variant], RAIL[size], RAIL_RADIUS[radius])}
          >
            <TabsPrimitive.List
              activateOnFocus={false}
              loopFocus
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              data-slot={'tabs-list'}
              render={<Stack direction={vertical ? 'vertical' : 'horizontal'} align={vertical ? 'stretch' : 'center'} gap={1} />}
              className={'relative'}
              onFocus={() => setFocusInside(true)}
              onBlur={handleBlur}
            >
              {/* First, so every tab paints over it */}
              <TabsPrimitive.Indicator data-slot={'tabs-indicator'} className={cn(INDICATOR, INDICATOR_RADIUS[size])} />
              {shown.map((index) => renderTab(items[index]))}
            </TabsPrimitive.List>

            {hiddenIndexes.length > 0 && (
              <React.Fragment>
                <span aria-hidden className={'mx-1 h-4 w-px shrink-0 bg-border'} />
                <Menu trigger={moreButton} aria-label={labels.overflow} align={'start'}>
                  {hiddenIndexes.map((index) => {
                    const item = items[index];

                    return (
                      <Menu.Item
                        key={item.value}
                        icon={item.leading}
                        disabled={item.disabled}
                        description={item.disabled ? item.disabledReason : undefined}
                        onSelect={() => select(item.value)}
                      >
                        <Stack as={'span'} data-slot={'tabs-more-label'} inline direction={'horizontal'} align={'center'} gap={1.5}>
                          {item.label}
                          {item.count !== undefined && <CountPill count={item.count} slot={'tabs-more-count'} />}
                          {item.count !== undefined && item.countLabel && <VisuallyHidden>{`, ${item.countLabel}`}</VisuallyHidden>}
                        </Stack>
                      </Menu.Item>
                    );
                  })}
                </Menu>
              </React.Fragment>
            )}
          </Stack>

          {/*
            * A hidden copy of every tab, measured to know what fits. Its tabs carry the slot of the real
            * ones, so a product's rules for `[data-slot='tabs-tab']` size the copy too.
            */}
          <Stack
            ref={copyRef}
            data-slot={'tabs-measure'}
            aria-hidden
            inert={inertValue(true)}
            direction={'horizontal'}
            align={'center'}
            gap={1}
            className={'pointer-events-none invisible absolute start-0 top-0'}
          >
            {items.map((item) => (
              <Stack gap={0} key={item.value} as={'span'} data-slot={'tabs-tab'} {...TAB_LAYOUT} className={cn(TAB_BASE, TAB_SIZES[size])}>
                <TabContent item={item} size={size} />
              </Stack>
            ))}
            <Stack
              as={'span'}
              data-overflow-reserve
              data-slot={'tabs-measure-reserve'}
              inline
              direction={'horizontal'}
              align={'center'}
              gap={1}
              className={'ps-1'}
            >
              <span className={'mx-1 h-4 w-px'} />
              <Stack
                as={'span'}
                data-slot={'tabs-measure-more'}
                inline
                direction={'horizontal'}
                align={'center'}
                gap={1}
                className={'px-2.5 text-xs font-medium [&_svg]:size-3.5'}
              >
                {labels.overflow}
                <ChevronGlyph />
              </Stack>
            </Stack>
          </Stack>
        </Stack>

        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  );

});

TabsRoot.displayName = 'Tabs';


export const Tabs = Object.assign(TabsRoot, {
  Panel: TabsPanel
});
