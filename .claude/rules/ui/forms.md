---
paths:
  - "packages/ui/ui/src/forms/**"
  - "apps/platform/src/routes/ui/forms/**"
  - "apps/platform/src/examples/forms/**"
  - "apps/platform/src/routes/dates/**"
  - "apps/platform/src/examples/dates/**"
  - "apps/platform/src/routes/ui/form-binding/**"
  - "packages/ui/dates/src/**"
---

# `@proedis/ui` and `@proedis/dates`: forms

Moved verbatim from `packages/ui/ui/CLAUDE.md`, which holds the invariants of the whole package: an "above" or a "below" in the text points there. The date and time controls live in `@proedis/dates` since ui 3.0 (2026-12-02); what this file says of them holds there.

Three things taken from the `form-control` of PinTips, shaped to this package (the rest of it was
weighed and left out: shortcut props, a `role="alert"` error, a state icon on the border):

- **A form's state flows to its overlay, and nowhere else upward.** `Form` takes `submitting` and
  `dirty` from the caller (never a state of its own) and reports them to the `FormHost` it sits in:
  `Dialog`, `Drawer` and `Popover` keep the report with `useHostedFormState` and derive their `busy`
  (`'submit'` while sent) and `dirty` from it, a prop of the caller still winning (`busy="load"`). The
  host also carries the overlay's `requestClose`, which is how `Form.Cancel` leaves through the gate
  (`forms` comes before `overlays`, so the form reaches the overlay through a context it owns, never an
  import). `Form.Submit` reads the state from the form around it or, in a footer outside the
  `<form>`, from the host; its `loadingLabel` is required because it may spin at any time. In a page
  `Form.Cancel` is a `type="reset"`, which a form library turns into its own reset.
- **Every control declares its binding** (`core/binding.ts`): `TextInput.binding` & co., through
  `bindable`, the kind of its value (`text`, `number`, `date`, `option`, `options`, `boolean`, `files`)
  and how a form's value becomes its props, the empty value included (`''`, `null`, `[]`), so a bound
  control is controlled from its first render. `bind` is a method, not a property, so a binding of a
  precise value fits where any binding is asked for. This is what lets `@proedis/form` import no
  control, hence none of their optional peers. A new control declares its binding in the same commit.
- **`FieldShell` is the one frame**, the package's and an application's. TextInput, NumberInput,
  Select, MultiSelect, the two Combobox, Autocomplete and DatePicker render it with a slot of their own (`data-slot`, which also names `<slot>-leading` and `<slot>-trailing`), and the suite
  rule `suite/ui-field-shell` keeps it so: the classes, sizes, gap and states of `text-control` may be
  imported by `field-shell` and by `textarea` alone. Textarea is the one control that is its own frame,
  because the handle that resizes it belongs to the textarea. The focus stays a matter of CSS
  (`data-field-control`), never a `focused` prop; `invalid` and `disabled` add to the field and never
  take it away. ⚠️ Three things measured while moving the controls onto it. The children sit in the row
  directly, with no content wrapper, so a control keeps the markup it had; the icons of the two slots are
  quiet, the rest keeps its colours. The states are written after the props it is handed, because
  NumberInput renders it through Base UI's `render`, whose own `data-readonly=""` would otherwise replace
  ours. And a control whose context reaches into the slots wraps the frame, not its children:
  `TextInput.Action` sits in `trailing`, and inside the frame it read the default context, an `sm` field
  drawing an `md` action and a disabled one showing it. The frame fills its row; DatePicker and
  NumberInput say `w-auto` / `min-w-auto`.
