import {
  AlignVerticalSpaceAround,
  AppWindow,
  ArrowDownUp,
  ArrowUpCircle,
  BadgeCheck,
  Bell,
  BookOpen,
  Bot,
  Box,
  Boxes,
  Brackets,
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChartGantt,
  ChartNoAxesGantt,
  ChevronsLeftRight,
  ChevronsUpDown,
  CircleDot,
  CircleUser,
  CircleUserRound,
  Clock,
  Columns2,
  Columns3,
  Compass,
  Component,
  Contrast,
  Copy,
  Crop,
  DatabaseZap,
  Dot,
  Ellipsis,
  FileCheck2,
  FileText,
  FormInput,
  Frame,
  GitCommitVertical,
  Grid2x2Check,
  Grid3x3,
  Hash,
  Heading,
  ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LayoutGrid,
  LayoutList,
  Link2,
  List,
  ListChecks,
  ListFilter,
  ListPlus,
  Loader,
  LoaderCircle,
  MessageSquare,
  MessageSquareWarning,
  MessagesSquare,
  Minus,
  MonitorSmartphone,
  MousePointerClick,
  MoveHorizontal,
  Palette,
  PanelBottom,
  PanelRight,
  PanelsTopLeft,
  Paperclip,
  Pilcrow,
  Pin,
  RectangleEllipsis,
  Rows3,
  ScanLine,
  ScrollText,
  Search,
  Shapes,
  SlidersHorizontal,
  Smartphone,
  SquareCheck,
  SquareDashed,
  SquareStack,
  Table2,
  Tag,
  Tags,
  TextCursorInput,
  TextSearch,
  Timer,
  ToggleLeft,
  ToggleRight,
  Tv,
  Webhook,
  WrapText
} from 'lucide-react';

import type { LucideIcon } from 'lucide-react';


/* --------
 * Types Definition
 * -------- */

/** A peer an import of the subpath needs installed: optional for ui, whose subpaths each bring their own */
export type Peer = '@base-ui/react' | '@tanstack/react-table' | 'dayjs' | 'react-markdown' | 'remark-gfm';

export interface NavItem {
  /** The name of the page: the component, or the topic */
  readonly title: string;

  /** The route, which is the subpath for a component: `/ui/actions/button` documents `@proedis/ui/actions/button` */
  readonly to: string;

  /** One line, shown on the overview and under the title of the page */
  readonly description: string;

  readonly icon: LucideIcon;

  /** The specifier an application imports it from, when the page documents an entry point */
  readonly subpath?: string;

  /** The optional peers that subpath needs */
  readonly peers?: readonly Peer[];

  /** The page is written. A page still to write is listed, greyed, so the map is complete from day one */
  readonly ready: boolean;
}

export interface NavGroup {
  readonly title: string;

  /** What the section of the package answers, shown on the overview */
  readonly description: string;

  readonly items: readonly NavItem[];
}


/* --------
 * Constants Definition
 * -------- */

const BASE_UI: readonly Peer[] = [ '@base-ui/react' ];

const MARKDOWN: readonly Peer[] = [ 'react-markdown', 'remark-gfm' ];

const BASE_UI_MARKDOWN: readonly Peer[] = [ '@base-ui/react', 'react-markdown', 'remark-gfm' ];

const BASE_UI_DAYJS: readonly Peer[] = [ '@base-ui/react', 'dayjs' ];

const BASE_UI_TANSTACK: readonly Peer[] = [ '@base-ui/react', '@tanstack/react-table' ];


/**
 * Every page of the site, in reading order: the sidebar, the pager and the overview read this one
 * list. The groups after Foundations are the sections of the package, in the order they depend on
 * each other.
 */
