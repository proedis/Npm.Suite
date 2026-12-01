import * as React from 'react';

import { CheckboxGrid } from '@proedis/ui/forms/checkbox-grid';

import type { CheckboxGridValue } from '@proedis/ui/forms/checkbox-grid';

import labels from './labels';
import { COLUMNS, grantReadWithOthers, GROUPS, SAVED } from './permissions';


/** The two texts the box at the head of an item brings with it: its name, and what is announced after it */
const itemBoxLabels = {
  ...labels,
  itemBox       : ({ item }) => `Every permission of ${item.label as string}`,
  itemBoxToggled: ({ checked, columns, item }) => (
    `${columns.map((column) => column.label as string).join(', ')} ${checked ? 'granted to' : 'taken from'} ${item.label as string}`
  )
} satisfies React.ComponentProps<typeof CheckboxGrid>['labels'];


/** A box at the head of every item grants or takes away all its permissions at once; so does a click on its name */
export default function Example(): React.ReactNode {
  const [ value, setValue ] = React.useState<CheckboxGridValue>(SAVED);

  return (
    <CheckboxGrid
      groups={GROUPS}
      columns={COLUMNS}
      value={value}
      savedValue={SAVED}
      onValueChange={setValue}
      resolve={grantReadWithOthers}
      defaultOpenGroups={[ 'collection' ]}
      itemBoxes
      labels={itemBoxLabels}
      className={'w-full'}
    />
  );
}
