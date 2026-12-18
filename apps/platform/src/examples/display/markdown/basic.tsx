import * as React from 'react';

import { Markdown } from '@proedis/ui/display/markdown';


const NOTE = `### Handover for the night shift

Round **14** ended at 21:40, with two bins left at *Via Roma 12*: the gate was closed.

1. Call the building manager before 9:00
2. Schedule the two bins on round 15
3. Write the outcome in the record of the customer

The procedure is in the [operations manual](https://example.com/manual), section \`4.2\`.

> The driver reported a broken lid on bin \`FG-482\`.`;


export default function Example(): React.ReactNode {
  return <Markdown className={'max-w-prose'}>{NOTE}</Markdown>;
}