- **`Field` is props, and the state flows down only.** `label`, `description`, `hint`, `error`,
  `errorSummary`, `status` with `message`, `required`, `optional`, `icon`, `counter`; the control is
  the one child. The parts (`Field.Label` & co.) are gone, and so is the registry they used to tell the
  field it was required or invalid from an effect: four of the five pieces of state travelled upward,
  which is why nobody could read a `<Field>` and say what it was. The registry left keeps only what a
  control must tell its field (`setNativeLabel`) and what the form reaches the field by; the field
  registers its own error with the form summary.
  ⚠️ Three rows, decided by Marco: the label, with its `description` under it and above the control
  (a `Label`, so the description is never inside the name); the control; one line under it, the `hint`
  or, in its place, the message of a status. **The hint and every message have the same height**, and
  that is a requirement, not a nicety: one size and line height (`MESSAGE`, `text-xs leading-snug`), the
  mark in `StatusGlyph`, a box exactly one line tall. Measured on the four of them: the line 16.5px, the
  field 98.25px, the field under it not moving by a pixel. The line is drawn only when it says
  something, so a field with no hint opens a line at its first error; a hint reserves it.
  `status` is `error` (from `error`, which wins), `warning` or `success`: only `error` makes the control
  `aria-invalid` and keeps the double border; the other two colour the frame (`data-status` on
  `FieldShell` and `Textarea`) and the line with the ink of their tone. The line never widens its field
  (`contain-inline-size`, Matteo, 2026-12-01): a field with no width of its own used to grow to the
  length of an error the moment one appeared, moving the layout sideways; now the message wraps under
  the control. The controls as wide as their content (DatePicker, DurationInput, TimeInput,
  TimeRangePicker) keep that width inside a wider field (`justify-self-start` on the frame, or a row
  around it for DatePicker), so their buttons stay at the end of what they hold. `block` (Matteo,
  2026-12-16, from CD Next `[Design-13]`: a period whose end may stay open is two DatePicker on half a
  row each) fills the column instead, on every control of `@proedis/dates`: the frame keeps the width of
  `FieldShell`, the text (or the segments) grows, the buttons stay at the end; in the two DateTime the
  date grows and the time keeps its width. A boolean, not `Responsive<boolean>` like `Button.block`: a
  class chosen per breakpoint has to be declared in a stylesheet, and `dates.css` declares nothing. A
  single-span field already takes the whole row below 32rem, which covered the case asked for; it can
  become responsive later without breaking a caller. `NumberInput` takes the same `block` (Matteo,
  2026-12-21, from CD Next `[Design-15]`): its width step leaves and the frame fills the column, the value
  still at the end beside its unit (measured: 287px in a cell of 287, 96px without). Tones like `primary` were asked
  for and left out on purpose: a field has a status, not a brand colour.
- **The rule between two `Form.Section` sits halfway**, 24px above and 24 under (Matteo, 2026-12-16,
  from a graphic review of CD Next). Above it is the gap of the form, so the section carries no margin
  inside a form; it carries `mt-6` only outside one, where nothing else keeps the two apart. Both
  together were 48px above the rule and 24 under it.
- **`optional`** takes its word from the caller, and is not shown with `required`.
- **`Field` `orientation`** is ignored in a `Form.Section` (`FormSectionContext`), whose rows of
  three tracks keep the labels aligned. Out of one, the label takes a third of the field
  (`grid-cols-field-horizontal`, a percentage and not a fraction, so a counter in the third column
  does not move the control). Each orientation places every part again (`ORIENTATION_LAYOUT`), so
  a map that comes back to `vertical` leaves nothing of the other layout.

- **A single `span` keeps the rule of the section, a map turns it off.** One value collapses below
  32rem of the section (`@max-lg`, a container query), which is what keeps a form right in a drawer
  on a wide window. A map speaks of the window, like every `Responsive` here: the container sizes of
  Tailwind carry the same names for other widths (`@sm` is 384px, `sm` 640px), and two scales under
  one vocabulary would be read wrong. Who passes a map has taken the decision at every width.

- **`CheckboxGrid` is sections, each with a grid of its own, not one treegrid.** The headers are an
  `Accordion` (`inset`, controlled from `openGroups` or the search), so they are headings and Tab
  stops; the rule under the last group is the grid's own (`*:last:border-b`), not the accordion's; the body of an open group is
  a `grid` with its own moving tab index, on the boxes themselves so the state is what gets announced.
  Base UI has no grid, so that index is written here. A closed group has no parent boxes on purpose
  (design system, proposal R1-1): to act on a group, open it. The box is `CHECKBOX_BOX` from
  `choice/choice.tsx`, the same recipe as `Checkbox` without the alignment on a label and without its
  focus, which the cell carries. The marks of change come from `savedValue`, not from a flag the
  caller keeps. The search is the caller's (`visibleItems`): the labels are nodes,
  and only the caller knows their text. The grid template is an inline style, a free measure: its
  number of columns comes from the data.
  `itemBoxes` (Matteo, 2026-12-01, from CD Next `[M3-24]`, the grid of the permissions of a profile in
  Orbit.Web) is the same parent box turned on its side: one per item, over its editable columns, through
  `resolve`, announced, a click on the name doing the same. It is a cell of the grid and not a box inside
  the name: the name is the `rowheader` every box of the row is labelled by, and a checkbox inside it
  would leak its own name into every one of them. For the keyboard it is column `-1`, before the
  choices; the row of the parent boxes has no box there, and a move into that column lands on its first
  parent box. Opt in, with its two labels required by the type (`CheckboxGridItemBoxesProps`, a fragment
  the strict-props check knows by its suffix).

