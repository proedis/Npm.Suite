/*
 * The type level test of the polymorphic props, and the only kind of test that can check them: none
 * of this changes anything at runtime, so a render case would pass either way.
 *
 * There is no test runner in this repository. This file IS the assertion — it is typechecked, not
 * executed, and it lives outside `src` so that neither rollup nor the declaration build ever see it:
 *
 *   npx tsc -p tsconfig.types-check.json
 *
 * Every `@ts-expect-error` is an assertion in the negative direction: if the line below it ever
 * starts compiling, `tsc` fails on the unused directive. That is what makes a widened type surface
 * loud instead of silent.
 */

import * as React from 'react';

import { DateTimeRangePicker } from '@proedis/dates/date-time-range-picker';
import { DatePicker } from '@proedis/dates/date-picker';
import { FiltersBar } from '@proedis/data-views/filters-bar';
import { RangeDatePicker } from '@proedis/dates/range-date-picker';
import type { FiltersBarLabels } from '@proedis/data-views/filters-bar';
import { Badge, BadgeDot, Box, Container, Heading, IconBox, Item, Label, Spinner, Stack, Surface, VisuallyHidden } from './src';
import { Avatar } from './src/display/person';
import { ImageBox } from './src/display/image-box';
import { Markdown } from './src/display/markdown';
import { AlertDialog } from './src/overlays/alert-dialog';
import { Button, IconButton } from './src/actions/button';
import { Dialog } from './src/overlays/dialog';
import { EmptyState } from './src/feedback/empty-state';
import { Meter, ProgressBar } from './src/feedback/progress-bar';
import { Drawer } from './src/overlays/drawer';
import { Checkbox, CheckboxGroup } from './src/forms/checkbox';
import { CheckboxGrid } from './src/forms/checkbox-grid';
import { ColorPicker } from './src/forms/color-picker';
import { Autocomplete } from './src/forms/autocomplete';
import { InputGroup } from './src/forms/input-group';
import { SortableList } from './src/data/sortable-list';
import { TileGrid } from './src/data/tile-grid';
import { OtpInput } from './src/forms/otp-input';
import { TagsInput } from './src/forms/tags-input';
import { Combobox } from './src/forms/combobox';
import { ColumnsMenu } from './src/data/columns-menu';
import { Detail } from './src/data/detail';
import { Field } from './src/forms/field';
import { FieldShell } from './src/forms/field-shell';
import { PasswordInput, passwordRules } from './src/forms/password-input';
import { Radio, RadioGroup } from './src/forms/radio';
import { RangeSlider } from './src/forms/range-slider';
import { SegmentedControl } from './src/actions/segmented-control';
import { Switch } from './src/forms/switch';
import { Pagination } from './src/data/pagination';
import { MultiSelect } from './src/forms/multi-select';
import { Select } from './src/forms/select';
import { SelectionBar } from './src/data/selection-bar';
import { Table, TableCell, TableColumn, TableRow } from './src/data/table';
import { Tabs } from './src/actions/tabs';
import { Timeline } from './src/data/timeline';
import { Thread } from './src/data/thread';
import { Toggle, ToggleGroup } from './src/actions/toggle';

import type { StackProps } from './src';
import type { CheckboxGridLabels } from './src/forms/checkbox-grid';
import type { MultiSelectLabels } from './src/forms/multi-select';
import type { SelectLabels, SelectOption } from './src/forms/select';
import type { TileGridSizes } from './src/data/tile-grid';

/*
 * The parts of a compound are reachable through the dot and nowhere else, so this import has to fail.
 * Asserting it on an undeclared identifier would prove nothing — a typo errors the same way — while
 * an import names the package's actual export surface.
 */
// @ts-expect-error a compound's parts are not flat exports
import { HeadingTitle as flatPart } from './src';


/* --------
 * The element decides the attributes
 * -------- */
const anchorStack = <Stack as={'a'} href={'/reports'} download gap={4}>ok</Stack>;

const sectionStack = <Stack as={'section'} aria-label={'summary'} direction={'horizontal'}>ok</Stack>;

const plainStack = <Stack gap={4} align={{ base: 'stretch', lg: 'center' }}>ok</Stack>;

/** @ts-expect-error 'href' is an anchor attribute, and this renders a span */
const wrongAttribute = <Stack as={'span'} href={'/reports'}>no</Stack>;

/** @ts-expect-error 'download' likewise */
const wrongAttributeToo = <Stack as={'div'} download>no</Stack>;


/* --------
 * The component keeps its own props typed
 * -------- */
const scaleRespected = <Stack gap={16} columns={12}>ok</Stack>;

/** @ts-expect-error 13 is outside SpacingValue, which is the whole reason it is a union */
const outsideTheScale = <Stack gap={13}>no</Stack>;

/** @ts-expect-error 13 is outside ColumnsValue */
const outsideTheColumns = <Stack columns={13}>no</Stack>;

/** @ts-expect-error a responsive value still has to be on the scale */
const outsideTheScaleResponsive = <Stack gap={{ base: 2, lg: 11 }}>no</Stack>;

/* The named steps of the spacing scale, beside the numbers, on every spacing prop */
const namedSteps = (
  <Stack gap={'md'} direction={{ base: 'vertical', lg: 'horizontal' }}>
    <Stack gap={{ base: 'sm', lg: 2 }}>ok</Stack>
    <Heading gap={'xs'}>ok</Heading>
    <Item gap={{ base: 'sm', md: 'lg' }}>ok</Item>
    <Surface.SectionGroup gap={'2xl'}>ok</Surface.SectionGroup>
  </Stack>
);

/** @ts-expect-error 'huge' is not a step of the scale */
const unknownStep = <Stack gap={'huge'}>no</Stack>;

/** @ts-expect-error a responsive value by name still has to be a step */
const unknownStepResponsive = <Stack gap={{ base: 'md', lg: '3xl' }}>no</Stack>;

/** @ts-expect-error 'base' is not a MediaBreakpoint: it has no media query */
const baseIsNotABreakpoint = <Stack hideBelow={'base'}>no</Stack>;

/** @ts-expect-error and neither is a breakpoint that does not exist */
const unknownBreakpoint = <Box hideFrom={'3xl'}>no</Box>;


/* --------
 * The defaults, which are what keep the change backward compatible
 * -------- */

/** No type argument, exactly as a consumer or a wrapper would write it */
const asAWrapper: (props: StackProps) => React.ReactNode = (props) => <Stack {...props} />;

/** The element defaults per component, not globally: a Label is a `span` that names a control through `htmlFor` */
const labelDefault = <Label htmlFor={'email'}>Email</Label>;

const quietLabel = <Label as={'dt'} emphasis={'quiet'} optional={'optional'}>Total</Label>;

const labelWithItsLine = <Label htmlFor={'email'} textId={'email-label'} description={'We never share it'} leading={'@'}>Email</Label>;

/** @ts-expect-error the registers are four, and none of them is a size */
const wrongEmphasis = <Label emphasis={'lg'}>Email</Label>;

/** @ts-expect-error a root rendered as a span takes no `href`: `htmlFor` belongs to the name, `as` to the root */
const spanWithHref = <Label as={'span'} href={'/'}>no</Label>;

const skipLink = <VisuallyHidden as={'a'} focusable href={'#main'}>Skip to content</VisuallyHidden>;

/** @ts-expect-error VisuallyHidden deliberately has no shared visibility props */
const contradictoryProps = <VisuallyHidden hideBelow={'md'}>no</VisuallyHidden>;


/* --------
 * The badge shares the tone vocabulary, and the composition it exists for
 * -------- */
const badges = (
  <React.Fragment>
    <Badge>Bozza</Badge>
    <Badge tone={'warning'} dot size={'sm'}>In ritardo</Badge>
    <Badge tone={'destructive'} fill={'solid'} as={'a'} href={'/x'}>3</Badge>
  </React.Fragment>
);

