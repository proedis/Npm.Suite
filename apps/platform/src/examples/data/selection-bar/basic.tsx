import * as React from 'react';

import { Download, Printer, Trash2, UserRound } from 'lucide-react';

import { Button } from '@proedis/ui/actions/button';
import { SelectionBar } from '@proedis/ui/data/selection-bar';

import type { SelectionBarAction } from '@proedis/ui/data/selection-bar';


export default function Example(): React.ReactNode {
  const [ count, setCount ] = React.useState(3);
  const [ done, setDone ] = React.useState('');

  /* The actions as data: two on the bar, the rest in the ⋯, the destructive one last */
  const actions: SelectionBarAction[] = [
    { id: 'export', label: 'Export', icon: <Download />, onSelect: () => setDone('Export') },
    { id: 'assign', label: 'Assign a driver', icon: <UserRound />, onSelect: () => setDone('Assign a driver') },
    { id: 'print', label: 'Print the sheets', icon: <Printer />, onSelect: () => setDone('Print the sheets') },
    { id: 'delete', label: 'Delete', icon: <Trash2 />, tone: 'destructive', onSelect: () => setDone('Delete') }
  ];

  if (count === 0) {
    return <Button size={'sm'} fill={'soft'} onClick={() => setCount(3)}>Choose 3 rounds again</Button>;
  }

  return (
    <div className={'w-full'}>
      <SelectionBar
        text={`${count} rounds selected`}
        actions={actions}
        inline={[ 'export', 'assign' ]}
        onClear={() => setCount(0)}
        labels={{ deselect: 'Deselect', moreActions: 'More actions', menu: `Actions on the ${count} rounds selected` }}
      />
      <p className={'mt-3 text-xs text-muted-foreground'}>{done ? `Last action: ${done}` : 'No action yet'}</p>
    </div>
  );
}
