import * as React from 'react';

import { Archive, Download } from 'lucide-react';

import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Checkbox } from '@proedis/ui/forms/checkbox';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from '../table-parts/rows';

import { SELECTION_LABELS } from './labels';


/** Over a table: the bar appears with the first row chosen and leaves with the last, two actions on them */
export default function Example(): React.ReactNode {
  const [ chosen, setChosen ] = React.useState<ReadonlySet<string>>(new Set(FEW_ROUNDS.slice(0, 2).map((round) => round.id)));

  const toggle = (id: string, checked: boolean): void => {
    const next = new Set(chosen);
    if (checked) {
      next.add(id);
    }
    else {
      next.delete(id);
    }
    setChosen(next);
  };

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <SelectionBar
        count={chosen.size}
        onClear={() => setChosen(new Set())}
        actions={[
          { key: 'export', label: 'Export', icon: <Download />, onSelect: () => window.console.info('Export', [ ...chosen ]) },
          { key: 'archive', label: 'Archive', icon: <Archive />, onSelect: () => window.console.info('Archive', [ ...chosen ]) }
        ]}
        labels={SELECTION_LABELS}
      />
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, to choose'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'select'} kind={'selection'} label={'Choose'} />
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'driver'}>Driver</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id} selected={chosen.has(round.id)}>
                <Table.Cell>
                  <Checkbox
                    aria-label={`Choose ${round.code}`}
                    checked={chosen.has(round.id)}
                    onCheckedChange={(checked) => toggle(round.id, checked)}
                  />
                </Table.Cell>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
    </Stack>
  );
}