const titleWithBadge = (
  <Heading>
    <Stack direction={'horizontal'} align={'center'} gap={2}>
      <Heading.Title lines={1}>FT-234-KL</Heading.Title>
      <Badge tone={'warning'}>In ritardo</Badge>
    </Stack>
  </Heading>
);

/** @ts-expect-error the badge speaks the same closed tone vocabulary as everything else */
const badgeWrongTone = <Badge tone={'danger'}>no</Badge>;

/** @ts-expect-error and the same fill axis as IconBox: there is no 'outline' */
const badgeWrongFill = <Badge fill={'outline'}>no</Badge>;

/** @ts-expect-error a size is a step, so it has no 'default' either */
const badgeNoDefault = <Badge size={'default'}>no</Badge>;


/* --------
 * The tone vocabulary is closed, and the variant axes are independent
 * -------- */
const softMuted = <IconBox><svg /></IconBox>;

const solidDestructive = <IconBox fill={'solid'} tone={'destructive'} size={'lg'}><svg /></IconBox>;

const emptyState = <IconBox size={'2xl'} tone={'primary'} halo radius={'full'} hideBelow={'md'}><svg /></IconBox>;

/** @ts-expect-error the corner is a radius now: shape is gone */
const iconBoxShape = <IconBox shape={'round'}><svg /></IconBox>;

/** @ts-expect-error a radius is a step of the scale, not a length */
const iconBoxRadiusLength = <IconBox radius={12}><svg /></IconBox>;

/** @ts-expect-error 'danger' is what one frontend calls it; the token, and therefore the tone, is 'destructive' */
const wrongToneName = <IconBox tone={'danger'}><svg /></IconBox>;

/** @ts-expect-error the fill axis is closed too */
const wrongFill = <IconBox fill={'glass'}><svg /></IconBox>;

/** A colour from the data: a hex, or the `null` an API sends for a type with no colour */
const iconBoxColor = <IconBox color={'#3B82F6'} fill={'solid'}><svg /></IconBox>;
const iconBoxNoColor = <IconBox color={null}><svg /></IconBox>;
const badgeColor = <Badge color={'#22C55E'}>Aperto</Badge>;
const dotColor = <BadgeDot color={'#EF4444'} label={'Chiuso'} />;

/** @ts-expect-error a colour is a string, not a number of a palette */
const iconBoxColorNumber = <IconBox color={500}><svg /></IconBox>;

/** Initials in place of the icon, for a type with none: a string, or the `null` of a type that has an icon */
const iconBoxInitials = <IconBox initials={'DE'} color={'#3B82F6'} />;
const iconBoxNoInitials = <IconBox initials={null}><svg /></IconBox>;

/** @ts-expect-error initials are text, not a node: an icon goes in the children */
const iconBoxInitialsNode = <IconBox initials={<svg />} />;

/** An image in the frame of an IconBox, with the props of the IconBox drawn when there is none */
const imageBox = <ImageBox src={'/logo.png'} size={'xl'} color={'#3B82F6'}><svg /></ImageBox>;
const imageBoxNoSource = <ImageBox src={null} initials={'CO'} />;

/** @ts-expect-error the halo of an empty state has no place around a record's image */
const imageBoxHalo = <ImageBox src={'/logo.png'} halo><svg /></ImageBox>;

/** A text in Markdown, read as it comes from the data: a string, or nothing yet */
const markdown = <Markdown size={'sm'} mentions>{'**Round 14** ended, @Mario\u2060Rossi'}</Markdown>;
const markdownEmpty = <Markdown>{null}</Markdown>;

/** @ts-expect-error Markdown parses a text: an element is not one */
const markdownElement = <Markdown><strong>Round 14</strong></Markdown>;

const spinner = <Spinner size={'lg'} label={'Caricamento'} />;

/** @ts-expect-error the label is what a screen reader reads, so it is a string and not a node */
const wrongSpinnerLabel = <Spinner label={<span>no</span>} />;


/* --------
 * A compound reached through the dot keeps every check
 * -------- */
const pair = (
  <Heading gap={2} size={'xl'}>
    <Heading.Eyebrow>Eyebrow</Heading.Eyebrow>
    <Heading.Title lines={2}>Title</Heading.Title>
    <Heading.Description>Description</Heading.Description>
  </Heading>
);

/** @ts-expect-error the size is the root's: the three texts move together, a part has none of its own */
const partSize = <Heading.Title size={'xl'}>no</Heading.Title>;

/** @ts-expect-error four steps, sm to xl */
const headingWrongSize = <Heading size={'2xl'}>no</Heading>;

const headingAs = <Heading as={'hgroup'}><Heading.Title as={'h2'}>T</Heading.Title></Heading>;

/** @ts-expect-error the clamp is a closed set, not a number */
const wrongLines = <Heading.Title lines={4}>no</Heading.Title>;

/** @ts-expect-error the gap of a heading is a spacing step, and 13 is not one */
const wrongGapValue = <Heading gap={13}>no</Heading>;


/* --------
 * `default` is a value on the four props that earn it, and on no others
 * -------- */
const chromeDefaults = (
  <React.Fragment>
    <Surface elevation={'default'} radius={'default'} />
    <Container size={'default'} />
    <Label emphasis={'default'}>Email</Label>
  </React.Fragment>
);

/** @ts-expect-error a measurement has no 'default': the scale is the lever, and data-size says what it is */
const iconBoxNoDefault = <IconBox size={'default'}><svg /></IconBox>;

/** @ts-expect-error neither does a typographic step */
const titleNoDefault = <Heading.Title size={'default'}>no</Heading.Title>;

/** @ts-expect-error nor a caller-intent prop: 'vertical' is what you meant, not a house opinion */
const itemNoDefault = <Item direction={'default'}>no</Item>;

/** @ts-expect-error nor the spinner's size */
const spinnerNoDefault = <Spinner size={'default'} />;


/* --------
 * A dot, and the avatar that carries one
 * -------- */
const presence = (
  <Avatar
    kind={'person'}
    name={'Rossi Mario'}
    initials={'RM'}
    radius={'lg'}
    stateLabel={'online'}
    indicator={<BadgeDot tone={'success'} size={'md'} pulse ring placement={'bottom-end'} />}
  />
);

/** @ts-expect-error four sizes, xs to lg */
const dotWrongSize = <BadgeDot size={'xl'} />;

/** @ts-expect-error a dot draws nothing inside it */
const dotWithChildren = <BadgeDot>3</BadgeDot>;

/** @ts-expect-error an avatar's corner is a step, not a length */
const avatarRadiusLength = <Avatar kind={'system'} name={'Import'} radius={12} />;

/* --------
 * A bar has a name, a meter a value, and the value inside a bar needs its room
 * -------- */
const progressBars = (
  <Stack>
    <ProgressBar label={'Stops'} value={29} max={38} valuePosition={'end'} showBounds />
    <ProgressBar aria-label={'Import'} value={null} indeterminateLabel={'Waiting'} />
    <ProgressBar label={'Upload'} value={40} size={'lg'} valuePosition={'inside'} />
    <Meter label={'Load'} value={14200} max={18000} format={{ style: 'unit', unit: 'kilogram' }} />
  </Stack>
);

/** @ts-expect-error inside the bar only from lg: a smaller track has no room for a line of text */
const insideTooSmall = <ProgressBar label={'Upload'} value={40} size={'md'} valuePosition={'inside'} />;

/** @ts-expect-error a bar is named: a label, an aria-label or an aria-labelledby */
const unnamedBar = <ProgressBar value={40} />;

/** @ts-expect-error a meter measures something that is there: never indeterminate */
const unknownMeter = <Meter label={'Load'} value={null} />;

/* --------
 * A link is an address, or an address that knows how to go there
 * -------- */
const linkAsString = <Button to={'/rounds/14'}>Open</Button>;

const linkAsDestination = <Button to={{ href: '/rounds/14', go: () => undefined }}>Open</Button>;