export const NAV: readonly NavGroup[] = [
  {
    title      : 'Getting started',
    description: 'What the package is, how to install it, and the first component on screen.',
    items      : [
      { title: 'Overview', to: '/ui', description: 'The package, its sections and how to start.', icon: Compass, ready: true },
      { title: 'AI and agents', to: '/ui/ai', description: 'llms.txt, the MCP server and the skills: Proedis UI for a coding agent.', icon: Bot, ready: true }
    ]
  },
  {
    title      : 'Foundations',
    description: 'The rules every component follows, explained once.',
    items      : [
      { title: 'Theming', to: '/ui/foundations/theming', description: 'The token contract, the two stylesheets, dark mode and what a product overrides.', icon: Palette, ready: true },
      { title: 'Customization', to: '/ui/foundations/customization', description: 'Every variable of the theme, the default of every spacing prop, and what each component reads.', icon: SlidersHorizontal, ready: true },
      { title: 'Tones', to: '/ui/foundations/tones', description: 'Seven tones, three fills, one table that paints them everywhere.', icon: Contrast, ready: true },
      { title: 'Shared props', to: '/ui/foundations/shared-props', description: 'hideBelow and hideFrom, on every component that renders a root of its own.', icon: Brackets, ready: true },
      { title: 'Responsive values', to: '/ui/foundations/responsive', description: 'One value, or one per breakpoint: how a layout prop changes with the width.', icon: MonitorSmartphone, ready: true },
      { title: 'Polymorphism', to: '/ui/foundations/polymorphism', description: 'The as prop, typed by the element it renders.', icon: Shapes, ready: true },
      { title: 'Slots and data attributes', to: '/ui/foundations/slots', description: 'The data-slot and data-* surface a product skins without touching a call site.', icon: Hash, ready: true }
    ]
  },
  {
    title      : 'Layout',
    description: 'Where things are. No colour, no opinion: every component of the package lays out through these.',
    items      : [
      { title: 'Overview', to: '/ui/layout/overview', description: 'Which primitive to reach for, a screen in primitives, and where they stop.', icon: BookOpen, ready: true },
      { title: 'Box', to: '/ui/layout/box', subpath: '@proedis/ui/layout', description: 'An element with the shared props and nothing else.', icon: Box, ready: true },
      { title: 'Stack', to: '/ui/layout/stack', subpath: '@proedis/ui/layout', description: 'A column or a row with a gap, or equal columns: the container everything else is.', icon: Rows3, ready: true },
      { title: 'Cluster', to: '/ui/layout/cluster', subpath: '@proedis/ui/layout', description: 'A row that wraps, centred on its line: tags, actions, filters.', icon: LayoutList, ready: true },
      { title: 'Grid', to: '/ui/layout/grid', subpath: '@proedis/ui/layout', description: 'As many columns as fit, each at least a given width.', icon: LayoutGrid, ready: true },
      { title: 'Center', to: '/ui/layout/center', subpath: '@proedis/ui/layout', description: 'Content centred on both axes, with a maximum width.', icon: AlignVerticalSpaceAround, ready: true },
      { title: 'Container', to: '/ui/layout/container', subpath: '@proedis/ui/layout', description: 'The page column: a maximum width and the side padding.', icon: Frame, ready: true },
      { title: 'Split', to: '/ui/layout/split', subpath: '@proedis/ui/layout', description: 'A fixed rail and a flexible pane, stacked below a breakpoint.', icon: Columns2, ready: true },
      { title: 'Spacer', to: '/ui/layout/spacer', subpath: '@proedis/ui/layout', description: 'The free space of a row or a column, pushing what follows to the end.', icon: MoveHorizontal, ready: true },
      { title: 'Sticky', to: '/ui/layout/sticky', subpath: '@proedis/ui/layout', description: 'Pinned to the top or the bottom edge while its parent scrolls.', icon: Pin, ready: true },
      { title: 'AspectRatio', to: '/ui/layout/aspect-ratio', subpath: '@proedis/ui/layout', description: 'A box that keeps its proportions at any width.', icon: Crop, ready: true },
      { title: 'Bleed', to: '/ui/layout/bleed', subpath: '@proedis/ui/layout', description: 'Undoes the padding of the container, to reach its edges.', icon: ScanLine, ready: true },
      { title: 'SafeArea', to: '/ui/layout/safe-area', subpath: '@proedis/ui/layout', description: 'The insets of a notch and a home indicator, as padding.', icon: Smartphone, ready: true }
    ]
  },
  {
    title      : 'Primitives',
    description: 'The small pieces with a look of their own, shared by the components above them.',
    items      : [
      { title: 'BusyVeil', to: '/ui/primitives/busy-veil', subpath: '@proedis/ui/primitives', description: 'A veil over content that is working, with a spinner and a label.', icon: SquareDashed, ready: true },
      { title: 'Divider', to: '/ui/primitives/divider', subpath: '@proedis/ui/primitives', description: 'A hairline between two things, with a label when it needs one.', icon: Minus, ready: true },
      { title: 'Label', to: '/ui/primitives/label', subpath: '@proedis/ui/primitives', description: 'The name of a value or a control, with a description under it.', icon: Tag, ready: true },
      { title: 'LoadingBar', to: '/ui/primitives/loading-bar', subpath: '@proedis/ui/primitives', description: 'A thin bar at the top of a region that is loading.', icon: Loader, ready: true },
      { title: 'ScrollArea', to: '/ui/primitives/scroll-area', subpath: '@proedis/ui/primitives', description: 'Native overflow with a thin scrollbar, that shrinks in a flex parent.', icon: ScrollText, ready: true },
      { title: 'Skeleton', to: '/ui/primitives/skeleton', subpath: '@proedis/ui/primitives', description: 'The shape of content that has not arrived yet.', icon: Rows3, ready: true },
      { title: 'Spinner', to: '/ui/primitives/spinner', subpath: '@proedis/ui/primitives', description: 'The rotating ring, with the label a screen reader hears.', icon: LoaderCircle, ready: true },
      { title: 'VisuallyHidden', to: '/ui/primitives/visually-hidden', subpath: '@proedis/ui/primitives', description: 'Text for assistive technology only.', icon: Ellipsis, ready: true }
    ]
  },
  {
    title      : 'Display',
    description: 'What things look like: values, rows, cards, people. Static, renderable from a server component.',
    items      : [
      { title: 'Avatar', to: '/ui/display/avatar', subpath: '@proedis/ui/display/person', peers: BASE_UI, description: 'The circle of a person, with its kinds, sizes, presence, and a group of them.', icon: CircleUserRound, ready: true },
      { title: 'Badge', to: '/ui/display/badge', subpath: '@proedis/ui/display/badge', description: 'A short state or a category, in a tone.', icon: BadgeCheck, ready: true },
      { title: 'BadgeCounter', to: '/ui/display/badge-counter', subpath: '@proedis/ui/display/badge-counter', description: 'A count on a control: unread, pending, selected.', icon: Hash, ready: true },
      { title: 'BadgeDot', to: '/ui/display/badge-dot', subpath: '@proedis/ui/display/badge-dot', description: 'A dot of colour for a state, with a pulse for one that is live.', icon: Dot, ready: true },
      { title: 'Heading', to: '/ui/display/heading', subpath: '@proedis/ui/display/heading', description: 'A title with its eyebrow and its description.', icon: Heading, ready: true },
      { title: 'IconBox', to: '/ui/display/icon-box', subpath: '@proedis/ui/display/icon-box', description: 'An icon in a frame, sized and toned.', icon: Component, ready: true },
      { title: 'ImageBox', to: '/ui/display/image-box', subpath: '@proedis/ui/display/image-box', peers: BASE_UI, description: 'The image of a record in the frame of an IconBox, and the IconBox when there is none.', icon: ImageIcon, ready: true },
      { title: 'Item', to: '/ui/display/item', subpath: '@proedis/ui/display/item', description: 'A row: media, a title that truncates, actions that stay.', icon: LayoutList, ready: true },
      { title: 'LabeledContent', to: '/ui/display/labeled-content', subpath: '@proedis/ui/display/labeled-content', description: 'A quiet name over a loud value.', icon: Tags, ready: true },
      { title: 'Markdown', to: '/ui/display/markdown', subpath: '@proedis/ui/display/markdown', peers: MARKDOWN, description: 'A text written in Markdown, in the look of the package, with the mentions of a thread.', icon: Pilcrow, ready: true },
      { title: 'Person', to: '/ui/display/person', subpath: '@proedis/ui/display/person', peers: BASE_UI, description: 'An avatar with a name, its state and the card on hover.', icon: CircleUser, ready: true },
      { title: 'Surface', to: '/ui/display/surface', subpath: '@proedis/ui/display/surface', description: 'The card, with its header, sections, groups of sections and footer.', icon: SquareStack, ready: true }
    ]
  },
  {
    title      : 'Actions',
    description: 'What a user presses: buttons, menus, views, tabs.',
    items      : [
      { title: 'Accordion', to: '/ui/actions/accordion', subpath: '@proedis/ui/actions/accordion', peers: BASE_UI, description: 'Sections that open and close from their header, in four looks.', icon: ChevronsUpDown, ready: true },
      { title: 'Button', to: '/ui/actions/button', subpath: '@proedis/ui/actions/button', peers: BASE_UI, description: 'Four fills, seven tones, three sizes, and IconButton with the tooltip it always carries.', icon: MousePointerClick, ready: true },
      { title: 'CopyButton', to: '/ui/actions/copy-button', subpath: '@proedis/ui/actions/copy-button', peers: BASE_UI, description: 'Copies a value to the clipboard and says so, in a field too.', icon: Copy, ready: true },
      { title: 'Menu', to: '/ui/actions/menu', subpath: '@proedis/ui/actions/menu', peers: BASE_UI, description: 'The actions on a thing, with groups, view choices and one level of submenu.', icon: Ellipsis, ready: true },
      { title: 'SegmentedControl', to: '/ui/actions/segmented-control', subpath: '@proedis/ui/actions/segmented-control', peers: BASE_UI, description: 'One choice among a few views of the same thing.', icon: Columns2, ready: true },
      { title: 'Tabs', to: '/ui/actions/tabs', subpath: '@proedis/ui/actions/tabs', peers: BASE_UI, description: 'The sections of one thing read one at a time, with More for those that do not fit.', icon: PanelsTopLeft, ready: true },
      { title: 'Toggle', to: '/ui/actions/toggle', subpath: '@proedis/ui/actions/toggle', peers: BASE_UI, description: 'A button that stays on in a bar, and a group of them.', icon: ToggleRight, ready: true },
      { title: 'Tooltip', to: '/ui/actions/tooltip', subpath: '@proedis/ui/actions/tooltip', peers: BASE_UI, description: 'The dark label over a control, and the provider that groups them.', icon: MessageSquare, ready: true }
    ]
  },
  {
    title      : 'Feedback',
    description: 'What the interface says back: alerts, empty states, notifications.',
    items      : [
      { title: 'Alert', to: '/ui/feedback/alert', subpath: '@proedis/ui/feedback/alert', peers: BASE_UI, description: 'A state that lasts on a page, and what to do about it.', icon: MessageSquareWarning, ready: true },
      { title: 'EmptyState', to: '/ui/feedback/empty-state', subpath: '@proedis/ui/feedback/empty-state', peers: BASE_UI, description: 'First use, no results, a failed load, an item that is not there.', icon: Inbox, ready: true },
      { title: 'Notifications', to: '/ui/feedback/notifications', subpath: '@proedis/ui/feedback/notifications', peers: BASE_UI, description: 'The confirmation of an action, and the store of the confirmations and the jobs.', icon: Bell, ready: true },
      { title: 'Jobs', to: '/ui/feedback/jobs', subpath: '@proedis/ui/feedback/jobs', peers: BASE_UI, description: 'The work that runs in the background: the panel of the jobs and the history button.', icon: ListChecks, ready: true },
      { title: 'ProgressBar', to: '/ui/feedback/progress-bar', subpath: '@proedis/ui/feedback/progress-bar', peers: BASE_UI, description: 'How far a piece of work has gone, and Meter for a quantity in a range.', icon: ChartNoAxesGantt, ready: true }
    ]
  },
  {
    title      : 'Forms',
    description: 'The form, its fields and every control, with the same frame, states and errors.',
    items      : [
      { title: 'Overview', to: '/ui/forms/overview', description: 'The six pieces of a form, what each one does, and which one to reach for.', icon: BookOpen, ready: true },
      { title: 'Form', to: '/ui/forms/form', subpath: '@proedis/ui/forms/form', peers: BASE_UI, description: 'Header, error summary, sections on a grid of six, footer, Submit and Cancel.', icon: FileText, ready: true },
      { title: 'Field', to: '/ui/forms/field', subpath: '@proedis/ui/forms/field', peers: BASE_UI, description: 'The label above a control, the hint or the message under it, the state handed down.', icon: FormInput, ready: true },
      { title: 'FieldShell', to: '/ui/forms/field-shell', subpath: '@proedis/ui/forms/field-shell', peers: BASE_UI, description: 'The frame of every bordered control, the package’s and yours.', icon: Frame, ready: true },
      { title: 'TextInput', to: '/ui/forms/text-input', subpath: '@proedis/ui/forms/text-input', peers: BASE_UI, description: 'The single line text field, with its actions.', icon: TextCursorInput, ready: true },
      { title: 'PasswordInput', to: '/ui/forms/password-input', subpath: '@proedis/ui/forms/password-input', peers: BASE_UI, description: 'A text field that shows and hides its value.', icon: KeyRound, ready: true },
      { title: 'InputGroup', to: '/ui/forms/input-group', subpath: '@proedis/ui/forms/input-group', peers: BASE_UI, description: 'One value in parts inside one frame: a number and its suffix.', icon: Columns2, ready: true },
      { title: 'OtpInput', to: '/ui/forms/otp-input', subpath: '@proedis/ui/forms/otp-input', peers: BASE_UI, description: 'A one-time code in boxes, one character each.', icon: RectangleEllipsis, ready: true },
      { title: 'SearchInput', to: '/ui/forms/search-input', subpath: '@proedis/ui/forms/search-input', peers: BASE_UI, description: 'A lens, a clear action, and Esc that empties it.', icon: Search, ready: true },
      { title: 'NumberInput', to: '/ui/forms/number-input', subpath: '@proedis/ui/forms/number-input', peers: BASE_UI, description: 'A quantity, a weight, an amount.', icon: Hash, ready: true },
      { title: 'Textarea', to: '/ui/forms/textarea', subpath: '@proedis/ui/forms/textarea', peers: BASE_UI, description: 'The multi-line text field.', icon: WrapText, ready: true },
      { title: 'Select', to: '/ui/forms/select', subpath: '@proedis/ui/forms/select', peers: BASE_UI, description: 'One choice from a list, with a search past eight options.', icon: ChevronsUpDown, ready: true },
      { title: 'Slider', to: '/ui/forms/slider', subpath: '@proedis/ui/forms/slider', peers: BASE_UI, description: 'One number on a scale, as a line with a thumb or a bar the height of a field.', icon: SlidersHorizontal, ready: true },
      { title: 'RangeSlider', to: '/ui/forms/range-slider', subpath: '@proedis/ui/forms/range-slider', peers: BASE_UI, description: 'The two ends of a range on a scale.', icon: SlidersHorizontal, ready: true },
      { title: 'MultiSelect', to: '/ui/forms/multi-select', subpath: '@proedis/ui/forms/multi-select', peers: BASE_UI, description: 'Several choices from a list that is not in view.', icon: ListChecks, ready: true },
      { title: 'Combobox', to: '/ui/forms/combobox', subpath: '@proedis/ui/forms/combobox', peers: BASE_UI, description: 'One record or several, among results from the server.', icon: TextSearch, ready: true },
      { title: 'Autocomplete', to: '/ui/forms/autocomplete', subpath: '@proedis/ui/forms/autocomplete', peers: BASE_UI, description: 'A text with suggestions, the value whatever is typed.', icon: TextCursorInput, ready: true },
      { title: 'TagsInput', to: '/ui/forms/tags-input', subpath: '@proedis/ui/forms/tags-input', peers: BASE_UI, description: 'A list of short texts written one by one, each a tag.', icon: Tags, ready: true },
      { title: 'ColorPicker', to: '/ui/forms/color-picker', subpath: '@proedis/ui/forms/color-picker', peers: BASE_UI, description: 'One colour among the product’s, from a grid of swatches.', icon: Palette, ready: true },
      { title: 'IconPicker', to: '/ui/forms/icon-picker', subpath: '@proedis/ui/forms/icon-picker', peers: BASE_UI, description: 'One icon by name, from a grid drawn on demand.', icon: Shapes, ready: true },
      { title: 'Checkbox', to: '/ui/forms/checkbox', subpath: '@proedis/ui/forms/checkbox', peers: BASE_UI, description: 'A box, and a group with the parent box computed from its options.', icon: SquareCheck, ready: true },
      { title: 'CheckboxGrid', to: '/ui/forms/checkbox-grid', subpath: '@proedis/ui/forms/checkbox-grid', peers: BASE_UI, description: 'A grid of boxes in groups that open and close.', icon: Grid2x2Check, ready: true },
      { title: 'Radio', to: '/ui/forms/radio', subpath: '@proedis/ui/forms/radio', peers: BASE_UI, description: 'One choice in view, classic or as cards.', icon: CircleDot, ready: true },
      { title: 'Switch', to: '/ui/forms/switch', subpath: '@proedis/ui/forms/switch', peers: BASE_UI, description: 'On or off, at once.', icon: ToggleLeft, ready: true },
      { title: 'FileUpload', to: '/ui/forms/file-upload', subpath: '@proedis/ui/forms/file-upload', peers: BASE_UI, description: 'Attaching files in a form, and the attachments of an element.', icon: Paperclip, ready: true }
    ]
  },
  {
    title      : 'Form binding',
    description: '@proedis/form: react-hook-form and Zod bound to the forms of the package, a field naming its value and the schema giving the rest.',
    items      : [
      { title: 'BoundForm', to: '/ui/form-binding/bound-form', subpath: '@proedis/form', description: 'The Form bound to react-hook-form and a Zod schema, with useSchemaForm.', icon: FileCheck2, ready: true },
      { title: 'BoundField', to: '/ui/form-binding/bound-field', subpath: '@proedis/form', description: 'A Field bound by name: value, error, label and bounds from the form and its schema.', icon: Link2, ready: true }
    ]
  },
  {
    title      : 'Overlays',
    description: 'What opens above the page: dialogs, drawers, confirmations, popovers.',
    items      : [
      { title: 'Dialog', to: '/ui/overlays/dialog', subpath: '@proedis/ui/overlays/dialog', peers: BASE_UI, description: 'The modal panel, with submit, cancel and the discard prompt.', icon: AppWindow, ready: true },
      { title: 'Drawer', to: '/ui/overlays/drawer', subpath: '@proedis/ui/overlays/drawer', peers: BASE_UI, description: 'The detail of an element beside its list, and its form.', icon: PanelRight, ready: true },
      { title: 'AlertDialog', to: '/ui/overlays/alert-dialog', subpath: '@proedis/ui/overlays/alert-dialog', peers: BASE_UI, description: 'The stop before losing something, in three grades.', icon: MessageSquareWarning, ready: true },
      { title: 'Popover', to: '/ui/overlays/popover', subpath: '@proedis/ui/overlays/popover', peers: BASE_UI, description: 'Help, a choice or a small form, anchored to its control.', icon: PanelBottom, ready: true }
    ]
  },
  {
    title      : 'Data',
    description: 'The detail of a record, the parts a table is drawn with, the pages, the choice and the columns of a list.',
    items      : [
      { title: 'Table parts', to: '/ui/data/table-parts', subpath: '@proedis/ui/data/table', peers: BASE_UI, description: 'The parts a table is drawn with: the columns, declared once by their headers, and the cells.', icon: Rows3, ready: true },
      { title: 'Detail', to: '/ui/data/detail', subpath: '@proedis/ui/data/detail', peers: BASE_UI, description: 'The fields of one record, on the grid of its form.', icon: Grid3x3, ready: true },
      { title: 'Pagination', to: '/ui/data/pagination', subpath: '@proedis/ui/data/pagination', peers: BASE_UI, description: 'The size of a page, the position and four arrows, controlled.', icon: ChevronsLeftRight, ready: true },
      { title: 'SelectionBar', to: '/ui/data/selection-bar', subpath: '@proedis/ui/data/selection-bar', peers: BASE_UI, description: 'The rows chosen: how many, every row, and the actions on them.', icon: ListChecks, ready: true },
      { title: 'ColumnsMenu', to: '/ui/data/columns-menu', subpath: '@proedis/ui/data/columns-menu', peers: BASE_UI, description: 'The columns of a table on screen, chosen from a menu.', icon: Columns3, ready: true },
      { title: 'SortableList', to: '/ui/data/sortable-list', subpath: '@proedis/ui/data/sortable-list', description: 'A list the user puts in order, by dragging or from the keyboard.', icon: ArrowDownUp, ready: true },
      { title: 'Thread', to: '/ui/data/thread', subpath: '@proedis/ui/data/thread', peers: BASE_UI_MARKDOWN, description: 'The messages of a record by day and author, with replies, mentions, files and the composer.', icon: MessagesSquare, ready: true },
      { title: 'TileGrid', to: '/ui/data/tile-grid', subpath: '@proedis/ui/data/tile-grid', peers: BASE_UI, description: 'Tiles of a few sizes the user moves, resizes and removes: a home of widgets.', icon: LayoutDashboard, ready: true },
      { title: 'Timeline', to: '/ui/data/timeline', subpath: '@proedis/ui/data/timeline', description: 'Events in time on a line, down or across: the history of the states of a record.', icon: GitCommitVertical, ready: true }
    ]
  },
  {
    title      : 'Patterns',
    description: 'Screens composed from the components: a page, a list, a record, a form beside a list, the empty and loading states.',
    items      : [
      { title: 'A page', to: '/ui/patterns/page', description: 'Header and actions, figures, the list the page is about.', icon: PanelsTopLeft, ready: true },
      { title: 'A list of records', to: '/ui/patterns/list', description: 'Rows in a card, with their own actions or opening their record.', icon: LayoutList, ready: true },
      { title: 'A record to read', to: '/ui/patterns/detail', description: 'The values of a record in a card, or in a drawer beside its list.', icon: FileText, ready: true },
      { title: 'A form in a drawer', to: '/ui/patterns/form-in-drawer', description: 'Creating and editing beside the list, the form telling the drawer its state.', icon: PanelRight, ready: true },
      { title: 'Empty and loading', to: '/ui/patterns/empty-and-loading', description: 'The three states of a list, and content being refreshed.', icon: Loader, ready: true }
    ]
  },
  {
    title      : 'Hooks',
    description: 'Client only, in the vocabulary of the breakpoints the package declares.',
    items      : [
      { title: 'useBreakpoint', to: '/ui/hooks/use-breakpoint', subpath: '@proedis/ui/hooks', description: 'Whether the window is at least a breakpoint wide.', icon: Tv, ready: true },
      { title: 'useIsMobile', to: '/ui/hooks/use-is-mobile', subpath: '@proedis/ui/hooks', description: 'Whether the window is below the mobile breakpoint.', icon: Webhook, ready: true }
    ]
  }
];


