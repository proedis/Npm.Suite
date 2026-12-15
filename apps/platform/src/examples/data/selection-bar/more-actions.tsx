import * as React from 'react';

import { Archive, Download, Send, Trash2 } from 'lucide-react';

import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from '../table-parts/rows';

import { ALL_LABELS } from './labels';


/**
 * Four actions: the first two as buttons, the others in the menu, the destructive one red. The page of a
 * list of 287 is chosen, and the button of every row stands while some are not.
 */
export default function Example(): React.ReactNode {
  const [ count, setCount ] = React.useState(25);

  const log = (action: string) => (): void => window.console.info(action, count);

  return (
    <Stack gap={0} className={'w-full'}>
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds of a page'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'driver'}>Driver</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id} selected={count > 0}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>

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
    </Stack>
  );
}