/** @ts-expect-error a destination without its href is not one */
const linkWithoutHref = <Button to={{ go: () => undefined }}>Open</Button>;

/** @ts-expect-error an address is a string */
const linkAsNumber = <Button to={14}>Open</Button>;

/* --------
 * The card, and the 'default' that is not a step
 * -------- */
const card = (
  <Surface elevation={'lg'} radius={'2xl'} border={false} loading loadingLabel={'Caricamento'}>
    <Surface.Header>
      <Item.Heading size={'lg'}><Heading.Title>Mezzi</Heading.Title></Item.Heading>
    </Surface.Header>
    <Surface.SectionGroup divided direction={'horizontal'}>
      <Surface.Section flush>{null}</Surface.Section>
    </Surface.SectionGroup>
    <Surface.Footer justify={'between'} muted>{null}</Surface.Footer>
  </Surface>
);

/** `default` is a value of its own, which is what makes "no opinion" targetable */
const noOpinion = <Surface elevation={'default'} radius={'default'} />;

/** @ts-expect-error the modal elevation belongs to whichever package ships a dialog */
const modalSurface = <Surface elevation={'modal'} />;

/** @ts-expect-error the label is read out, so it is a string and not a node */
const wrongLoadingLabel = <Surface loadingLabel={<span>no</span>} />;

/** @ts-expect-error the elevation is a step of the shadow scale: the old names are gone */
const oldElevation = <Surface elevation={'raised'} />;

/** @ts-expect-error a group of sections is a Stack, and its gap a step of the scale */
const wrongGroupGap = <Surface.SectionGroup gap={13}>no</Surface.SectionGroup>;

/** The header is an Item, so it takes an Item's props */
const headerIsAnItem = <Surface.Header direction={'vertical'} align={'start'} interactive />;


/* --------
 * The row, and the semantics it refuses to fake
 * -------- */
const listRow = (
  <Item interactive inset gap={3}>
    <IconBox><svg /></IconBox>
    <Heading><Heading.Title>FT-234-KL</Heading.Title></Heading>
    <Item.Actions>{null}</Item.Actions>
    <Item.Trailing>{null}</Item.Trailing>
  </Item>
);

/** A row that IS a button says so with the element, and then `type` is available */
const buttonRow = <Item as={'button'} type={'button'} interactive>row</Item>;

const emptyStateRow = (
  <Item direction={{ base: 'vertical', lg: 'horizontal' }} align={'center'} className={'text-center'}>
    <IconBox size={'2xl'} halo><svg /></IconBox>
  </Item>
);

/** @ts-expect-error 'type' is a button attribute, and a div is not a button */
const divWithType = <Item type={'button'}>no</Item>;

/** @ts-expect-error the gap is a spacing step */
const itemWrongGap = <Item gap={13}>no</Item>;

/** @ts-expect-error and there is no chrome: a boxed row is a Surface around it */
const itemWrongTone = <Item tone={'boxed'}>no</Item>;


/* --------
 * A component, not only an intrinsic element
 * -------- */
interface CustomProps {
  className?: string;
  title: string;
}

const Custom: React.FunctionComponent<CustomProps> = () => null;

const throughAComponent = <Container as={Custom} title={'required by Custom'} size={'xl'} />;

/** @ts-expect-error 'title' is required by Custom, and this does not pass it */
const missingComponentProp = <Container as={Custom} size={'xl'} />;


/* --------
 * The layout props of the interactive tier take a value per breakpoint
 * -------- */
const responsiveSpan = <Field span={{ base: 6, md: 3, xl: 2 }} breakBefore={{ base: false, md: true }}>ok</Field>;

const singleSpan = <Field span={4} breakBefore>ok</Field>;

/** @ts-expect-error 5 is not a span of a six-column section */
const wrongSpan = <Field span={{ base: 6, md: 5 }}>no</Field>;

/* A value and its field share the span contract, so they keep the same place */
const detailResponsiveSpan = (
  <Detail.Item label={'Code'} span={{ base: 6, md: 3, xl: 2 }} breakBefore={{ base: false, md: true }}>X1</Detail.Item>
);

/* Every part of a detail forwards its ref to the element it renders */
const detailRefs = (
  <Detail ref={React.createRef<HTMLDivElement>()} labels={{} as never}>
    <Detail.Section ref={React.createRef<HTMLDivElement>()}>
      <Detail.Grid ref={React.createRef<HTMLDListElement>()}>
        <Detail.Item ref={React.createRef<HTMLDivElement>()} label={'Code'}>X1</Detail.Item>
      </Detail.Grid>
    </Detail.Section>
  </Detail>
);

// @ts-expect-error a detail spans the same columns as a field: 5 is not one of them
const detailWrongSpan = <Detail.Item label={'Code'} span={{ md: 5 }}>X1</Detail.Item>;

const responsiveGroups = (
  <React.Fragment>
    <CheckboxGroup orientation={{ base: 'vertical', md: 'horizontal' }} />
    <RadioGroup variant={'card'} orientation={{ base: 'vertical', lg: 'horizontal' }} />
  </React.Fragment>
);

/** @ts-expect-error 'row' is not an orientation */
const wrongOrientation = <RadioGroup orientation={{ base: 'row' }} />;

const responsiveBlock = <Button block={{ base: true, md: false }} hideBelow={'sm'}>ok</Button>;

/** @ts-expect-error `base` takes no hide: below the narrowest breakpoint there is nothing to hide */
const wrongHide = <Button hideBelow={'base'}>no</Button>;

const pillButton = <Button radius={'full'}>ok</Button>;

/** @ts-expect-error a radius is a step of the scale by name, not a length */
const radiusInPixels = <Button radius={12}>no</Button>;

const besideOnDesktop = (
  <Field orientation={{ base: 'vertical', md: 'horizontal' }} optional={'optional'} label={'Notes'} />
);

/** @ts-expect-error 'inline' is PinTips' word, here the orientation says it */
const wrongFieldOrientation = <Field orientation={'inline'}>no</Field>;

const ownControl = <FieldShell size={'sm'} leading={'@'} trailing={'h'} invalid hideFrom={'md'}>ok</FieldShell>;

/** @ts-expect-error the three heights of every control, and no fourth */
const wrongShellSize = <FieldShell size={'xl'}>no</FieldShell>;


/* --------
 * The choice family: names the type asks for, the native props of the focused element
 * -------- */

/* One size vocabulary for every control, `lg` included: a row of them at one size lines up */
const controlsAtLarge = (
  <Stack direction={'horizontal'}>
    <Button size={'lg'}>ok</Button>
    <Toggle size={'lg'} aria-label={'Bold'} leading={'B'} />
    <SegmentedControl size={'lg'} aria-label={'View'} defaultValue={'a'}>
      <SegmentedControl.Item value={'a'}>A</SegmentedControl.Item>
    </SegmentedControl>
    <FieldShell size={'lg'}>ok</FieldShell>
  </Stack>
);

/** @ts-expect-error a control has three sizes: there is no `xl` height */
const controlOffTheScale = <Toggle size={'xl'} aria-label={'Bold'} leading={'B'} />;

const namedToggle = <Toggle aria-label={'Auto refresh'} leading={'R'} pressed={false} />;

/** @ts-expect-error an icon-only toggle has no name without `aria-label` */
const namelessToggle = <Toggle leading={'R'} pressed={false} />;

const namedGroup = <ToggleGroup aria-label={'Columns'}><Toggle value={'a'}>A</Toggle></ToggleGroup>;

/** @ts-expect-error a group always has a name */
const namelessGroup = <ToggleGroup><Toggle value={'a'}>A</Toggle></ToggleGroup>;

const chosenView = (
  <SegmentedControl aria-label={'View'} defaultValue={'table'}>
    <SegmentedControl.Item value={'table'}>Table</SegmentedControl.Item>
    <SegmentedControl.Item value={'map'} aria-label={'Map'} leading={'M'} />
  </SegmentedControl>
);

