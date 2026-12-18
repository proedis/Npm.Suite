<div align="center">

# `@proedis/dates`

**The date and time controls of the Proedis interface, built on `@proedis/ui`: a calendar, dates and
periods, instants, times of day and durations.** 📅

[![npm](https://img.shields.io/npm/v/@proedis/dates.svg?style=flat-square&color=cb3837&logo=npm)](https://www.npmjs.com/package/@proedis/dates)
[![license](https://img.shields.io/npm/l/@proedis/dates.svg?style=flat-square&color=blue)](https://github.com/proedis/Npm.Suite/blob/master/LICENSE)

</div>

---

## ✨ What's in the box

One subpath per control, like the components of `@proedis/ui`, and the root barrel exports them all.

| Subpath | Exports |
| --- | --- |
| `@proedis/dates/calendar` | `Calendar`, the month grid every picker opens, and its `CalendarRange` and `CalendarLabels` |
| `@proedis/dates/date-picker` | `DatePicker`, a date typed or picked from a calendar |
| `@proedis/dates/range-date-picker` | `RangeDatePicker`, a period in one field |
| `@proedis/dates/date-time-picker` | `DateTimePicker`, an instant as the UTC ISO string of an API, a date and a time side by side in local time, `defaultTime` |
| `@proedis/dates/date-time-range-picker` | `DateTimeRangePicker`, two instants `{ from, to }` across days, `order` reported on leaving |
| `@proedis/dates/time-input` | `TimeInput`, a time of day as `"08:30"`, typed in two segments or picked from a list; `timeFromTimeSpan`, `timeToTimeSpan` |
| `@proedis/dates/time-range-picker` | `TimeRangePicker`, a period of a day as `{ from, to }` in one field, the same two functions |
| `@proedis/dates/duration-input` | `DurationInput`, a duration in hours, minutes and seconds, as seconds; `durationFromTimeSpan`, `durationToTimeSpan` |
| `@proedis/dates/year-calendar` | `YearCalendar`, a whole year month by month, its days chosen as a `string[]` or pressed with `onDayPress`; `YearDayMeta`, `YearCalendarDayState` |
| `@proedis/dates/resource-calendar` | `ResourceCalendar`, the periods of many resources across weeks or months, a row each; `resourceCalendarRange`, the days it shows first; `ResourceCalendarPeriod`, `ResourceCalendarSpan`, `ResourceCalendarLabels` |

All but `YearCalendar` and `ResourceCalendar` are the controls that lived under `@proedis/ui/forms` until `@proedis/ui` 2.x, moved as they were:
same props, same `data-slot`s, same look. Each one wears `FieldShell`, takes the three control sizes and
binds to a form through the `binding` it declares, so `@proedis/form` binds them like any control of ui.

## 📦 Installation

```bash
yarn add @proedis/dates @proedis/ui @base-ui/react dayjs
```

Every dependency but `@proedis/react` is a **peer**, and here none of them is optional: every control
opens a popover of Base UI, and the dates are read and written with dayjs.

| Peer | Range | Why |
| --- | --- | --- |
| `@proedis/ui` | `^3.0.0` | the frame, the field, the buttons, and the kit the controls are built with |
| `@base-ui/react` | `^1.7.0` | the popovers and the inputs |
| `dayjs` | `^1.11.0` | the date text, the calendar, the locale |
| `react` | `>=19.0.0 <20.0.0` | compiled with the React Compiler, like ui |
| `tailwindcss` | `^4.1.5` | the stylesheet registers the package's classes |

Then the stylesheet, **after** the one of ui, which declares every token these controls paint with:

```css
@import '@proedis/ui';
@import '@proedis/dates';
```

⚠️ Without the second line the controls render with no style of their own: their classes are generated
only when Tailwind scans this package, and the import is what tells it to.

## 🚀 Quick start

```tsx
import * as React from 'react';

import { DatePicker } from '@proedis/dates/date-picker';
import { Field } from '@proedis/ui/forms/field';

import type { DatePickerLabels } from '@proedis/dates/date-picker';

/** Every text of the control comes from the application, in its language */
const LABELS: DatePickerLabels = {
  format       : 'dd/mm/yyyy',
  calendar     : 'Calendar',
  clear        : 'Clear',
  today        : 'Today',
  previousMonth: 'Previous month',
  nextMonth    : 'Next month',
  chooseMonth  : 'Choose the month',
  chooseYear   : 'Choose the year',
  previousYears: 'Previous years',
  nextYears    : 'Next years'
};

export function Collection(): React.ReactNode {
  const [ date, setDate ] = React.useState<string | null>(null);

  return (
    <Field label={'Collection day'}>
      <DatePicker locale={'en-GB'} value={date} onValueChange={setDate} labels={LABELS} />
    </Field>
  );
}
```

## 📖 API

Every control has its page on the documentation site, with the props, the slots and the variables of
the theme it reads: [platform.container.proedis.com](https://platform.container.proedis.com), under
Forms. What is worth knowing before using them:

- **Values are plain data.** A date is `"2026-11-16"`, never a `Date`; an instant is the UTC ISO string
  an API sends; a time of day is `"08:30"`; a duration is a number of seconds.
- **What is typed is checked as typed.** `DatePicker` writes its separators itself and reports a half or
  impossible date on leaving, through `onValidityChange`, for the caller to word. A period is one field,
  `09/11/2026 - 22/11/2026`, typed in a row: the end starts with the first digit after the year. A click
  in the text opens the calendar and leaves the focus there to type; Alt ↓ moves into the grid.
- **A time of day is not a duration.** `TimeInput` and `TimeRangePicker` share one field: two segments
  per time, spinbuttons as in `DurationInput`, but stopping at 23:59 with nothing carrying into the hours;
  the minutes step by `step` (15) on the arrows, and the clock opens the times every `step` minutes inside
  `min` and `max`. The value is `"08:30"`, or `{ from, to }`: a period stays in one day, an end not after
  its start is reported as `order` on leaving, never swapped. `timeFromTimeSpan` and `timeToTimeSpan`
  read and write the `"08:30:00"` of a .NET API.
- **As wide as what they hold, or `block`.** Every control is as wide as its value by default, so its
  buttons stay next to it inside a wider field. `block` fills the column instead, the text growing and
  the buttons at the end, like a text field: `<DatePicker block … />` for two dates on half a row each.
  In `DateTimePicker` and `DateTimeRangePicker` the date grows and the time keeps its width. Reported as
  `data-block`.
- **A year of days, chosen or pressed.** `YearCalendar` shows twelve months, which wrap by its width.
  Its days are chosen, a `string[]` of ISO days in order bound like a list (a press adds or takes one, a
  drag across days or Shift a whole stretch), or pressed, `onDayPress` calling you and choosing nothing,
  `onDaysPress` with the days of a stretch: one or the other, by its type. Under a finger a drag starts
  after a short hold, so a swipe still scrolls. `dayMeta` gives a day a `tone` or a `color` from the data (its soft
  fill), `muted` and a `hint`; `renderDay` draws its content, the cell staying the calendar's.
- **Periods of many resources.** `ResourceCalendar` draws a row per resource (your records, named by
  `resourceLabel`, drawn by `renderResource` if you like) and a column per day, a month by default or `span={{ weeks: 1 }}`, the arrows moving a
  span. A period is `{ id, resourceId, start, end, label }`, a day or an instant read in local time,
  covering every day it touches; no `end` is still open and fades at the last day shown. Periods that share
  a day go into lanes. `onPeriodPress` and `onDayPress` (an empty day of a resource) are the presses, the
  keyboard of a grid reaches every day, and the heads stay in place while the grid scrolls in its frame.
  `onRangeChange` reports the days shown, the first ones included, and `resourceCalendarRange` computes the
  first ones beforehand, to read their periods from the server.
- **No text inside.** Every visible string and every accessible name comes in as a prop, through
  `labels`. The one mark the controls write on their own is the hyphen of an empty segment, `--`.

## 🔀 Migrating to 0.1

0.1.0 is the first version of this package. The controls come from `@proedis/ui` 2.x unchanged; only
the import changes.

| Was, in `@proedis/ui` 2.x | Is now |
| --- | --- |
| `@proedis/ui/forms/date-picker` | `@proedis/dates/date-picker` |
| `@proedis/ui/forms/range-date-picker` | `@proedis/dates/range-date-picker` |
| `@proedis/ui/forms/date-time-picker` | `@proedis/dates/date-time-picker` |
| `@proedis/ui/forms/date-time-range-picker` | `@proedis/dates/date-time-range-picker` |
| `@proedis/ui/forms/time-input` | `@proedis/dates/time-input` |
| `@proedis/ui/forms/time-range-picker` | `@proedis/dates/time-range-picker` |
| `@proedis/ui/forms/duration-input` | `@proedis/dates/duration-input` |
| the calendar, private to ui | public, `@proedis/dates/calendar` |
| `dayjs`, an optional peer of ui | a peer of this package; ui no longer asks for it |
| the classes, generated through the stylesheet of ui | `@import '@proedis/dates'` after `@import '@proedis/ui'` |

## 🤝 Compatibility

| Requirement | Range |
| --- | --- |
| `react` | `>=19.0.0 <20.0.0` |
| `@proedis/ui` | `^3.0.0` |
| `@base-ui/react` | `^1.7.0` |
| `dayjs` | `^1.11.0` |
| `tailwindcss` | `^4.1.5` |
| `typescript` | `>=5.2.0` |
| Runtime | ES2022, roughly Safari 16.4 / Chrome 94 / Node 16.11 |

⚠️ The `@proedis/ui` range is **reflected from this repository at build time**, so it moves with every
version cascade. The published `package.json` is the authority.

## 📄 License

MIT © [Proedis S.r.l.](https://proedis.net)