/** The navigation of the section of `@proedis/dates`, under `/dates` */
export const DATES_NAV: readonly NavGroup[] = [
  {
    title      : 'Proedis Dates',
    description: 'The date and time controls, on Proedis UI: what they share, how to install them.',
    items      : [
      { title: 'Overview', to: '/dates', description: 'What the package is, the peers it needs, the stylesheet it adds.', icon: BookOpen, ready: true }
    ]
  },
  {
    title      : 'Dates',
    description: 'A day, a period, an instant: typed or picked from a calendar.',
    items      : [
      { title: 'DatePicker', to: '/dates/date-picker', subpath: '@proedis/dates/date-picker', peers: BASE_UI_DAYJS, description: 'A date, typed or picked from a calendar.', icon: CalendarDays, ready: true },
      { title: 'RangeDatePicker', to: '/dates/range-date-picker', subpath: '@proedis/dates/range-date-picker', peers: BASE_UI_DAYJS, description: 'A period in one field, typed or picked from one calendar.', icon: CalendarRange, ready: true },
      { title: 'DateTimePicker', to: '/dates/date-time-picker', subpath: '@proedis/dates/date-time-picker', peers: BASE_UI_DAYJS, description: 'An instant, a date and a time side by side, in UTC.', icon: CalendarClock, ready: true },
      { title: 'DateTimeRangePicker', to: '/dates/date-time-range-picker', subpath: '@proedis/dates/date-time-range-picker', peers: BASE_UI_DAYJS, description: 'A period between two instants, across days.', icon: CalendarClock, ready: true },
      { title: 'YearCalendar', to: '/dates/year-calendar', subpath: '@proedis/dates/year-calendar', peers: BASE_UI_DAYJS, description: 'A whole year, month by month, whose days are chosen or pressed.', icon: CalendarCheck, ready: true },
      { title: 'ResourceCalendar', to: '/dates/resource-calendar', subpath: '@proedis/dates/resource-calendar', peers: BASE_UI_DAYJS, description: 'The periods of many resources across many days, a row each.', icon: ChartGantt, ready: true }
    ]
  },
  {
    title      : 'Times',
    description: 'A time of day, a slot of a day, a duration.',
    items      : [
      { title: 'TimeInput', to: '/dates/time-input', subpath: '@proedis/dates/time-input', peers: BASE_UI, description: 'A time of day, typed in two segments or picked from a list.', icon: Clock, ready: true },
      { title: 'TimeRangePicker', to: '/dates/time-range-picker', subpath: '@proedis/dates/time-range-picker', peers: BASE_UI, description: 'A period of a day in one field, as the time slot of a service.', icon: Clock, ready: true },
      { title: 'DurationInput', to: '/dates/duration-input', subpath: '@proedis/dates/duration-input', peers: BASE_UI, description: 'A duration typed in hours, minutes and seconds, as seconds or a TimeSpan.', icon: Timer, ready: true }
    ]
  }
];