/** @ts-expect-error never empty: `value` or `defaultValue` */
const emptyView = <SegmentedControl aria-label={'View'}><SegmentedControl.Item value={'a'}>A</SegmentedControl.Item></SegmentedControl>;

/** @ts-expect-error an icon-only item has no name without `aria-label` */
const namelessItem = <SegmentedControl.Item value={'map'} leading={'M'} />;

const formLibraryBox = <Checkbox onBlur={() => undefined} aria-label={'Terms'} hideBelow={'md'} />;

const namedRadioGroup = <RadioGroup aria-labelledby={'title'} hideFrom={'lg'}><Radio value={'a'} onFocus={() => undefined}>A</Radio></RadioGroup>;

const switchWithTitle = <Switch title={'Saved at once'} onBlur={() => undefined}>Notify</Switch>;


const namedTabs = <Tabs aria-label={'Sections'} defaultValue={'a'} labels={{ overflow: 'More' }}><Tabs.Panel value={'a'} label={'A'} /></Tabs>;

/** @ts-expect-error a tab list always has a name */
const namelessTabs = <Tabs defaultValue={'a'} labels={{ overflow: 'More' }}><Tabs.Panel value={'a'} label={'A'} /></Tabs>;

/** @ts-expect-error one tab is always open: `value` or `defaultValue` */
const closedTabs = <Tabs aria-label={'Sections'} labels={{ overflow: 'More' }}><Tabs.Panel value={'a'} label={'A'} /></Tabs>;

/** @ts-expect-error a panel declares its tab: it has a label */
const panelWithoutLabel = <Tabs.Panel value={'a'} />;

/** @ts-expect-error the tabs are the panels now: items is gone */
const tabsItems = <Tabs aria-label={'S'} defaultValue={'a'} labels={{ overflow: 'More' }} items={[]} />;


/** @ts-expect-error `loading` asks for `loadingLabel`, through `IconButton` as through `Button` */
const silentIconButton = <IconButton label={'Save'} icon={'S'} loading />;

/** @ts-expect-error the same pair through `PasswordInput` */
const silentPassword = <PasswordInput labels={{ show: 's', hide: 'h' }} loading />;

const drawerLabels = { close: 'Close', discard: { title: 't', description: 'd', action: 'a', cancel: 'c' } };

/** @ts-expect-error with arrows, the arrows need their names */
const namelessArrows = <Drawer open onOpenChange={() => undefined} title={'T'} labels={drawerLabels} onNext={() => undefined} />;

/* `dirty` needs the texts of the prompt it opens as soon as it can be true: without them it did nothing */
declare const formIsDirty: boolean;

const discardTexts = { icon: null, title: 't', description: 'd', action: 'a', cancel: 'c' };

/** @ts-expect-error a form that may be dirty, with no texts for its prompt */
const dirtyWithoutPrompt = <Dialog open onOpenChange={() => undefined} title={'T'} labels={{ close: 'c' }} dirty={formIsDirty} />;

const dirtyWithPrompt = <Dialog open onOpenChange={() => undefined} title={'T'} labels={{ close: 'c' }} dirty={formIsDirty} discard={discardTexts} />;

const neverDirty = <Dialog open onOpenChange={() => undefined} title={'T'} labels={{ close: 'c' }} dirty={false} />;

/** @ts-expect-error the same rule in a drawer */
const drawerDirtyWithoutPrompt = <Drawer open onOpenChange={() => undefined} title={'T'} labels={drawerLabels} dirty={formIsDirty} />;

/* An empty state is a composition: a size, a tone, and its parts */
const composedEmptyState = (
  <EmptyState size={'page'} tone={'primary'}>
    <EmptyState.Icon halo><svg /></EmptyState.Icon>
    <EmptyState.Title as={'h2'}>T</EmptyState.Title>
    <EmptyState.Description>D</EmptyState.Description>
    <EmptyState.Actions>{null}</EmptyState.Actions>
  </EmptyState>
);

/** @ts-expect-error the case is a tone now: kind is gone */
const emptyStateKind = <EmptyState kind={'error'} />;

/** @ts-expect-error the icon's size is the empty state's */
const emptyStateIconSize = <EmptyState.Icon size={'xl'}><svg /></EmptyState.Icon>;

const alertLabels = { busyLoad: 'l', busyAction: 'a', close: 'c', timeout: { title: 't', description: 'd' } };

const namelessConfirm = (
  // @ts-expect-error a grade 3 confirmation needs the label, the hint and the error of its field
  <AlertDialog
    open
    onOpenChange={() => undefined}
    title={'T'}
    description={'D'}
    icon={'!'}
    actionLabel={'Delete'}
    onAction={() => undefined}
    cancelLabel={'Cancel'}
    confirmText={'ORDER-12'}
    labels={alertLabels}
  />
);


/* --------
 * FiltersBar: a root that takes native div props and a ref, nothing in place of its children
 * -------- */
const filtersBarLabels = {} as FiltersBarLabels;
const filtersBarRef = React.createRef<HTMLDivElement>();

const filtersBarRoot = (
  <FiltersBar
    ref={filtersBarRef}
    id={'filters'}
    aria-label={'Filters'}
    filters={[]}
    onClear={() => undefined}
    labels={filtersBarLabels}
    hideBelow={'md'}
  />
);

const filtersBarChildren = (
  // @ts-expect-error the bar renders its own row, it takes no children
  <FiltersBar filters={[]} onClear={() => undefined} labels={filtersBarLabels}>row</FiltersBar>
);


/* --------
 * Combobox: the pending Enter belongs to the single field only
 * -------- */
const comboboxLabels = {} as React.ComponentProps<typeof Combobox>['labels'] & { clear: string; clearSearch: string };

const singlePendingEnter = (
  <Combobox items={[]} labels={comboboxLabels} resultsFor={'abc'} onFlush={() => undefined} />
);

const multiplePendingEnter = (
  // @ts-expect-error the multiple field has no pending Enter: resultsFor would reach the DOM
  <Combobox multiple items={[]} selectedItems={[]} labels={{} as never} resultsFor={'abc'} />
);

/* --------
 * Select: an option carries its record, and the render functions read it typed
 * -------- */
interface VehicleOption extends SelectOption {
  readonly plate: string;
}

const vehicles: readonly VehicleOption[] = [ { value: 'v1', label: 'Truck', plate: 'AB123CD' } ];
const selectLabels = {} as SelectLabels;

const richSelect = (
  <Select
    options={vehicles}
    renderOption={(vehicle, { selected }) => `${vehicle.plate}${selected ? ' ✓' : ''}`}
    renderValue={(vehicle) => vehicle.plate}
    labels={selectLabels}
  />
);

const unknownField = (
  // @ts-expect-error the options carry no colour: the render reads only what the record holds
  <Select options={vehicles} renderOption={(vehicle) => vehicle.colour} labels={selectLabels} />
);

const labellessOption = (
  // @ts-expect-error an option without a label: it is what searches, names the option and fills the field
  <Select options={[ { value: 'v1' } ]} labels={selectLabels} />
);

const multiSelectLabels = {} as MultiSelectLabels;

const richMultiSelect = (
  <MultiSelect
    options={vehicles}
    renderOption={(vehicle, { selected }) => `${vehicle.plate}${selected ? ' ✓' : ''}`}
    labels={multiSelectLabels}
  />
);

const multiUnknownField = (
  // @ts-expect-error the options carry no colour: the render reads only what the record holds
  <MultiSelect options={vehicles} renderOption={(vehicle) => vehicle.colour} labels={multiSelectLabels} />
);

const multiValueRender = (
  // @ts-expect-error the closed field holds chips, which keep the label: no renderValue
  <MultiSelect options={vehicles} renderValue={(vehicle: VehicleOption) => vehicle.plate} labels={multiSelectLabels} />
);

/* --------
 * Combobox: the item carries its record too, in the single and the multiple field
 * -------- */