- **`ColorPicker` and `IconPicker` are one private field, `forms/swatch-field`, and always a Combobox**
  (Matteo, 2026-12-01, for the colour and the icon of a type in CD Next, `[M3-17]`, `[M3-26]`). Base UI's
  `Combobox` in its `grid` mode gives the two-dimensional arrows and `role="grid"`; its documentation asks
  for a Select wherever no input is rendered, and a Select has no grid, so the search is always there,
  even over six colours. The rows are chunked by hand (`columns`), since the grid reads its rows from the
  DOM, and the last row is padded with empty places so a swatch is never stretched. A swatch has no text:
  each cell carries its label for a screen reader, and the foot shows the highlighted name for the eye.
  The colour of a swatch is an inline style, a value from the data. `renderIcon` instead of icon
  elements in the options, with `maxResults`: the list of lucide is 2,410 names, and elements would be
  2,410 components at the opening; measured, 64 drawn. `allowCustom` on the ColorPicker (Matteo,
  2026-12-01, asked while reviewing it) reads the search as a hex as well, through two hooks of the
  field: `typedOption` offers the typed value first (the option of the palette with that hex, when there
  is one) and `outsideOption` shows a saved value that is not in the palette. Saved `#RRGGBB`, uppercase,
  which is what Orbit.Web already saves; opt in, because Orbit.Web disallowed typing on purpose.
  The panel is not as wide as the field, as every other list is: it is at least as wide as its grid at
  32px a cell (`panelMinWidth`, an inline style since `columns` is a prop), and sticks out of a narrow
  field (Matteo, 2026-12-16, from the cost centres of CD Next: under a narrow field the eight cells had
  shrunk to the 20px of the icon, and the icons touched).

- **`TimeInput` and `TimeRangePicker` are one private field, `forms/time-input/timeField`** (Matteo,
  2026-12-01, for the time slots of the services in CD Next, `ServiceDayTimeShift`, two `TimeSpan` in one
  day). Segments like `DurationInput`, not the masked text of `DatePicker`: a time has two parts of fixed
  width, and a spinbutton per part gives the arrows a meaning. `DurationInput` was left alone on purpose:
  a duration carries and is not capped at a day, and sharing its code would have put both behaviours
  behind flags. On the arrows the minutes go to the next multiple of `step` and stop at the last one of
  the hour (30 with a step of 30, measured, not 59). The list opens on the chosen time or the first after
  it (08:47 opens on 09:00). Bound as `date`, because the empty value is `null`: a plain `z.string()` is
  required, as on a date.

