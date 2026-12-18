import * as React from 'react';

import { Markdown, mentionToken } from '@proedis/ui/display/markdown';


/** What the composer of a thread writes: the token of each person, their name joined by the word joiner */
const MESSAGE = [
  `${mentionToken('Giulia Ferraris')} the customer called back: the gate is open from 7:00.`,
  '',
  `Can you move the two bins to round 15? ${mentionToken('Luca De Santis')} for the record.`,
  '',
  'An address like info@example.com is not a mention, and neither is `@code`.'
].join('\n');


export default function Example(): React.ReactNode {
  return <Markdown size={'sm'} mentions className={'max-w-prose'}>{MESSAGE}</Markdown>;
}