interface ContractItem {
  readonly value: string;
  readonly label: string;
  readonly holder: string;
}

const contracts: readonly ContractItem[] = [ { value: 'c1', label: 'UT-004812', holder: 'Rossi Mario' } ];

const richCombobox = (
  <Combobox
    items={contracts}
    renderOption={(contract, { selected }) => `${contract.holder}${selected ? ' ✓' : ''}`}
    onValueChange={(_value, contract) => contract?.holder}
    labels={comboboxLabels}
  />
);

const richMultipleCombobox = (
  <Combobox
    multiple
    items={contracts}
    selectedItems={contracts}
    renderOption={(contract) => contract.holder}
    onValueChange={(_values, picked) => picked.map((contract) => contract.holder)}
    labels={{} as never}
  />
);

const comboboxUnknownField = (
  // @ts-expect-error the items carry no address: the render reads only what the record holds
  <Combobox items={contracts} renderOption={(contract) => contract.address} labels={comboboxLabels} />
);

const multipleComboboxUnknownField = (
  <Combobox
    multiple
    items={contracts}
    selectedItems={contracts}
    // @ts-expect-error the same in the multiple field
    renderOption={(contract) => contract.address}
    labels={{} as never}
  />
);

/* --------
 * DatePicker and RangeDatePicker: two components, each with its own labels
 * -------- */

const CALENDAR_TEXT = {
  format       : 'dd/mm/yyyy',
  calendar     : 'Calendar',
  clear        : 'Clear',
  previousMonth: 'Previous month',
  nextMonth    : 'Next month',
  chooseMonth  : 'Month',
  chooseYear   : 'Year',
  previousYears: 'Earlier years',
  nextYears    : 'Later years'
};

const oneDate = <DatePicker value={null} labels={{ ...CALENDAR_TEXT, today: 'Today' }} />;

const period = (
  <RangeDatePicker
    value={{ from: null, to: null }}
    labels={{ ...CALENDAR_TEXT, pickEnd: (from) => from, rangeSummary: (from, to) => `${from} ${to}` }}
  />
);

/* The mode is gone: a period is the other component */
// @ts-expect-error mode is not a prop of DatePicker
const dateWithMode = <DatePicker mode={'range'} labels={{ ...CALENDAR_TEXT, today: 'Today' }} />;

/* A period without the texts of its footer does not compile */
// @ts-expect-error pickEnd and rangeSummary are required
const periodWithoutFooter = <RangeDatePicker labels={{ ...CALENDAR_TEXT }} />;

/* --------
 * PasswordInput rules and RangeSlider thumbs: names a screen reader cannot do without
 * -------- */

const RULES = [ passwordRules.minLength(12, 'At least 12 characters') ];

const checkedPassword = (
  <PasswordInput autoComplete={'new-password'} rules={RULES} labels={{ show: 'Show', hide: 'Hide', met: 'Done', unmet: 'Missing' }} />
);

/* Rules ask for the words read before each line */
// @ts-expect-error met and unmet are required with rules
const silentRules = <PasswordInput autoComplete={'new-password'} rules={RULES} labels={{ show: 'Show', hide: 'Hide' }} />;

const namedThumbs = <RangeSlider labels={{ start: 'From', end: 'To' }} />;

/* Each thumb is a control of its own */
// @ts-expect-error labels is required
const namelessThumbs = <RangeSlider />;


/* --------
 * CheckboxGrid: the box at the head of an item brings its two texts with it
 * -------- */
const gridLabels: CheckboxGridLabels = {
  allItems : 'Whole area',
  groupMeta: () => '',
  groupGrid: () => '',
  modified : 'modified',
  mixed    : () => '',
  bulk     : () => '',
  locked   : 'Not editable'
};

const gridWithoutItemBoxes = <CheckboxGrid groups={[]} columns={[]} labels={gridLabels} />;

const gridWithItemBoxes = (
  <CheckboxGrid groups={[]} columns={[]} itemBoxes labels={{ ...gridLabels, itemBox: () => 'All', itemBoxToggled: () => 'Granted' }} />
);

/** @ts-expect-error `itemBoxes` asks for `labels.itemBox` and `labels.itemBoxToggled` */
const gridItemBoxesWithoutNames = <CheckboxGrid groups={[]} columns={[]} itemBoxes labels={gridLabels} />;


/* --------
 * ColorPicker: a typed colour brings the name it is read with
 * -------- */
const colorLabels = { search: 'Search', noResults: 'None', clear: 'Clear' };

const paletteOnly = <ColorPicker options={[]} labels={colorLabels} />;

const customColor = <ColorPicker options={[]} allowCustom labels={{ ...colorLabels, custom: (hex: string) => hex }} />;

/** @ts-expect-error `allowCustom` asks for `labels.custom` */
const customColorWithoutName = <ColorPicker options={[]} allowCustom labels={colorLabels} />;


/* --------
 * OtpInput: the length is the server's, never a default
 * -------- */
const otpLabels = { character: (position: number, length: number) => `Digit ${position} of ${length}` };

const sixDigits = <OtpInput length={6} labels={otpLabels} />;

/** @ts-expect-error `length` is required */
const otpWithoutLength = <OtpInput labels={otpLabels} />;

/** @ts-expect-error only digits or alphanumeric */
const otpLetters = <OtpInput length={8} characters={'alpha'} labels={otpLabels} />;


/* --------
 * Autocomplete: the suggestions are texts, and every visible text is the caller's
 * -------- */
const autocompleteLabels = { searching: 'Searching', results: (count: number) => `${count} streets`, error: 'Unavailable' };

const streetSuggestions = <Autocomplete suggestions={[ 'Via Roma' ]} filter={'none'} labels={autocompleteLabels} />;

/** @ts-expect-error `labels` is required: "Searching" and the count are announced */
const silentAutocomplete = <Autocomplete suggestions={[ 'Via Roma' ]} />;

/** @ts-expect-error a suggestion is a text, not a record: a record is a Combobox */
const recordSuggestions = <Autocomplete suggestions={[ { value: '1', label: 'Via Roma' } ]} labels={autocompleteLabels} />;

/** @ts-expect-error the field filters by `contains` or not at all */
const fuzzyAutocomplete = <Autocomplete suggestions={[]} filter={'fuzzy'} labels={autocompleteLabels} />;


/* --------
 * TagsInput: a list of texts, and every announcement is the caller's
 * -------- */
const tagsLabels = {
  remove   : (tag: string) => `Remove ${tag}`,
  added    : (tag: string) => `${tag} added`,
  removed  : (tag: string) => `${tag} removed`,
  duplicate: (tag: string) => `${tag} is already there`,
  full     : (max: number) => `At most ${max}`
};

const optionTags = <TagsInput defaultValue={[ 'Small', 'Large' ]} max={10} labels={tagsLabels} />;

/** @ts-expect-error `labels` is required: every change is announced */
const silentTags = <TagsInput defaultValue={[ 'Small' ]} />;

/** @ts-expect-error the value is a list of texts, not one text */
const oneTextTags = <TagsInput defaultValue={'Small, Large'} labels={tagsLabels} />;

/** @ts-expect-error a tag is a text */
const numericTags = <TagsInput value={[ 1, 2 ]} labels={tagsLabels} />;


/* --------
 * SortableList: every step is announced, every item has its key, a handle is an element
 * -------- */
const sortLabels = {
  instructions: 'Space picks it up',
  grabbed     : (position: number, count: number) => `${position} of ${count}`,
  moved       : (position: number, count: number) => `${position} of ${count}`,
  dropped     : (position: number, count: number) => `${position} of ${count}`,
  cancelled   : (position: number, count: number) => `${position} of ${count}`
};

const sortedStates = (
  <SortableList divided onReorder={({ from, to }) => [ from, to ]} labels={sortLabels}>
    <SortableList.Item id={'new'}>
      <SortableList.Handle><button type={'button'}>Move</button></SortableList.Handle>
    </SortableList.Item>
  </SortableList>
);

