import * as React from 'react';

import { Table } from '@proedis/ui/data/table';

import { FEW_ROUNDS } from './rows';


const STOPS = [
  { id: 's1', address: 'Via Nizza 12', bins: 4 },
  { id: 's2', address: 'Corso Dante 3', bins: 2 },
  { id: 's3', address: 'Piazza Bengasi', bins: 6 }
] as const;

/**
 * A table in a cell of another: each one keeps its own density, its own lines and its own columns. The
 * outer one is comfortable with every line, the inner one compact with the lines of its rows.
 */
export default function Example(): React.ReactNode {
  const [ first ] = FEW_ROUNDS;

  return (
    <Table caption={'A round and its stops'} density={'comfortable'} dividers={'all'} frame={'all'} className={'w-full'}>
      <Table.Head>
        <Table.Row>
          <Table.Column name={'code'}>Round</Table.Column>
          <Table.Column name={'district'} grow>District</Table.Column>
          <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell className={'font-mono'}>{first?.code}</Table.Cell>
          <Table.Cell>{first?.district}</Table.Cell>
          <Table.Cell>{STOPS.length}</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Cell colSpan={3}>
            <Table caption={'The stops of the round'} density={'compact'} frame={'all'}>
              <Table.Head>
                <Table.Row>
                  <Table.Column name={'address'} grow>Address</Table.Column>
                  <Table.Column name={'bins'} align={'end'}>Bins</Table.Column>
                </Table.Row>
              </Table.Head>
              <Table.Body>
                {STOPS.map((stop) => (
                  <Table.Row key={stop.id}>
                    <Table.Cell>{stop.address}</Table.Cell>
                    <Table.Cell>{stop.bins}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  );
}