/** The navigation of the section of `@proedis/data-views`, under `/data-views` */
export const DATA_VIEWS_NAV: readonly NavGroup[] = [
  {
    title      : 'Proedis Data views',
    description: 'The views of data, on Proedis UI: what they share, how to install them.',
    items      : [
      { title: 'Overview', to: '/data-views', description: 'What the package is, the peers it needs, the stylesheet it adds.', icon: BookOpen, ready: true }
    ]
  },
  {
    title      : 'Tables and lists',
    description: 'Rows sorted, paged and shown by column, or as items.',
    items      : [
      { title: 'DataTable', to: '/data-views/data-table', subpath: '@proedis/data-views/data-table', peers: BASE_UI_TANSTACK, description: 'A table run by its engine: order, pages, columns on screen.', icon: Table2, ready: true },
      { title: 'QueryTable', to: '/data-views/query', subpath: '@proedis/data-views/query', peers: BASE_UI_TANSTACK, description: 'A table whose rows a server sends a page at a time, from a query.', icon: DatabaseZap, ready: true },
      { title: 'DataList', to: '/data-views/data-list', subpath: '@proedis/data-views/data-list', peers: BASE_UI_TANSTACK, description: 'A list of records on the engine of the table, drawn as items.', icon: List, ready: true },
      { title: 'ModalSelector', to: '/data-views/modal-selector', subpath: '@proedis/data-views/modal-selector', peers: BASE_UI_TANSTACK, description: 'The choice of one row or many from a table in a dialog.', icon: ListPlus, ready: true }
    ]
  },
  {
    title      : 'Filters',
    description: 'Narrowing a list.',
    items      : [
      { title: 'FiltersBar', to: '/data-views/filters-bar', subpath: '@proedis/data-views/filters-bar', peers: BASE_UI_DAYJS, description: 'The filters of a list, with More for those that do not fit.', icon: ListFilter, ready: true }
    ]
  }
];