/** @ts-expect-error `labels` is required: picking up, moving and dropping are announced */
const silentSortable = <SortableList><SortableList.Item id={'new'}>New</SortableList.Item></SortableList>;

/** @ts-expect-error an item has a key, the one the move reports */
const keylessItem = <SortableList labels={sortLabels}><SortableList.Item>New</SortableList.Item></SortableList>;

/** @ts-expect-error a handle wraps one element, which receives the press and the keys */
const textHandle = <SortableList.Handle>Move</SortableList.Handle>;


/* --------
 * TileGrid: a tile has a key and a name, a size spans at most six columns and four rows, two columns at least
 * -------- */
const tileLabels = {
  ...sortLabels,
  size   : (tile: string) => `Size of ${tile}`,
  remove : (tile: string) => `Remove ${tile}`,
  resized: (size: string) => `Size: ${size}`
};

const tileSizes = {
  small : { label: 'Small', columns: 1, rows: 1 },
  hero  : { label: 'Hero', columns: 3, rows: 2 },
  banner: { label: 'Banner', columns: 'full', rows: 1 }
} satisfies TileGridSizes;

const homeTiles = (
  <TileGrid sizes={tileSizes} editing columns={{ base: 2, lg: 6 }} onResize={({ size }) => size} labels={tileLabels}>
    <TileGrid.Tile id={'reports'} label={'Open reports'} size={'hero'} sizes={[ 'small', 'hero' ]}>24</TileGrid.Tile>
  </TileGrid>
);

/** @ts-expect-error a tile is named: its content is out of reach while the grid is edited */
const namelessTile = <TileGrid sizes={tileSizes} labels={tileLabels}><TileGrid.Tile id={'reports'} size={'small'}>24</TileGrid.Tile></TileGrid>;

/** @ts-expect-error a size spans four rows at most */
const tallestSize: TileGridSizes = { tower: { label: 'Tower', columns: 1, rows: 5 } };

/** @ts-expect-error one column would leave a wide tile without its second */
const narrowTiles = <TileGrid sizes={tileSizes} columns={1} labels={tileLabels}><TileGrid.Tile id={'r'} label={'R'} size={'small'}>24</TileGrid.Tile></TileGrid>;


/* --------
 * InputGroup: every part has a key in the value and a name for a screen reader
 * -------- */
const streetNumber = (
  <InputGroup defaultValue={{ number: '29' }}>
    <InputGroup.Input name={'number'} label={'Number'} />
    <InputGroup.Separator>/</InputGroup.Separator>
    <InputGroup.Input name={'suffix'} label={'Suffix'} />
  </InputGroup>
);

/** @ts-expect-error every part takes a `label`, its name when the field does not give one */
const namelessPart = <InputGroup><InputGroup.Input name={'suffix'} /></InputGroup>;

/** @ts-expect-error the value of a part is the group's, under its `name` */
const partWithValue = <InputGroup><InputGroup.Input name={'number'} label={'Number'} value={'29'} /></InputGroup>;

/** @ts-expect-error the value is one text per part */
const numericParts = <InputGroup value={{ number: 29 }}><InputGroup.Input name={'number'} label={'Number'} /></InputGroup>;


/* --------
 * DateTimeRangePicker: each end has a name
 * -------- */
declare const dateTimeLabels: React.ComponentProps<typeof DateTimeRangePicker>['labels'];

const namedEnds = <DateTimeRangePicker labels={dateTimeLabels} />;

/** @ts-expect-error `start` and `end` name the two ends */
const namelessEnds = <DateTimeRangePicker labels={{ date: dateTimeLabels.date, time: dateTimeLabels.time }} />;


/* The table: a name for the table, a name for every column, a header covers one column */
const namedTable = <Table caption={'Rounds'}><Table.Body /></Table>;

/** @ts-expect-error `caption` names the table for assistive technology */
const namelessTable = <Table><Table.Body /></Table>;

const namedColumn = <Table.Column name={'code'}>Round</Table.Column>;

/** @ts-expect-error a column is identified by its `name` */
const namelessColumn = <Table.Column>Round</Table.Column>;

/** @ts-expect-error a header declares one column, and a row of headers has no span */
const spanningColumn = <Table.Column name={'code'} colSpan={2}>Round</Table.Column>;

const spanningCell = <Table.Cell colSpan={3}>Total</Table.Cell>;

/** @ts-expect-error a span is a number of columns */
const wrongTableSpan = <Table.Cell colSpan={'3'}>Total</Table.Cell>;

const hiddenHead = <Table.Head visuallyHidden />;

/* The measures of a column: one way at a time, pixels or a length, no percentage */
const fixedColumn = <Table.Column name={'select'} width={44} />;

const lengthColumn = <Table.Column name={'code'} width={'8rem'} align={'end'} overflow={'wrap'} />;

const growingColumn = <Table.Column name={'notes'} grow={2} minWidth={160} />;

const cappedColumn = <Table.Column name={'vehicle'} minWidth={80} maxWidth={'calc(var(--spacing) * 50)'} />;

/** @ts-expect-error a fixed column takes no limit */
const fixedWithLimit = <Table.Column name={'code'} width={120} maxWidth={200} />;

/** @ts-expect-error a grid cannot cap a share of the room */
const cappedGrowth = <Table.Column name={'notes'} grow maxWidth={480} />;

/** @ts-expect-error a fixed column does not grow */
const fixedGrowth = <Table.Column name={'notes'} width={120} grow />;

/** @ts-expect-error no percentage: the weights of `grow` share the room */
const percentColumn = <Table.Column name={'notes'} width={'20%'} />;

/** @ts-expect-error a length has a unit */
const unitlessColumn = <Table.Column name={'notes'} width={'120'} />;

const namedCell = <Table.Cell column={'street'}>Via Roma 1</Table.Cell>;

/* The look of a table: a density, the lines inside, the lines around */
const lookedTable = <Table caption={'Rounds'} density={'compact'} dividers={'all'} frame={'horizontal'} />;

/** @ts-expect-error `borders` became `dividers`, the lines inside: the lines around are `frame` */
const oldBorders = <Table caption={'Rounds'} borders={'rows'} />;

/** @ts-expect-error a frame is none, horizontal or all */
const wrongFrame = <Table caption={'Rounds'} frame={'vertical'} />;

/* The states of a row and the ink of a cell: primary is the colour of the selection, not a tone of a row */
const statedRow = <Table.Row tone={'warning'} selected highlighted disabled />;

/** @ts-expect-error a row of the primary tone would read as chosen */
const primaryRow = <Table.Row tone={'primary'} />;

const inkedCell = <Table.Cell tone={'destructive'}>Late</Table.Cell>;

/** @ts-expect-error the ink of a cell is a tone of the vocabulary */
const wrongInk = <Table.Cell tone={'red'}>Late</Table.Cell>;

const stripedTable = <Table caption={'Rounds'} striped><Table.Footer /></Table>;

/* A sortable column takes its order and the press together */
const sortedColumn = <Table.Column name={'stops'} sort={'asc'} onSort={() => undefined}>Stops</Table.Column>;

/** @ts-expect-error a header that shows an order and does nothing when pressed */
const deafSort = <Table.Column name={'stops'} sort={'asc'}>Stops</Table.Column>;

/** @ts-expect-error a press with no order to show */
const blindSort = <Table.Column name={'stops'} onSort={() => undefined}>Stops</Table.Column>;

/** @ts-expect-error a column that sorts but is not followed is `none`, not `false` */
const falseSort = <Table.Column name={'stops'} sort={false} onSort={() => undefined}>Stops</Table.Column>;

/* The empty row and the rows of a first load count the columns themselves */
const emptyRow = <Table.Body busy><Table.SkeletonRows rows={3} /><Table.Empty>Nothing</Table.Empty></Table.Body>;

/** @ts-expect-error the empty row counts the columns from the headers: there is no span to give it */
const spannedEmpty = <Table.Empty colSpan={4}>Nothing</Table.Empty>;

