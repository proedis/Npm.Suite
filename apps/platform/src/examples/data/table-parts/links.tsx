import * as React from 'react';

import { Stack } from '@proedis/ui/layout';
import { Table } from '@proedis/ui/data/table';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/**
 * Every row is a link to its round: a plain press anywhere on it opens the round here, while Ctrl or Cmd,
 * Shift or the middle button open the page of the round in a new tab or window, as on the link itself.
 */
export default function Example(): React.ReactNode {
  const [ opened, setOpened ] = React.useState<string>();

  return (
    <Stack gap={'sm'} className={'w-full'}>
      <Surface className={'w-full overflow-hidden'}>
        <Table caption={'Rounds, each a link'}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow minWidth={140}>District</Table.Column>
              <Table.Column name={'driver'}>Driver</Table.Column>
              <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id} highlighted={opened === round.code} disabled={round.status === 'cancelled'}>
                <Table.Cell className={'font-mono'}>
                  {/* The address a new tab opens, and what a plain press does in the page */}
                  <Table.RowTrigger to={{ href: `?round=${round.code}`, go: () => setOpened(round.code) }}>
                    {round.code}
                  </Table.RowTrigger>
                </Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.driver.name}</Table.Cell>
                <Table.Cell>{round.stops}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface>
      <p className={'text-sm text-muted-foreground'}>Opened here: {opened ?? 'nothing yet'}</p>
    </Stack>
  );
}
