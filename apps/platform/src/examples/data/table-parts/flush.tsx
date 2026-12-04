import * as React from 'react';

import { Table } from '@proedis/ui/data/table';
import { Heading } from '@proedis/ui/display/heading';
import { Item } from '@proedis/ui/display/item';
import { Surface } from '@proedis/ui/display/surface';

import { FEW_ROUNDS } from './rows';


/** The room of the card, given to the first and the last cell: the values line up with the title */
const EDGE = { '--table-edge-x': 'var(--surface-padding, var(--space-lg))' } as React.CSSProperties;

/**
 * A table edge to edge in a card: a flush section gives it the sides, the frame draws the line above and
 * the line below with square corners, and the card keeps its own.
 */
export default function Example(): React.ReactNode {
  const stops = FEW_ROUNDS.reduce((total, round) => total + round.stops, 0);

  return (
    <Surface className={'w-full overflow-hidden'}>
      <Surface.Header>
        <Item.Heading size={'lg'}>
          <Heading.Title>Rounds of today</Heading.Title>
        </Item.Heading>
      </Surface.Header>
      <Surface.Section flush>
        <Table caption={'Rounds of today'} frame={'horizontal'} style={EDGE}>
          <Table.Head>
            <Table.Row>
              <Table.Column name={'code'}>Round</Table.Column>
              <Table.Column name={'district'} grow>District</Table.Column>
              <Table.Column name={'stops'} align={'end'}>Stops</Table.Column>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            {FEW_ROUNDS.map((round) => (
              <Table.Row key={round.id}>
                <Table.Cell className={'font-mono'}>{round.code}</Table.Cell>
                <Table.Cell>{round.district}</Table.Cell>
                <Table.Cell>{round.stops}</Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table>
      </Surface.Section>
      <Surface.Footer muted justify={'between'} className={'text-xs'}>
        <span>{`${FEW_ROUNDS.length} rounds`}</span>
        <span>{`${stops} stops`}</span>
      </Surface.Footer>
    </Surface>
  );
}
