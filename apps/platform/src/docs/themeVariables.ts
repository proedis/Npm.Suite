import type { ThemeVariableGroup } from './themeDoc';


/* --------
 * Constants Definition
 * -------- */

/** The seven tones, each a family of four variables */
const TONES = [ 'primary', 'secondary', 'muted', 'destructive', 'success', 'warning', 'info' ] as const;

/** What each group of variables is, as the title of its table */
export const GROUP_TITLES: Readonly<Record<ThemeVariableGroup, string>> = {
  Default   : 'Defaults',
  Spacing   : 'Spacing scale',
  Size      : 'Sizes',
  Typography: 'Typography',
  Shape     : 'Shape',
  Finish    : 'Finish',
  Colour    : 'Colours',
  Layer     : 'Layers'
};

/** One sentence per group, under its title */
export const GROUP_LEADS: Readonly<Record<ThemeVariableGroup, string>> = {
  Default   : 'The value a prop takes when it is not declared. Undeclared, each variable falls back to its step of the scale; declared, it changes that default for every instance that does not set the prop.',
  Spacing   : 'The steps the spacing props take by name. A step moves every gap, padding and inset named after it, in every component.',
  Size      : 'The heights and the widths that are a decision of the product. A control height moves every control of that size at once, under a finger too.',
  Typography: 'The families and the weights the component writes with. A family set here changes every component that uses it; a weight changes what that name means, everywhere.',
  Shape     : 'The corner language: every rounded step is Tailwind’s own value times this number.',
  Finish    : 'The depth of a solid fill, every part off by default: each one a number a product turns up from :root, each one derived from the colour of the tone.',
  Colour    : 'The semantic colours the component paints with. Each one is shared with every other component that reads it.',
  Layer     : 'The stacking order of what floats.'
};

