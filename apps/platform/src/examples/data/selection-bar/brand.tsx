import * as React from 'react';

import { Download, Trash2 } from 'lucide-react';

import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from '../table-parts/rows';

import { SELECTION_LABELS } from './labels';


/**
 * The bar on the primary of a brand: two variables, here on the wrapper, on `:root` in an application. The
 * neutral theme has a primary close to black, so the example gives itself a blue one: the rows chosen take it
 * too, as they would in that brand.
 */
const PRIMARY = {
  '--primary'                 : 'oklch(0.546 0.245 262.881)',
  '--primary-foreground'      : 'oklch(0.985 0 0)',
  '--selection-bar-background': 'var(--primary)',
  '--selection-bar-foreground': 'var(--primary-foreground)'
} as React.CSSProperties;

export default function Example(): React.ReactNode {
  const [ count, setCount ] = React.useState(2);

  return (
    <Stack gap={0} className={'w-full'} style={PRIMARY}>
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, on the primary'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round, index) => (
              <Table.Row key={round.id} selected={index < count}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>

      <SelectionBar
        count={count}
        onClear={() => setCount(0)}
        actions={[
          { key: 'export', label: 'Export', icon: <Download />, onSelect: () => window.console.info('Export', count) },
          { key: 'delete', label: 'Delete', icon: <Trash2 />, tone: 'destructive', onSelect: () => window.console.info('Delete', count) }
        ]}
        labels={SELECTION_LABELS}
      />
    </Stack>
  );
}