/** @ts-expect-error the rows of a first load take a count of rows, the columns are the table's */
const skeletonColumns = <Table.SkeletonRows columns={4} />;

/* Scrolling: any column can be pinned, the table measures where each one sticks */
const pinnedColumn = <Table.Column name={'code'} width={96} pinned={'start'}>Round</Table.Column>;

const pinnedContent = <Table.Column name={'select'} pinned={'start'}>Round</Table.Column>;

/** @ts-expect-error a column keeps to a side, start or end */
const pinnedGrowth = <Table.Column name={'notes'} grow pinned={'left'}>Notes</Table.Column>;

const scrollingTable = <Table caption={'Rounds'} height={'fill'} maxHeight={'32rem'} stickyHeader />;

/** @ts-expect-error a height is auto or fill: a measure goes in maxHeight */
const measuredHeight = <Table caption={'Rounds'} height={400} />;

/* Narrow screens: a column leaves below or from a breakpoint, a pinned one too */
const narrowColumn = <Table.Column name={'driver'} hideBelow={'md'}>Driver</Table.Column>;

const hiddenPin = <Table.Column name={'code'} pinned={'start'} hideBelow={'md'}>Round</Table.Column>;

/* Actions and selection: columns sized by what they hold, a name for the header that shows nothing */
const actionsColumn = <Table.Column name={'actions'} kind={'actions'} label={'Actions'} pinned={'end'} />;

/** @ts-expect-error a column of actions shows nothing in its header, so it is named */
const namelessActions = <Table.Column name={'actions'} kind={'actions'} />;

/** @ts-expect-error a column of actions shows nothing in its header: its name is `label` */
const shownActions = <Table.Column name={'actions'} kind={'actions'} label={'Actions'}>Actions</Table.Column>;

const selectionColumn = <Table.Column name={'select'} kind={'selection'} pinned={'start'} />;

const buttonTrigger = <Table.RowTrigger onClick={() => undefined}>RD-24001</Table.RowTrigger>;

const linkTrigger = <Table.RowTrigger as={'a'} href={'/rounds/1'}>RD-24001</Table.RowTrigger>;

/** @ts-expect-error a button has no href: a link is `as={'a'}` */
const hrefButton = <Table.RowTrigger href={'/rounds/1'}>RD-24001</Table.RowTrigger>;

/* Expandable rows: a row of detail, a depth, an open row */
const detailRow = <Table.RowDetail id={'stops-of-1'}>Stops</Table.RowDetail>;

const nestedRow = <Table.Row depth={1} expanded />;

/** @ts-expect-error a depth is a number of levels */
const wordDepth = <Table.Row depth={'one'} />;

/** @ts-expect-error the detail takes every column, it has no span to give */
const spannedDetail = <Table.RowDetail colSpan={2}>Stops</Table.RowDetail>;

/* The flat names are the parts themselves, for a Server Component */
const flatParts: [ typeof Table.Row, typeof Table.Cell, typeof Table.Column ] = [ TableRow, TableCell, TableColumn ];

const ghostButton = <Button fill={'ghost'} tone={'muted'}>Edit</Button>;

/** @ts-expect-error `plain` is `subtle` since 3.0 */
const plainButton = <Button fill={'plain'}>Edit</Button>;

/** @ts-expect-error `ghost` is a fill of a button alone: a badge has no pointer to answer */
const ghostBadge = <Badge fill={'ghost'}>New</Badge>;

const rowAction = <Table.ActionIconButton label={'Edit RD-24001'} icon={'E'} />;

const subtleAction = <Table.ActionIconButton label={'Edit'} icon={'E'} fill={'subtle'} ref={React.createRef<HTMLButtonElement>()} />;

/** @ts-expect-error an action shows no text, so its name is `label`, required */
const namelessAction = <Table.ActionIconButton icon={'E'} />;

const itemCell = <Table.Cell leading={'A'} eyebrow={'Santa Rita'} title={'RD-24001'} description={'2026-11-05'} trailing={'km'} />;

/** @ts-expect-error a cell is its children or its props: given both, one would be dropped in silence */
const bothCell = <Table.Cell title={'RD-24001'}>RD-24001</Table.Cell>;

/** @ts-expect-error the props of a cell start from its title */
const untitledCell = <Table.Cell description={'2026-11-05'} />;

const pagerLabels = {
  navigation: 'Pages',
  first     : 'First',
  previous  : 'Previous',
  next      : 'Next',
  last      : 'Last',
  range     : ({ from, to }: { from: number; to: number }) => `${from}-${to}`
};

const pagerBase = { page: 1, pageSize: 25, onPageChange: () => undefined };

const countedPager = <Pagination {...pagerBase} total={287} labels={pagerLabels} />;

const cursorPager = <Pagination {...pagerBase} hasNextPage labels={pagerLabels} />;

/** @ts-expect-error without a count or a next page said, the next arrow could lead nowhere */
const blindPager = <Pagination {...pagerBase} labels={pagerLabels} />;

/** @ts-expect-error sizes offered with no handler change nothing */
const deafSizes = <Pagination {...pagerBase} total={287} pageSizes={[ 25, 50 ]} labels={pagerLabels} />;

const sizeLabels = { ...pagerLabels, pageSize: (size: number) => `${size} per page`, pageSizeMenu: 'Rows per page' };

const sizes = { pageSizes: [ 25, 50 ], onPageSizeChange: () => undefined };

const sizedPager = <Pagination {...pagerBase} {...sizes} total={287} labels={sizeLabels} />;

/** @ts-expect-error a menu of sizes needs the words of a size and the name of the menu */
const namelessSizes = <Pagination {...pagerBase} {...sizes} total={287} labels={pagerLabels} />;

const barLabels = { selection: 'Chosen rows', count: (count: number) => `${count} selected`, clear: 'Clear', more: 'More actions' };

const plainBar = <SelectionBar count={3} onClear={() => undefined} labels={barLabels} />;

const allLabels = { ...barLabels, selectAll: (total: number) => `Select all ${total}` };

const barBase = { count: 3, onClear: () => undefined };

const wholeBar = <SelectionBar {...barBase} total={287} onSelectAll={() => undefined} labels={allLabels} />;

/** @ts-expect-error a button that chooses every row has to know how many there are */
const countlessAll = <SelectionBar {...barBase} onSelectAll={() => undefined} labels={allLabels} />;

/** @ts-expect-error a button that chooses every row has to say it */
const silentAll = <SelectionBar {...barBase} total={287} onSelectAll={() => undefined} labels={barLabels} />;

const menuColumns = [ { key: 'code', label: 'Round', visible: true, hideable: false }, { key: 'driver', label: 'Driver', visible: false } ];

const menuLabels = { trigger: 'Columns', menu: 'Columns of the table', close: 'Close', changed: (count: number) => `${count} changed` };

const moveLabels = { move: (name: string) => `Move ${name}`, moved: (name: string, at: number, of: number) => `${name}, ${at} of ${of}` };

const pinLabels = { pin: (name: string) => `Pin ${name}`, pinNone: 'Not pinned', pinStart: 'Pin at the start', pinEnd: 'Pin at the end' };

const columnsBase = { columns: menuColumns, onVisibilityChange: () => undefined };

const plainColumns = <ColumnsMenu {...columnsBase} labels={menuLabels} />;

const resetColumns = <ColumnsMenu {...columnsBase} onReset={() => undefined} labels={{ ...menuLabels, reset: 'Reset' }} />;

/** @ts-expect-error an item that resets has to say it */
const silentReset = <ColumnsMenu {...columnsBase} onReset={() => undefined} labels={menuLabels} />;

const arrangedLabels = { ...menuLabels, ...moveLabels, ...pinLabels };

const arrangedColumns = <ColumnsMenu {...columnsBase} onMove={() => undefined} onPin={() => undefined} labels={arrangedLabels} />;