/** Every navigation of the platform, a section each */
/** The guides of the platform: what the suite holds, and how to move from one release to the next */
export const GUIDES_NAV: readonly NavGroup[] = [
  {
    title      : 'Guides',
    description: 'What the suite publishes, and how an application moves from one release to the next.',
    items      : [
      { title: 'Packages', to: '/guides', description: 'Every package of the suite, what it is for, where it is documented.', icon: Boxes, ready: true },
      { title: 'Upgrading to ui 3.0', to: '/guides/upgrade-ui-3', description: 'The release of December 2026, across the packages it moves.', icon: ArrowUpCircle, ready: true }
    ]
  }
];

export const NAVS: readonly (readonly NavGroup[])[] = [ NAV, DATES_NAV, DATA_VIEWS_NAV, GUIDES_NAV ];

/** Every page of every section, in reading order */
export const PAGES: readonly NavItem[] = NAVS.flatMap((nav) => nav.flatMap((group) => group.items));

/** The page a path belongs to, and its neighbours among the written ones */
export function findPage(pathname: string): { page?: NavItem; previous?: NavItem; next?: NavItem } {
  const path = pathname.replace(/\/$/, '') || '/';

  /** The pager stays inside the section of the page: its first segment */
  const section = `/${path.split('/')[1] ?? ''}`;
  const ready = PAGES.filter((item) => item.ready && (item.to === section || item.to.startsWith(`${section}/`)));
  const index = ready.findIndex((item) => item.to === path);

  return {
    page    : PAGES.find((item) => item.to === path),
    previous: index > 0 ? ready[index - 1] : undefined,
    next    : index >= 0 && index < ready.length - 1 ? ready[index + 1] : undefined
  };
}

/** The group a page belongs to */
export function findGroup(item: NavItem): NavGroup | undefined {
  return NAVS.flatMap((nav) => nav).find((group) => group.items.includes(item));
}

/** The page at a route: a page component names its own route, and a typo fails as soon as it loads */
export function pageAt(to: string): NavItem {
  const page = PAGES.find((item) => item.to === to);

  if (!page) {
    throw new Error(`No page at ${to} in the navigation`);
  }

  return page;
}
