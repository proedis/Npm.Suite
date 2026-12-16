import * as React from 'react';

import { GripVertical } from 'lucide-react';

import { IconButton } from '@proedis/ui/actions/button';
import { moveItem, SortableList } from '@proedis/ui/data/sortable-list';
import { Badge } from '@proedis/ui/display/badge';
import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Surface } from '@proedis/ui/display/surface';
import { TextInput } from '@proedis/ui/forms/text-input';

import type { SortableListMove } from '@proedis/ui/data/sortable-list';

import labels from './labels';


interface CustomField {
  readonly key: string;
  readonly label: string;
  readonly kind: string;
}

const FIELDS: readonly CustomField[] = [
  { key: 'axles', label: 'Axles', kind: 'Number' },
  { key: 'tank', label: 'Tank capacity', kind: 'Number' },
  { key: 'body', label: 'Body type', kind: 'Select' },
  { key: 'notes', label: 'Notes for the driver', kind: 'Text' }
];


/**
 * Rows with a field of their own are dragged by a handle: a press on the text writes in it. While the
 * order is saved the list is disabled
 */
export default function Example(): React.ReactNode {
  const [ fields, setFields ] = React.useState(FIELDS);
  const [ saving, setSaving ] = React.useState(false);

  const handleReorder = React.useCallback((move: SortableListMove) => {
    setFields((current) => moveItem(current, move.from, move.to));
    setSaving(true);
    window.setTimeout(() => setSaving(false), 800);
  }, []);

  return (
    <Surface className={'w-full max-w-lg'}>
      <Surface.Header>
        <Item.Heading>
          <Heading.Title as={'h3'}>Custom fields of a vehicle</Heading.Title>
          <Heading.Description>{saving ? 'Saving the order…' : 'Drag a field by its handle'}</Heading.Description>
        </Item.Heading>
      </Surface.Header>

      <SortableList divided disabled={saving} onReorder={handleReorder} labels={labels}>
        {fields.map((field) => (
          <SortableList.Item key={field.key} id={field.key}>
            <Item inset>
              <Item.Icon>
                <SortableList.Handle>
                  <IconButton label={`Move ${field.label}`} icon={<GripVertical />} fill={'ghost'} size={'sm'} />
                </SortableList.Handle>
              </Item.Icon>
              <Item.Heading>
                <TextInput aria-label={`Label of ${field.key}`} size={'sm'} defaultValue={field.label} />
              </Item.Heading>
              <Item.Actions>
                <Badge tone={'muted'}>{field.kind}</Badge>
              </Item.Actions>
            </Item>
          </SortableList.Item>
        ))}
      </SortableList>
    </Surface>
  );
}