- **`DateTimePicker` is a `DatePicker` and a `TimeInput`, side by side, and its value an instant in UTC**
  (Matteo, 2026-12-01, for the instants of Orbit's API in CD Next). `"2026-12-01T07:30:00.000Z"` in and
  out, the local date and time on screen: a value without its zone, converted at the edge like the TimeSpan
  of a `TimeInput`, was weighed and left out, because forgetting the conversion sends the wrong hour to
  .NET without an error. Two frames and not one, so each part keeps its calendar or list and its keyboard,
  already verified. The parts live in a draft, since half an instant has no value: `null` until both are
  there, a date picked alone taking `defaultTime` (`00:00`, Matteo's choice over a report), a time alone or
  an emptied time reported `incomplete` on leaving. `min` / `max` are instants: the days of the calendar,
  and the times of the boundary days. `DateTimeRangePicker` is two of them, the end starting at the start,
  `order` on leaving; the dash goes with the end, so a narrow row wraps before it and reads "– end".

- **`OtpInput` is Base UI's `OTPField`, each box a `FieldShell`** (Matteo, 2026-12-01, for the code of
  the sign-in and of the second factor in CD Next). The box is the frame of every control, so its border,
  its states and its focus are theirs, squared with `aspect-square` on the control height. `length` is
  required and has no default: it is the server's, and a wrong default fills an SMS autofill short in
  silence. `alphanumeric` normalises to uppercase (a recovery code read aloud). The dash of a group is
  drawn, not written, so no visible string ships. The blur reaches a form only when the focus leaves the
  whole code, or a form validating on blur would report an incomplete code at the second digit. Bound as
  `text` (empty `''`); the counter of `BoundField` is opt-in, so none appears under the boxes.

- **`InputGroup` is one value in parts, one frame, one object** (Matteo, 2026-12-16, task C10, from the
  `StreetNumberInput` of CD Next: a `FieldShell` around two native inputs with their own value and blur).
  A compound, `InputGroup.Input` and `InputGroup.Separator` as direct children, the value
  `Record<string, string>` under the `name` of each part, `{}` while empty and a part never typed missing;
  bound as `text`. Layout only (each input with its own value) and a config prop were weighed and left
  out: the first leaves the binding and the blur to every application, the second takes the JSX away. The
  first part is Base UI's `Input`, tied to the label, description and message of the `Field`, and the ref;
  the others are native inputs named by `label`, required on every part (the first uses it outside a
  field): a second Base UI control in one field would take the id of the label away. Every part carries
  `data-field-control`, and a frame may hold several: it lights from any of them, while a press on the frame
  and the error summary go to the first, the one `querySelector` finds. The blur reaches a form once, as in `OtpInput`.
  The keyboard is written here: the text of the next separator typed at the end of a part moves on and is
  not written, the arrows at the edges and a Backspace on an empty part move between parts (measured with
  real keys; a synthetic insert of text fires no keydown). Equal parts by default (`flex-1`), a short one in
  its `className`. ⚠️ A field shows the message of its own name, so a schema with a rule on a key
  (`streetNumber.number`) refuses to submit with nothing on screen (measured: no message, no invalid
  frame, no submit): the parts are optional and the rule a `refine` on the object, which the documentation
  says in a warning. The ref of the group reaches the first part through a context of its own: inside the
  state the React Compiler's lint read every field as a ref.
  The review before the release (2026-12-18): a part calls its own `onChange` before the group's (it was
  dropped), and its `disabled` and `readOnly` add to the group's, as the states of a field do. A part of
  `type="number"` has no caret: `setSelectionRange` threw on it, so the caret is placed only on the types that
  have one, and the prop says to prefer `inputMode="numeric"`, since from a number part only Backspace moves.

- **`YearCalendar` is a year of days, chosen or pressed** (Matteo, 2026-12-17, task C2, for the calendar of
  execution of a service in CD Next, `Calendar` and `CalendarDay` of Orbit, `[Design-17]`). Twelve months in a
  `Grid` that wraps by its own width (14rem, seven days of 32px, `--year-calendar-month-width` since the review of 2026-12-18, inline in the template of the grid so a theme reaches it), not by breakpoints: it sits in a
  page as in a dialog. Each month six weeks, so a row of months lines up, its days of other months left empty.
  Two uses, a union of the type (`YearCalendarValueProps`, named by its suffix in the strict check), since a
  press with two meanings is a mistake: the days **chosen**, a `string[]` of ISO days in order, across years
  (the year shown is a view), bound as `options` with `[]`, a press adding or taking a day and Shift every
  day from the last one pressed, the way the pressed day goes, its count in the header (`labels.count`, of
  the year shown, `aria-live`) and optionally per month; or the days **pressed** (Matteo: other sections will
  want a press that opens a day), `onDayPress(day, event)`, nothing chosen and no count. Matteo asked for
  both, and for the colour and the content of a day to be the caller's: `YearDayMeta` adds to the `DayMeta`
  of the month grid a `tone` (the soft row of `TONE_CLASSES`) and a `color` from the data (`DATA_COLOR_CLASSES`
  with `dataColorStyle`, winning over the tone), and `renderDay(day, state)` draws the content while the cell
  (button, focus, keys, name, size) stays the calendar's, the shape of `renderOption`. A chosen day stays in
  the primary over any colour; a coloured day keeps its fill under the pointer and takes a ring of its ink;
  the quiet ink of a weekend or a muted day is for a day with no colour, or it would beat the ink of the
  tone. The keyboard of the month grid runs across the twelve months and into the next year, one Tab stop,
  Enter and Space pressing (with Shift, the stretch); the `ref` reaches the day holding that stop, which also
  carries `data-field-control`. `min` and `max` stop the arrows at their years and clamp the keyboard. The rule
  that generates days ("every Monday") is not a prop: the caller computes the value. The arrow of the
  header is `calendar/ArrowGlyph`, private, shared with the month grid. Measured in a browser: a press adds
  and takes, Shift added 3, 5 and 6 February around a chosen 4th (102 to 106), the arrows, Page Down and Home
  moved across months and Shift Page Down into 2028, Shift Enter took 8 to 11 March out, a press of the
  second example called the caller and chose nothing, read only changed nothing, light and dark read.
  A drag across days marks a stretch (Matteo, the same day: proposed as a second step and asked for after),
  as Shift does: chosen or taken out together the way the first day goes, or, with `onDayPress`, handed to
  `onDaysPress(days)`, the days of the stretch that can be pressed, in order (Matteo: an array, abstract like
  the rest). At once with a mouse or a pen, after a hold of 250ms under a finger, a move of 8px before it a
  scroll; then a non passive `touchmove` keeps the page still. The day under the pointer is found with
  `elementFromPoint`, since a touch captures its pointer to the first day; the listeners go with one
  `AbortController`. The days crossed take `data-in-stretch`, Esc drops it, a press that never leaves its
  day stays a click, the click that ends a drag on a day is swallowed.

