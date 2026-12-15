import * as React from 'react';

import { Archive, Download } from 'lucide-react';

import { SelectionBar } from '@proedis/ui/data/selection-bar';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Checkbox } from '@proedis/ui/forms/checkbox';
import { Stack } from '@proedis/ui/layout';

import { ROUNDS } from '../fixtures';

import { SELECTION_LABELS } from './labels';


const ROWS = ROUNDS.slice(0, 18);

/**
 * The bar floats at the bottom of the view while the table runs past it, and over the last rows once its
 * end is in view: choosing a row moves nothing. It is placed after the card, which clips what overflows it.
 */
export default function Example(): React.ReactNode {
  const [ chosen, setChosen ] = React.useState<ReadonlySet<string>>(new Set(ROWS.slice(0, 2).map((round) => round.id)));

  const every = chosen.size === ROWS.length;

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
    <Stack gap={0} className={'w-full'}>
      <Surface className={'overflow-hidden'}>
        <Table caption={'Rounds, to choose'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'select'} kind={'selection'} label={'Choose'}>
                <Checkbox
                  aria-label={'Choose every round'}
                  checked={every}
                  indeterminate={chosen.size > 0 && !every}
                  onCheckedChange={(checked) => setChosen(new Set(checked ? ROWS.map((round) => round.id) : []))}
                />
              </Table.Column>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'driver'}>Driver</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {ROWS.map((round) => (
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

      <SelectionBar
        count={chosen.size}
        onClear={() => setChosen(new Set())}
        actions={[
          { key: 'export', label: 'Export', icon: <Download />, onSelect: () => window.console.info('Export', [ ...chosen ]) },
          { key: 'archive', label: 'Archive', icon: <Archive />, onSelect: () => window.console.info('Archive', [ ...chosen ]) }
        ]}
        labels={SELECTION_LABELS}
      />
    </Stack>
  );
}
