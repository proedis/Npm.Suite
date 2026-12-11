import * as React from 'react';

import { Archive, Download, Send, Trash2 } from 'lucide-react';

import { Button } from '@proedis/ui/actions/button';
import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Stack } from '@proedis/ui/layout';

import { ALL_LABELS } from './labels';


/**
 * Four actions: the first two as buttons, the others in the menu, the destructive one red. The button of
 * every row stands while some are not chosen.
 */
export default function Example(): React.ReactNode {
  const [ count, setCount ] = React.useState(25);

  const log = (action: string) => (): void => window.console.info(action, count);

  return (
    <Stack gap={'md'} align={'start'} className={'w-full'}>
      <SelectionBar
        count={count}
        total={287}
        onSelectAll={() => setCount(287)}
        onClear={() => setCount(0)}
        actions={[
          { key: 'export', label: 'Export', icon: <Download />, onSelect: log('Export') },
          { key: 'send', label: 'Send to the drivers', icon: <Send />, onSelect: log('Send') },
          { key: 'archive', label: 'Archive', icon: <Archive />, onSelect: log('Archive') },
          { key: 'delete', label: 'Delete', icon: <Trash2 />, tone: 'destructive', onSelect: log('Delete') }
        ]}
        labels={ALL_LABELS}
      />
      {count === 0 && <Button size={'sm'} fill={'subtle'} onClick={() => setCount(25)}>Choose the page again</Button>}
    </Stack>
  );
}
