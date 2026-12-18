import * as React from 'react';

import { Thread } from '@proedis/ui/data/thread';

import type { ThreadEditRequest, ThreadMessage, ThreadSendRequest } from '@proedis/ui/data/thread';
import type { AttachmentItem } from '@proedis/ui/forms/file-upload';
import labels from './labels';
import { MESSAGES, ME, PEOPLE } from './people';


/** The server of the example: half a second away, and it refuses a message that says "fail" */
function server(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 500);
  });
}

const SIZE = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

/** A message as the server would send it back: the files become attachments */
function messageOf(request: ThreadSendRequest): ThreadMessage {
  return {
    id         : crypto.randomUUID(),
    author     : ME,
    createdAt  : new Date().toISOString(),
    text       : request.text,
    attachments: request.files.map((file) => ({
      id    : crypto.randomUUID(),
      name  : file.name,
      meta  : `${SIZE.format(file.size / 1024)} KB`,
      status: 'done' as const
    }))
  };
}


export default function Example(): React.ReactNode {
  const [ messages, setMessages ] = React.useState<readonly ThreadMessage[]>(MESSAGES);
  const [ note, setNote ] = React.useState('');

  const handleSend = async (request: ThreadSendRequest): Promise<void> => {
    await server();

    if (/\bfail\b/i.test(request.text)) {
      throw new Error('Refused by the server of the example');
    }

    const message = messageOf(request);
    const parent = request.replyTo;

    setMessages((current) => (parent
      ? current.map((item) => (item.id === parent.id ? { ...item, replies: [ ...(item.replies ?? []), message ] } : item))
      : [ ...current, message ]));
  };

  /** Changes a message, or a reply, wherever it is */
  const update = (id: string, change: (message: ThreadMessage) => ThreadMessage | null): void => {
    setMessages((current) => current.flatMap((item) => {
      if (item.id === id) {
        const changed = change(item);

        return changed ? [ changed ] : [];
      }

      const replies = item.replies?.flatMap((reply) => {
        if (reply.id !== id) {
          return [ reply ];
        }

        const changed = change(reply);

        return changed ? [ changed ] : [];
      });

      return [ { ...item, replies } ];
    }));
  };

  /** The ids of the people the new text mentions arrive with it, as they do with a message sent */
  const handleEdit = async (message: ThreadMessage, edit: ThreadEditRequest): Promise<void> => {
    await server();
    update(message.id, (item) => ({ ...item, text: edit.text, editedAt: new Date().toISOString() }));
    setNote(`Saved, ${edit.mentionIds.length} mentioned`);
  };

  /** An application asks first, in an AlertDialog: the thread only says which message */
  const handleDelete = (message: ThreadMessage): void => update(message.id, () => null);

  const own = (message: ThreadMessage): boolean => message.author.id === ME.id;

  return (
    <div className={'w-full max-w-2xl'}>
      <Thread
        aria-label={'Comments of round 14'}
        messages={messages}
        people={PEOPLE}
        onSend={handleSend}
        onEdit={handleEdit}
        canEdit={own}
        onDelete={handleDelete}
        canDelete={own}
        allowFiles
        maxSize={10 * 1024 * 1024}
        maxFiles={5}
        onOpenAttachment={(item: AttachmentItem) => setNote(`Opened ${item.name}`)}
        onDownloadAttachment={(item: AttachmentItem) => setNote(`Downloaded ${item.name}`)}
        labels={labels}
      />
      {note && <p className={'mt-2 text-xs text-muted-foreground'}>{note}</p>}
    </div>
  );
}
