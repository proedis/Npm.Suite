import * as React from 'react';

import { Ellipsis, Pencil } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { Menu } from '@proedis/ui/actions/menu';
import { moveItem, SortableList } from '@proedis/ui/data/sortable-list';
import { BadgeDot } from '@proedis/ui/display/badge-dot';
import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Surface } from '@proedis/ui/display/surface';
import { Field } from '@proedis/ui/forms/field';
import { TextInput } from '@proedis/ui/forms/text-input';
import { Dialog } from '@proedis/ui/overlays/dialog';

import type { SortableListMove } from '@proedis/ui/data/sortable-list';

import labels from './labels';


interface State {
  readonly id: string;
  readonly name: string;
  readonly color: string;
}

const STATES: readonly State[] = [
  { id: 'new', name: 'New', color: '#3B82F6' },
  { id: 'assigned', name: 'Assigned', color: '#8B5CF6' },
  { id: 'in-progress', name: 'In progress', color: '#F59E0B' },
  { id: 'suspended', name: 'Suspended', color: '#94A3B8' },
  { id: 'closed', name: 'Closed', color: '#10B981' }
];


/** A row with its own dialog: a key or a press inside the dialog must not pick the row up behind it */
function StateRow(props: { state: State; position: number }): React.ReactNode {
  const { position, state } = props;
  const [ editing, setEditing ] = React.useState(false);

  return (
    <Item inset>
      <Item.Icon><BadgeDot color={state.color} /></Item.Icon>
      <Item.Heading>
        <Heading.Title>{state.name}</Heading.Title>
        <Heading.Description>{`Position ${position}`}</Heading.Description>
      </Item.Heading>
      <Item.Actions>
        <Menu aria-label={`Actions on ${state.name}`} trigger={<IconButton label={'Actions'} icon={<Ellipsis />} />}>
          <Menu.Item icon={<Pencil />} onSelect={() => setEditing(true)}>Rename</Menu.Item>
        </Menu>
      </Item.Actions>

      <Dialog
        open={editing}
        onOpenChange={setEditing}
        title={`Rename “${state.name}”`}
        footer={<Dialog.Cancel>Close</Dialog.Cancel>}
        labels={{ close: 'Close' }}
      >
        <Field label={'Name'}>
          <TextInput defaultValue={state.name} />
        </Field>
      </Dialog>
    </Item>
  );
}


/** The states of a report, dragged by the whole row: the menu of a row keeps its press */
export default function Example(): React.ReactNode {
  const [ states, setStates ] = React.useState(STATES);

  const handleReorder = React.useCallback((move: SortableListMove) => {
    setStates((current) => moveItem(current, move.from, move.to));
  }, []);

  return (
    <Surface className={'w-full max-w-md'}>
      <Surface.Header>
        <Item.Heading>
          <Heading.Title as={'h3'}>States of a report</Heading.Title>
          <Heading.Description>Drag a row, or pick it up with Space</Heading.Description>
        </Item.Heading>
      </Surface.Header>

      <SortableList divided onReorder={handleReorder} labels={labels}>
        {states.map((state, index) => (
          <SortableList.Item key={state.id} id={state.id}>
            <StateRow state={state} position={index + 1} />
          </SortableList.Item>
        ))}
      </SortableList>
    </Surface>
  );
}