- **`ResourceCalendar` is the periods of many resources, a row each and a column per day** (Matteo,
  2026-12-18, task "Calendario a righe", for the calendar of the absences of Risorse Umane in CD Next,
  `[RisorseUmane-13]`, and the week of Planning). Not a control: no field, no binding, no value; it draws
  what it is handed and reports presses. Generic in its resource (`{ id }`, drawn by `renderResource`, named
  as text by `resourceLabel`) and its period (`{ id, resourceId, start, end, label, tone, color }`), the
  shape of `renderOption`. A day is the unit (Matteo: hours and half days left out of the first version):
  `start` and `end` are a day or an instant read in local time, a period covers every local day it touches,
  and an instant at midnight sharp closes the day before, or an absence up to `T00:00` would fill a day it
  never reaches. No `end` is open, drawn to the last day shown and faded (`mask-r-from-75%`); cut by the
  days shown it loses its corner there. Periods sharing a day of a row go into lanes, the earlier and longer
  on top, and the row grows (Orbit.Api forbids overlapping absences, Planning does not). `span` is
  `{ weeks }` or `{ months }`, not a count of days as first proposed: a month of 31 days moved by 31 drifts
  off the first of the month by March; Today shows the span holding today from the start of its week or
  month, `from` controlled can be any day. One `role="grid"`, a `Grid` per row with the tracks inline (the
  count of days is the data's): the heads `min(12rem, 40vw)` and a day `minmax(2.5rem, 1fr)`, so a week fills
  its frame and a month scrolls; the grid's own `min-width` is the sum, since `w-max` with `1fr` tracks
  widened every day of a month (measured, 57px). Both widths are variables with their defaults inline
  (`--resource-calendar-header-width`, `--resource-calendar-day-width`), since `dates.css` declares nothing;
  the page names them in its Customization, where the reader of the theme cannot find an inline variable.
  The heads stick to the top and the start of the frame, and the name of a month and the default label of a
  bar stick beside the heads while they scroll (the bar is `overflow-clip`, not hidden: a hidden overflow is
  a scroll container, and the label stopped sticking). The bars are `aria-hidden` and let the pointer
  through: a press always lands on a day, the lane under the pointer says which period (measured on one
  Thursday of three lanes: Market, Stadium, Old town), an empty day is `onDayPress({ resource, day })`; a
  click without a point (from a script) reads as the top lane, where it read as lane -1 and created an
  absence over a holiday. The keyboard of a grid, one Tab stop on a cell named "resource, date, hint,
  periods", the arrows crossing into the span before or after, Page Up and Down by a span, Enter the period
  of the top lane or the day. Name and loading are required by the type (`ResourceCalendarNameProps`,
  `ResourceCalendarLoadingProps`), proved with a throwaway file, since `types.check.tsx` lives in ui and ui
  does not depend on this package. A drag across empty days to create a stretch was proposed as a second step,
  as on `YearCalendar`.
  The review before the release (2026-12-18) changed five things. An empty lane of a covered day presses the
  top period, never `onDayPress`: in a row of two lanes the lower half of a day covered only on top created an
  absence over it. `onRangeChange` also reports the first days, once the calendar opens (an effect, deduplicated
  with the last days reported, while a press of the arrows still reports in its handler, since with `from`
  controlled that report is the request to move), and `resourceCalendarRange({ span, locale, from })` computes
  them beforehand; a new kind of `span` aligns the days kept again (a week shown from the first of a month
  started on any day). A `from` dayjs cannot read shows the span of today, and a span counts one at least: `""`
  looped forever and `{ weeks: 0 }` threw. The loading label is text inside the live region, which announces
  its text and not its name. `renderResource` is optional, the label being the head. `YearCalendar` reports a
  coloured day as `data-tone="color"`, as `IconBox` and this calendar do.

- **No long dash on screen, ever** (Matteo, 2026-12-01). An empty segment of TimeInput, TimeRangePicker
  and DurationInput is `--`, two `EMPTY_MARK`; the dash of a period (dates, times, a range slider) is
  `' - '`, the hyphen between two spaces. The spaces are load-bearing: a date may hold hyphens of its own
  (`9-11-2026` in Dutch), so `rangeDashIndex` reads the dash of a period only between spaces or first, for
  a period open at its start. Measured on the module: Italian and Dutch, typed, read and written, the open
  start included.

Two engines under one look, on purpose: `Select` and `MultiSelect` run on Base UI's `Select` up to
`searchThreshold` and on its `Combobox` past it, because a Select cannot hold a search. Never switch
engine while a list is open.

- **An option richer than a name is drawn by the caller, through `renderOption`** (Matteo and Marco,
  2026-12-16, task C11, the `renderOption` of Orbit.Web). The option type is generic
  (`Select<TOption extends SelectOption>`), so the option carries the fields of its record and the render
  reads them typed: on Orbit.Web, on Mantine, the render had only `value` and `label` and looked the record
  up by key in every selector. The render replaces the content of the row only: the row, the highlight,
  the keyboard and the tick stay the Select's, and the render receives `selected` for a look of its own.
  `label` stays required and does everything that is not drawing (the search, the letter on the closed
  field, the read only text), so a visual in the render is `aria-hidden`; measured, the name of a row is
  its text, "Compactor 12 FG 482 KT", the icon left out. `renderValue` draws the value in the closed
  field, where Orbit.Web had `renderLeftSection`; read only shows the label. `MultiSelect` takes the same
  `renderOption`, beside its box, and no `renderValue`: its closed field is chips, which keep the label.
  It does not have the bug of the letter after Escape below: in a list of several values Base UI's
  typeahead only highlights. A row drawn by the render centres its tick or its box on the row
  (`LIST_CUSTOM_ITEM_LAYOUT`, Matteo, 2026-12-16): its content is often an icon box and two lines, and at
  the top the box read as belonging to the title alone. A plain label that wraps keeps them on its first
  line, as a Checkbox with a description does. Measured: box, tick and content on the same middle.
  The two `Combobox` take it too, generic in their item (`ComboboxItem`), in place of the label and the
  line of `code` and `description` they draw on their own; the field keeps the label and the code, the
  chips the label, and no `renderValue`. A value with no record (a `value` no `selectedItem` or
  `selectedItems` matches, shown as `{ value: key, label: key }`) is not handed to the render: it is not a
  record of the caller's type, so it keeps the plain row. An application that maps its results into
  richer items keeps the array stable across renders (`useMemo`), or the list is a new one at every render. Built-in fields (an `icon`, a
  `color` on `SelectOption`) were weighed and left out: the render composes `Item`, `IconBox` and
  `BadgeDot`, which already take a colour from the data.
- **`Autocomplete` is a text, and a suggestion only helps to write it** (Matteo, 2026-12-16, task C7, from
  the street of an address in CD Next, a `TextInput` with a native `datalist`). On Base UI's `Autocomplete`,
  whose guide sends a value that may be any text there and a record to the Combobox. Bound as `text`, empty
  `''`, so it takes the place of a `TextInput` with the schema unchanged. The suggestions are strings: a
  record is a Combobox, and an item type with `renderOption` was weighed and left out. `filter` is
  `contains` (accents and case aside, `matchesSearch` of the list panel) for a list of the caller's, `none`
  for results a server already searched; the field filters before Base UI, which gets `filter={null}`. Four
  decisions, each measured with real keys: nothing is highlighted on its own, or "via ro" and Enter would
  write "Via Roma" unasked; the arrows highlight without touching the text (`mode` `list`); no suggestion
  closes the list and says nothing, since a new text is not an error, and a suggestion equal to the text is
  left out; Esc with the list closed is refused to Base UI, which empties the text there (measured, the
  value gone), and goes on to the container. A failed search is a quiet line in the grey of a message, not
  the red `ListError` of the Combobox: the text typed is still a value. "Searching…" only past 300ms
  (`useDelayedBusy`), the count announced on arrival.

- **`TagsInput` is a list of texts the user writes, each a tag** (Matteo, 2026-12-16, task C9, for the options
  of a custom field in CD Next, written one per line in a `Textarea`). Written here on `FieldShell`: Base UI
  has no field of free tags, and the chips of `ListChips` are a closed field (one row, "+N", an x without
  the focus). The value is a `string[]`, bound as `options`, empty `[]`, so `.min(1)` makes it required;
  `max` is a prop, since `@proedis/form` hands a list control nothing and changing that would reach
  MultiSelect too. A tag is trimmed, an empty one never added, a duplicate refused whatever its case: the
  text stays in the input, the tag it repeats is marked (`data-duplicate`) until the next keystroke, and the
  refusal is announced. Enter and the comma add (the comma read in `onChange` too, which a phone keyboard
  inserts without a key event), a paste with commas, lines or tabs adds one tag each, and leaving the field
  adds what was left, so nothing typed is lost in silence; an empty Enter is left to the form. The tags wrap
  and the frame grows (`h-auto min-h-control-*`: one row is the height of the control, measured 32, 36 and
  40; two rows 54), since they are being edited. From the keyboard Backspace or ← at the start of the input
  moves to the last tag and a second Backspace removes it, never the first press. The text is Base UI's
  `Input`, the control of the field: a native `<input>` was named by its placeholder instead of the label
  (measured, "Add an option" for "Options"). The blur reaches a form once, when the focus leaves tags and
  input together. Reordering by dragging waits for C6, as a prop that breaks nothing. ⚠️ The React Compiler
  does not lower `||=` (`BuildHIR::lowerExpression`): the build skipped the whole component until it was
  written as a plain assignment.
  The review before the release (2026-12-18): `name` goes to one hidden input per tag, as in MultiSelect,
  where it sat on the text input and a form sent the half typed text; that input is `autoComplete="off"` and
  renders through a function that drops `name`, since Base UI hands its `Input` the `name` of the `Field`.
  Every text refused (a duplicate, past `max`) stays in the input joined by `, `, where a paste past `max`
  kept the first and lost the rest, and a comma kept the refused text and lost the one after it; only a new
  comma adds again, so editing the refused text does not re-announce it at each key. A paste goes in at the
  caret, replacing the selection, and a tag's key is its text, so removing one no longer remounts the others.

- **A letter typed while the list closes goes to the trigger.** Escape closes the list, but Base UI keeps
  it mounted for its exit with the focus on the highlighted option, so a letter right after Escape reached
  the option and its typeahead chose the first match: a value changed with the list closed, measured on
  the plain Select (Chieri, Escape, `p`: Pinerolo). The popup takes such a letter in its capture phase
  and does what the closed field does with it.
- **The search of a MultiSelect stays after a tick**, as its JSDoc always said. Base UI's Combobox in
  multiple mode empties a search that sits in the popup once an option is chosen while filtering
  (`input-clear`, in the same press as the `item-press` of the choice), so every tick sent the list back
  whole: measured, `mo`, a press on Moncalieri, 20 towns again. That one emptying is refused (the ref set
  by an `item-press` with a search, read once); the user's own emptying and the one of closing go through.

- **The input inside a frame is exactly one line tall, and the frame keeps the press.** An `<input>`
  taller than its line centres the text on its own, and Chrome rounds that centring apart from the way
  the flex row centres the prefix, the suffix and the icons beside it: measured on the 36px frame, the
  value sat 1px under its prefix at 1x and at 2x (Marco caught it on a prefixed TextInput). The input
  therefore stretches to the frame with `frame-line`, a padding of half the room left by one line
  (`--frame-room`, written on the frame by `frame-room-*` from the control height less the border), so
  the browser has nothing to centre and a press anywhere in the frame still places the caret. A search
  row in a panel, which has no frame, uses `h-lh`. Measured after: prefix and value on the same rows at
  1x, 2x and 6x in Chrome, and in WebKit, which was already right; every visible input of the form pages
  with a content box of exactly one line. ⚠️ `h-full` must not come back on these inputs: it is what
  reintroduces the pixel.

