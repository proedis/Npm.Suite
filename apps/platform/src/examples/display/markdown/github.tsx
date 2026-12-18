import * as React from 'react';

import { Markdown, mentionToken } from '@proedis/ui/display/markdown';


const CHECKLIST = `#### Vehicle check, FT-234-KL

Checked by ${mentionToken('Giulia Ferraris')}: **two items** to repeat.

- [x] Tyres and pressure
- [x] Lights and indicators
- [ ] Hydraulic lift, ~~booked for Monday~~ moved to Wednesday

| Item | Outcome | Km |
| :--- | :--- | ---: |
| Brakes | Passed | 182,400 |
| Lift | To repeat | 182,400 |

> The lift lost pressure twice during the test.

![The route of round 15](/examples/markdown-route.svg)

Photos at https://example.com/checks/2026-12-17.

---

\`\`\`
error E-17: lift pressure under 140 bar
\`\`\``;


export default function Example(): React.ReactNode {
  return <Markdown size={'sm'} mentions className={'max-w-prose'}>{CHECKLIST}</Markdown>;
}