/** @ts-expect-error a handle that moves has to be named */
const silentMove = <ColumnsMenu {...columnsBase} onMove={() => undefined} labels={menuLabels} />;

/** @ts-expect-error a pin has to say where */
const silentPin = <ColumnsMenu {...columnsBase} onPin={() => undefined} labels={{ ...menuLabels, ...moveLabels }} />;

/* --------
 * Timeline: a name for the list, a word while it loads
 * -------- */
const namedTimeline = <Timeline aria-label={'States'}><Timeline.Event>A</Timeline.Event></Timeline>;

/** @ts-expect-error a timeline is a list, and a list has a name */
const namelessTimeline = <Timeline><Timeline.Event>A</Timeline.Event></Timeline>;

const loadingTimeline = <Timeline aria-labelledby={'title'} loading loadingLabel={'Loading'} orientation={'horizontal'} />;

/** @ts-expect-error while it loads, the timeline says so */
const silentTimeline = <Timeline aria-label={'States'} loading />;

/** @ts-expect-error two axes, no third */
const diagonalTimeline = <Timeline aria-label={'States'} orientation={'diagonal'} />;

/** A collapsible timeline says how many events its button shows */
const collapsedTimeline = (
  <Timeline aria-label={'States'} collapsible expandLabel={(n) => `${n} more`} collapseLabel={(n) => `Hide ${n}`} />
);

// @ts-expect-error — collapsible without the texts of its button
const mutedCollapseTimeline = <Timeline aria-label={'States'} collapsible />;

/* --------
 * Thread: a region with a name, a word while it loads
 * -------- */
declare const threadLabels: React.ComponentProps<typeof Thread>['labels'];
declare const openAttachment: React.ComponentProps<typeof Thread>['onOpenAttachment'];

const namedThread = (
  <Thread aria-label={'Comments'} messages={[]} labels={threadLabels} onOpenAttachment={openAttachment} onDownloadAttachment={openAttachment} />
);

const namelessThread = (
  // @ts-expect-error — a thread is a region, and a region has a name
  <Thread messages={[]} labels={threadLabels} onOpenAttachment={openAttachment} onDownloadAttachment={openAttachment} />
);

const loadingThread = (
  <Thread
    aria-labelledby={'title'}
    loading
    loadingLabel={'Loading the comments'}
    messages={[]}
    labels={threadLabels}
    onOpenAttachment={openAttachment}
    onDownloadAttachment={openAttachment}
  />
);

const silentThread = (
  // @ts-expect-error — while it loads, the thread says so
  <Thread aria-label={'Comments'} loading messages={[]} labels={threadLabels} onOpenAttachment={openAttachment} onDownloadAttachment={openAttachment} />
);

/* --------
 * Keep the compiler from pruning the assertions
 * -------- */
export const CHECKED = [
  badges, titleWithBadge, badgeWrongTone, badgeWrongFill, badgeNoDefault,
  chromeDefaults, iconBoxNoDefault, titleNoDefault, itemNoDefault, spinnerNoDefault,
  progressBars, insideTooSmall, unnamedBar, unknownMeter,
  presence, dotWrongSize, dotWithChildren, avatarRadiusLength,
  linkAsString, linkAsDestination, linkWithoutHref, linkAsNumber,
  card, noOpinion, modalSurface, wrongLoadingLabel, oldElevation, wrongGroupGap,
  headerIsAnItem, listRow, buttonRow, emptyStateRow, divWithType, itemWrongGap, itemWrongTone,
  pair, partSize, headingWrongSize, headingAs, wrongLines, wrongGapValue, flatPart,
  softMuted, solidDestructive, emptyState, iconBoxShape, iconBoxRadiusLength,
  wrongToneName, wrongFill, iconBoxColor, iconBoxNoColor, badgeColor, dotColor, iconBoxColorNumber,
  iconBoxInitials, iconBoxNoInitials, iconBoxInitialsNode, imageBox, imageBoxNoSource, imageBoxHalo,
  markdown, markdownEmpty, markdownElement,
  spinner, wrongSpinnerLabel,
  anchorStack, sectionStack, plainStack, wrongAttribute, wrongAttributeToo,
  scaleRespected, outsideTheScale, outsideTheColumns, outsideTheScaleResponsive,
  baseIsNotABreakpoint, unknownBreakpoint, asAWrapper, labelDefault, quietLabel, labelWithItsLine,
  wrongEmphasis, spanWithHref,
  skipLink, contradictoryProps, throughAComponent, missingComponentProp,
  responsiveSpan, singleSpan, wrongSpan, detailResponsiveSpan, detailWrongSpan, detailRefs,
  responsiveGroups, wrongOrientation, responsiveBlock, wrongHide, pillButton, radiusInPixels,
  besideOnDesktop, wrongFieldOrientation, ownControl, wrongShellSize,
  namedToggle, namelessToggle, namedGroup, namelessGroup, chosenView, emptyView, namelessItem,
  formLibraryBox, namedRadioGroup, switchWithTitle, namedTabs, namelessTabs, closedTabs, panelWithoutLabel, tabsItems,
  silentIconButton, silentPassword, namelessArrows, namelessConfirm,
  dirtyWithoutPrompt, dirtyWithPrompt, neverDirty, drawerDirtyWithoutPrompt,
  composedEmptyState, emptyStateKind, emptyStateIconSize,
  filtersBarRoot, filtersBarChildren, singlePendingEnter, multiplePendingEnter,
  richSelect, unknownField, labellessOption, richMultiSelect, multiUnknownField, multiValueRender,
  richCombobox, richMultipleCombobox, comboboxUnknownField, multipleComboboxUnknownField,
  namedSteps, unknownStep, unknownStepResponsive, controlsAtLarge, controlOffTheScale,
  oneDate, period, dateWithMode, periodWithoutFooter,
  checkedPassword, silentRules, namedThumbs, namelessThumbs,
  gridWithoutItemBoxes, gridWithItemBoxes, gridItemBoxesWithoutNames,
  paletteOnly, customColor, customColorWithoutName,
  sixDigits, otpWithoutLength, otpLetters,
  streetNumber, namelessPart, partWithValue, numericParts,
  streetSuggestions, silentAutocomplete, recordSuggestions, fuzzyAutocomplete,
  optionTags, silentTags, oneTextTags, numericTags,
  sortedStates, silentSortable, keylessItem, textHandle,
  homeTiles, namelessTile, tallestSize, narrowTiles,
  namedEnds, namelessEnds,
  namedTable, namelessTable, namedColumn, namelessColumn, spanningColumn, spanningCell, wrongTableSpan, hiddenHead,
  fixedColumn, lengthColumn, growingColumn, cappedColumn, fixedWithLimit, cappedGrowth, fixedGrowth, percentColumn,
  unitlessColumn, namedCell, lookedTable, oldBorders, wrongFrame,
  statedRow, primaryRow, inkedCell, wrongInk, stripedTable, sortedColumn, deafSort, blindSort, falseSort,
  emptyRow, spannedEmpty, skeletonColumns,
  pinnedColumn, pinnedContent, pinnedGrowth, scrollingTable, measuredHeight, narrowColumn, hiddenPin,
  actionsColumn, namelessActions, shownActions, selectionColumn, buttonTrigger, linkTrigger, hrefButton,
  detailRow, nestedRow, wordDepth, spannedDetail, flatParts,
  ghostButton, plainButton, ghostBadge, rowAction, subtleAction, namelessAction, itemCell, bothCell, untitledCell,
  countedPager, cursorPager, blindPager, deafSizes, sizedPager, namelessSizes,
  plainBar, wholeBar, countlessAll, silentAll, plainColumns, resetColumns, silentReset, arrangedColumns, silentMove, silentPin,
  namedTimeline, namelessTimeline, loadingTimeline, silentTimeline, diagonalTimeline,
  collapsedTimeline, mutedCollapseTimeline,
  namedThread, namelessThread, loadingThread, silentThread
];