/** Every variable that is not part of a tone family, with what it moves */
const SINGLE: Readonly<Record<string, string>> = {
  '--stack-gap'       : 'The gap of a Stack that declares none.',
  '--cluster-gap'     : 'The gap of a Cluster that declares none.',
  '--grid-gap'        : 'The gap of a Grid that declares none.',
  '--split-gap'       : 'The gap between the two panes of a Split that declares none.',
  '--item-gap'        : 'The gap between the leading visual, the text and the tail of an Item that declares none, the header of a Surface included.',
  '--heading-gap'     : 'The gap between the title and the line under it in a Heading that declares none.',
  '--space-xs'        : 'Every spacing named xs.',
  '--space-sm'        : 'Every spacing named sm.',
  '--space-md'        : 'Every spacing named md, and the default of Stack, Grid and Split.',
  '--space-lg'        : 'Every spacing named lg, and the default room of a separator.',
  '--space-xl'        : 'Every spacing named xl.',
  '--space-2xl'       : 'Every spacing named 2xl.',
  '--spacing-control-sm': 'The height of every control of size sm. 2.25rem under a coarse pointer.',
  '--spacing-control-md': 'The height of every control of size md. 2.5rem under a coarse pointer.',
  '--spacing-control-lg': 'The height of every control of size lg. 2.75rem under a coarse pointer.',
  '--container-8xl'   : 'The widest page, Container size xl: one step past Tailwind’s container scale.',
  '--text-2xs'        : 'The step below text-xs: a description under a label, the smallest eyebrow, a small badge.',
  '--font-heading'    : 'The family of every title. Undeclared, it is --font-sans.',
  '--font-sans'       : 'The family of all the text, Tailwind’s own: the body, a control, a label.',
  '--font-mono'       : 'The family of fixed width text, Tailwind’s own.',
  '--font-weight-normal': 'What font-normal means: 400.',
  '--font-weight-medium': 'What font-medium means: 500. A label, a button, a tab.',
  '--font-weight-semibold': 'What font-semibold means: 600. A title, a value that leads.',
  '--font-weight-bold': 'What font-bold means: 700. The largest title.',
  '--control-radius'  : 'The corner of every control that declares no radius: a field, a select, a date picker, a toggle, a segmented control, a button.',
  '--button-radius'   : 'The corner of every button that declares no radius. Undeclared, it is --control-radius.',
  '--button-gradient' : 'From 0 to 1: a light top and a darker bottom over the solid fill.',
  '--button-border-shade': 'The border of the solid fill: the tone mixed with this much black, 0% for a border the colour of the fill.',
  '--button-highlight': 'From 0 to 1: a light line inside the top edge.',
  '--button-press-scale': 'How much a button gives under the pointer: 0.98 of its size, 1 for none.',
  '--button-ghost-opacity': 'The opacity of a ghost button until the pointer, the focus or a press reaches it: 0.8, 1 for none.',
  '--button-press-translate': 'How far a button moves under the pointer: none by default, 0 1px to sink it a pixel.',
  '--button-glow'     : 'From 0 to 1: a soft shadow under the button, in the colour of its tone.',
  '--loading-bar-radius': 'The corner of a LoadingBar that declares no radius, and of its segment. Undeclared, square.',
  '--surface-radius'  : 'The corner of a Surface that declares no radius. Undeclared, --radius-lg.',
  '--surface-padding' : 'The room of every part of a Surface: the header, a section, the footer. Undeclared, the lg step.',
  '--surface-shadow'  : 'The shadow of a Surface that declares no elevation. Undeclared, none.',
  '--avatar-ring'     : 'The 2px ring that parts two avatars of a group, in the colour of what is under them. Undeclared, --card.',
  '--surface-border-color': 'The line around a Surface that declares no border. Undeclared, --border; transparent for none.',
  '--dialog-width-sm'   : 'The width of a Dialog of size sm. Undeclared, --overlay-width-sm, which the Drawer reads too, else 400px.',
  '--dialog-width-md'   : 'The width of a Dialog of size md, the default. Undeclared, --overlay-width-md, else 560px.',
  '--dialog-width-lg'   : 'The width of a Dialog of size lg. Undeclared, --overlay-width-lg, else 800px.',
  '--dialog-width-xl'   : 'The width of a Dialog of size xl. Undeclared, --overlay-width-xl, else 1200px.',
  '--dialog-width-full' : 'The width of a full Dialog. Undeclared, --overlay-width-full, else 95vw.',
  '--dialog-height-full': 'The height of a full Dialog, whose body scrolls instead of the panel following its content. Undeclared, 90vh.',
  '--drawer-width-sm'   : 'The width of a Drawer of size sm. Undeclared, --overlay-width-sm, which the Dialog reads too, else 400px.',
  '--drawer-width-md'   : 'The width of a Drawer of size md, the default. Undeclared, --overlay-width-md, else 560px.',
  '--drawer-width-lg'   : 'The width of a Drawer of size lg. Undeclared, --overlay-width-lg, else 800px.',
  '--drawer-width-xl'   : 'The width of a Drawer of size xl. Undeclared, --overlay-width-xl, else 1200px.',
  '--drawer-width-full' : 'The width of a full Drawer, less the strip of the page it keeps. Undeclared, --overlay-width-full, else the window.',
  '--alert-dialog-width': 'The width of an AlertDialog, which has one size. Undeclared, --dialog-width-sm, then --overlay-width-sm, else 400px.',
  '--overlay-radius'    : 'The corner of every Dialog, Drawer and AlertDialog that declares no radius. Undeclared, --radius-lg.',
  '--dialog-radius'     : 'The corner of a Dialog that declares no radius, when it differs from the other overlays. Undeclared, --overlay-radius.',
  '--drawer-radius'     : 'The corner of a floating Drawer that declares no radius, when it differs from the other overlays. Undeclared, --overlay-radius.',
  '--alert-dialog-radius': 'The corner of an AlertDialog that declares no radius, the discard prompt of a dirty Dialog or Drawer included. Undeclared, --overlay-radius.',
  '--overlay-corner'    : 'The corner the panel of an overlay sets on itself from its radius, read by the panel and its waiting veil: not declared by a product, which declares --overlay-radius or the corner of one overlay.',
  '--icon-box-radius' : 'The corner of an IconBox that declares no radius, as a md box shows it: scaled with every size. Undeclared, --radius-2xl.',
  '--icon-box-initials-size'  : 'The initials of an IconBox, as a share of its side: they grow and shrink with the box. Undeclared, 0.4 (16px in a md box).',
  '--icon-box-initials-weight': 'The weight of the initials of an IconBox. Undeclared, --font-weight-semibold.',
  '--list-panel-radius': 'The corner of every floating list: a menu, the list of a Select, a Combobox, a filter. Its items take it less 4px. Undeclared, the items take the corner of a control (--control-radius, capped at --radius-2xl) and the panel that corner plus 4px.',
  '--segmented-control-radius': 'The corner of a SegmentedControl that declares no radius; its items take it less the padding. Undeclared, --control-radius.',
  '--tabs-radius'     : 'The corner of the rail of Tabs that declares no radius; its tabs take it less the padding. Undeclared, --radius-lg.',
  '--accordion-radius': 'The corner of a contained, filled or separated Accordion that declares no radius. Undeclared, --radius-lg.',
  '--accordion-gap'   : 'The room between the items of a separated Accordion. Undeclared, the sm step of the scale.',
  '--accordion-filled-background': 'The surface of the open item of a filled Accordion. Undeclared, --muted.',
  '--accordion-item-background': 'The surface of a closed item of a separated Accordion. Undeclared, --muted.',
  '--accordion-item-open-background': 'The surface of the open item of a separated Accordion. Undeclared, --card.',
  '--accordion-open-border': 'The border of the open item of a separated Accordion. Undeclared, --border.',
  '--table-cell-x'    : 'The room at the sides of a cell of a table, every density. Undeclared, the default of the density: 3, 4 or 5 steps of the spacing.',
  '--table-cell-y'    : 'The room above and below the value of a cell, every density. Undeclared, the default of the density.',
  '--table-edge-x'    : 'The room before the first cell of a row and after the last. Undeclared, --table-cell-x; the padding of a card for a table edge to edge in it.',
  '--table-row-height': 'The least a row of a table is tall: a value that wraps makes it taller. Undeclared, the default of the density: 2, 2.5 or 3rem.',
  '--table-divider-width': 'The width of the lines between the rows and the columns a table draws. Undeclared, 1px.',
  '--table-radius'    : 'The corner of a table with frame="all". Undeclared, --radius-lg, the corner of a card.',
  '--table-head-size' : 'The size of the names in the headers of a table. Undeclared, the xs text.',
  '--table-head-line-height': 'The line of the names in the headers of a table. Undeclared, the line of the xs text.',
  '--table-head-weight': 'The weight of the names in the headers of a table. Undeclared, medium.',
  '--table-head-case' : 'The case of the names in the headers of a table, a text-transform. Undeclared, uppercase; none for the names as written.',
  '--table-head-tracking': 'The spacing of the letters of the names in the headers of a table. Undeclared, 0.025em, the wide tracking of Tailwind.',
  '--table-background': 'The surface of a table. Undeclared, --card.',
  '--table-foreground': 'The ink of the values of a table. Undeclared, --card-foreground.',
  '--table-head-background': 'The tint of the headers of a table, painted over its surface. Undeclared, --muted at 50%.',
  '--table-head-foreground': 'The ink of the names in the headers of a table. Undeclared, --muted-foreground.',
  '--table-border-color': 'Every line of a table: the frame, the dividers, the one under the headers. Undeclared, --border.',
  '--table-row-selected-background': 'The fill of a chosen row of a table, over any tone. Undeclared, --primary-soft, the soft primary every component reads.',
  '--table-row-highlighted-background': 'The fill of a highlighted row of a table. Undeclared, half of --primary-soft.',
  '--table-row-mark-color': 'The mark at the start of a highlighted row of a table. Undeclared, --primary.',
  '--table-row-mark-width': 'How wide the mark at the start of a highlighted row is. Undeclared, 2px.',
  '--table-row-stripe-background': 'The fill of every other row of a striped table. Undeclared, --muted at 60%.',
  '--table-row-hover-background': 'The fill of a row with a trigger under the pointer, over any fill but the selection. Undeclared, --accent.',
  '--table-detail-background': 'The surface of a row of detail. Undeclared, --table-background.',
  '--table-row-indent': 'How far the first value of a row moves in per level of depth. Undeclared, 1.25rem.',
  '--table-foot-background': 'The fill of the rows of the footer of a table. Undeclared, the tint of the headers: --table-head-background, or --muted at 50%.',
  '--table-cell-title-weight': 'The weight of the title of a cell drawn from its props. Undeclared, medium.',
  '--table-row-rule-strength': 'How much of the ink of its fill the lines of a toned, chosen or highlighted row take, over the surface of the table. Undeclared, 25%.',
  '--table-foot-weight': 'The weight of the totals in the footer of a table. Undeclared, the weight of the headers.',
  '--table-head-active-foreground': 'The name of the column the rows of a table follow, and of a sortable one under the pointer. Undeclared, --foreground.',
  '--table-sort-color': 'The arrows of a sortable column the rows do not follow. Undeclared, --muted-foreground at 60%.',
  '--table-pin-shade-color': 'The line on the inner edge of a pinned column of a table and the shade it throws over the columns scrolling under it. Undeclared, --foreground at 15%.',
  '--table-pin-shade-size': 'How far that shade reaches over the columns scrolling under it. Undeclared, 8px.',
  '--table-pin-limit': 'The share of the visible width, between 0 and 1, the pinned columns of a table may take: past it they scroll with the others. Undeclared, 0.6667.',
  '--data-color-soft-mix': 'How much of a colour from the data (the color prop) tints its soft fill, the rest transparent: 10%, as the soft fill of a tone.',
  '--data-color-ink-mix': 'How much of a colour from the data its soft and subtle ink keeps, the rest the foreground: 50%, which reads at 4.4:1 at least on a light page. Higher is closer to the colour and less legible.',
  '--data-color-ink-light': 'The ink on a solid fill of a dark colour from the data: white.',
  '--data-color-ink-dark': 'The ink on a solid fill of a light colour from the data: zinc 950.',
  '--data-color-ink-light-min-contrast': 'The least contrast of the light ink with a solid colour from the data, below which the dark ink takes over: 4.5826, the square root of 21, where white and black contrast alike, so the ink that contrasts more (WCAG). Lower keeps white on more colours (1.8 on every 500 shade of Tailwind); to prefer the dark ink down to a contrast C, declare 21 / C.',
  '--radius-scale'    : 'A unitless multiplier over every radius step, xs to 4xl: 1 is Tailwind’s scale as documented.',
  '--background'      : 'The canvas. The application paints it; the package reads it only on the hover of the FileUpload drop zone.',
  '--foreground'      : 'The ink of a value.',
  '--border'          : 'Every line: a divider, the rules of a divided Stack, the frame of a card.',
  '--card'            : 'A raised surface: a card, a panel, a control.',
  '--card-foreground' : 'The ink on a card.',
  '--popover'         : 'What floats: a menu, a list, a dialog.',
  '--popover-foreground': 'The ink on what floats.',
  '--accent'          : 'A highlighted item: the option under the keyboard, the hovered entry of a list.',
  '--accent-foreground': 'The ink on a highlighted item.',
  '--input'           : 'The border of a form control. Follows --border unless a control should read stronger than a line.',
  '--input-hover'     : 'The border of a form control under the pointer.',
  '--placeholder'     : 'The example text of an empty field.',
  '--ring'            : 'The focus ring.',
  '--switch-off'      : 'The track of a switch that is off.',
  '--state-hover'     : 'The veil over a solid fill under the pointer.',
  '--state-pressed'   : 'The veil over a solid fill pressed.',
  '--tooltip'         : 'The surface of a tooltip.',
  '--tooltip-foreground': 'The ink of a tooltip.',
  '--tooltip-muted-foreground': 'The quieter second line of a tooltip.',
  '--busy-veil'       : 'What covers a panel that waits. Optional: three quarters of the card.',
  '--overlay'         : 'The veil under a dialog or a drawer. Optional: black at 40%.',
  '--overlay-nested'  : 'The lighter veil under a dialog opened from another. Optional: black at 20%.',
  '--scroll-shade'    : 'The inner shadow at the edge of a body that scrolls. Optional: black at 8%.',
  '--selection-bar-background': 'The surface of the bar of the rows chosen. Undeclared, the inverted one of a tooltip; var(--primary) for the colour of a brand.',
  '--selection-bar-foreground': 'The ink of the bar of the rows chosen and of its controls. Undeclared, the ink of a tooltip.',
  '--z-selection-bar': 'The bar of the rows chosen, floating over the page. Under the dialogs.',
  '--tile-grid-row-height': 'The height of every row of a TileGrid: a tile two rows tall is twice a small one. Undeclared, 10rem.',
  '--tile-grid-drop-color': 'The dotted line around the places a dragged tile of a TileGrid can take. Undeclared, --muted-foreground at 40%; a colour declared here is drawn at the strength it has.',
  '--z-dialog'        : 'A dialog, a drawer and their veil.',
  '--z-popover'       : 'What opens from a control: a menu, a list, a popover. Above a dialog.',
  '--z-toast'         : 'The notifications, usable over an open dialog.',
  '--z-tooltip'       : 'A tooltip, above everything.'
};


/* --------
 * Helpers
 * -------- */

/** What a variable of the theme moves, in one sentence */
export function describeVariable(variable: string): string {
  const single = SINGLE[variable];

  if (single) {
    return single;
  }

  const tone = TONES.find((name) => variable === `--${name}` || variable.startsWith(`--${name}-`));

  if (!tone) {
    return '';
  }

  switch (variable.slice(tone.length + 3)) {
    case '':
      return `The ${tone} tone: a solid fill, the ink of a subtle fill, a focus ring of that tone.`;
    case 'foreground':
      return `The ink on a solid ${tone} fill.`;
    case 'soft':
      return `The tinted surface of a soft ${tone} fill. Optional: undeclared, it is derived from the tone.`;
    case 'soft-foreground':
      return `The ink on a soft ${tone} fill. Optional: undeclared, it is derived from the tone.`;
    default:
      return '';
  }
}
