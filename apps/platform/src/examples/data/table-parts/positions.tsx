import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';
import { Switch } from '@proedis/ui/forms/switch';
import { Stack } from '@proedis/ui/layout';

import { FEW_ROUNDS } from './rows';


/**
 * A column left out by the same condition in the header and in the rows leaves the others in order: an
 * empty child takes no position. A cell covering more columns moves the ones after it along.
 */
export default function Example(): React.ReactNode {
  const [ withDriver, setWithDriver ] = React.useState(true);

  const stops = FEW_ROUNDS.reduce((total, round) => total + round.stops, 0);

  return (
    <Stack gap={'md'} className={'w-full'}>
      <Switch checked={withDriver} onCheckedChange={setWithDriver}>Show the driver</Switch>

      <Surface className={'overflow-hidden'}>
        <Table caption={'Collection rounds, with the total of the stops'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'}>District</Table.Column>
              {withDriver && <Table.Column name={'driver'}>Driver</Table.Column>}
              <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                {withDriver && <Table.Cell>{round.driver.name}</Table.Cell>}
                <Table.Cell>{round.stops}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
          <Table.Footer>
            <Table.Row>
              <Table.Cell colSpan={withDriver ? 3 : 2}>Total</Table.Cell>
              <Table.Cell>{stops}</Table.Cell>
            </Table.Row>
          </Table.Footer>
        </Table>
      </Surface>
    </Stack>
  );
}
