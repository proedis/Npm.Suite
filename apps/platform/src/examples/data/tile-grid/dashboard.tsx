import * as React from 'react';

import { Button } from '@proedis/ui/actions/button';
import { moveItem, TileGrid } from '@proedis/ui/data/tile-grid';
import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';
import { Dialog } from '@proedis/ui/overlays/dialog';

import type { TileGridMove, TileGridResize, TileGridSizes } from '@proedis/ui/data/tile-grid';

import labels from './labels';


interface Widget {
  readonly id: string;
  readonly title: string;
  readonly value: string;
  readonly note: string;
  readonly size: string;
  readonly sizes: readonly string[];
}

/** The sizes of the home: the application chooses them, the grid lays them out */
const SIZES: TileGridSizes = {
  small : { label: 'Small, 1 × 1', columns: 1, rows: 1 },
  wide  : { label: 'Wide, 2 × 1', columns: 2, rows: 1 },
  tall  : { label: 'Tall, 1 × 2', columns: 1, rows: 2 },
  large : { label: 'Large, 2 × 2', columns: 2, rows: 2 },
  hero  : { label: 'Hero, 3 × 2', columns: 3, rows: 2 },
  column: { label: 'Column, 1 × 3', columns: 1, rows: 3 },
  banner: { label: 'Banner, whole row', columns: 'full', rows: 1 }
};

const EVERY_SIZE = Object.keys(SIZES);

const WIDGETS: readonly Widget[] = [
  { id: 'reports', title: 'Open reports', value: '24', note: '6 since yesterday', size: 'small', sizes: EVERY_SIZE },
  { id: 'rounds', title: 'Rounds today', value: '18', note: '3 still out', size: 'small', sizes: EVERY_SIZE },
  { id: 'weight', title: 'Weight collected', value: '412 t', note: 'This month, 8% over plan', size: 'large', sizes: [ 'wide', 'large', 'hero', 'banner' ] },
  { id: 'vehicles', title: 'Vehicles in service', value: '31 of 34', note: '3 in the workshop', size: 'wide', sizes: EVERY_SIZE },
  { id: 'deadlines', title: 'Deadlines', value: '5', note: 'Insurance and inspections this week', size: 'tall', sizes: [ 'small', 'tall', 'column' ] },
  { id: 'drivers', title: 'Drivers on duty', value: '27', note: '2 on leave', size: 'small', sizes: [ 'small' ] }
];


/** A widget with a button of its own: while the grid is edited its content is out of reach */
function WidgetCard(props: { widget: Widget }): React.ReactNode {
  const { widget } = props;
  const [ open, setOpen ] = React.useState(false);

  return (
    <Surface>
      <Surface.Header>
        <Item.Heading>
          <Heading.Title as={'h3'}>{widget.title}</Heading.Title>
        </Item.Heading>
      </Surface.Header>
      <Surface.Section>
        <Stack gap={'xs'} align={'start'}>
          <span className={'text-3xl font-semibold'}>{widget.value}</span>
          <span className={'text-sm text-muted-foreground'}>{widget.note}</span>
          <Button size={'sm'} fill={'subtle'} onClick={() => setOpen(true)}>Details</Button>
        </Stack>
      </Surface.Section>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title={widget.title}
        footer={<Dialog.Cancel>Close</Dialog.Cancel>}
        labels={{ close: 'Close' }}
      >
        {widget.note}
      </Dialog>
    </Surface>
  );
}


/** A home of widgets: moved, resized and removed while editing, saved by the caller */
export default function Example(): React.ReactNode {
  const [ widgets, setWidgets ] = React.useState(WIDGETS);
  const [ editing, setEditing ] = React.useState(false);

  const handleReorder = React.useCallback((move: TileGridMove) => {
    setWidgets((current) => moveItem(current, move.from, move.to));
  }, []);

  const handleResize = React.useCallback((resize: TileGridResize) => {
    setWidgets((current) => current.map((widget) => (widget.id === resize.key ? { ...widget, size: resize.size } : widget)));
  }, []);

  const handleRemove = React.useCallback((key: string) => {
    setWidgets((current) => current.filter((widget) => widget.id !== key));
  }, []);

  return (
    <Stack gap={'md'} className={'w-full'}>
      <Stack direction={'horizontal'} gap={'sm'} justify={'end'}>
        {editing && widgets.length < WIDGETS.length && (
          <Button fill={'subtle'} onClick={() => setWidgets(WIDGETS)}>Reset</Button>
        )}
        <Button fill={editing ? 'solid' : 'soft'} onClick={() => setEditing((current) => !current)}>
          {editing ? 'Done' : 'Edit home'}
        </Button>
      </Stack>

      <TileGrid
        sizes={SIZES}
        editing={editing}
        columns={{ base: 2, md: 4 }}
        onReorder={handleReorder}
        onResize={handleResize}
        onRemove={handleRemove}
        labels={labels}
      >
        {widgets.map((widget) => (
          <TileGrid.Tile key={widget.id} id={widget.id} label={widget.title} size={widget.size} sizes={widget.sizes}>
            <WidgetCard widget={widget} />
          </TileGrid.Tile>
        ))}
      </TileGrid>
    </Stack>
  );
}
