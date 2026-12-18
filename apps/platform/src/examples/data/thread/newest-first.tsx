import * as React from 'react';

import { Thread } from '@proedis/ui/data/thread';

import type { ThreadMessage } from '@proedis/ui/data/thread';
import labels from './labels';
import { MESSAGES, ME, PEOPLE } from './people';


export default function Example(): React.ReactNode {
  const [ messages, setMessages ] = React.useState<readonly ThreadMessage[]>(MESSAGES);

  return (
    <div className={'w-full max-w-2xl'}>
      <Thread
        aria-label={'Notes of the vehicle'}
        composer={'top'}
        messages={messages}
        people={PEOPLE}
        canReply={false}
        onSend={async ({ text }) => {
          const message = { id: crypto.randomUUID(), author: ME, createdAt: new Date().toISOString(), text };

          setMessages((current) => [ ...current, message ]);
        }}
        onOpenAttachment={() => undefined}
        onDownloadAttachment={() => undefined}
        labels={labels}
      />
    </div>
  );
}
