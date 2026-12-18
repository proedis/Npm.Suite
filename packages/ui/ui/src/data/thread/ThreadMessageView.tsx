'use client';

import * as React from 'react';

import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { Button } from '../../actions/button/Button';
import { IconButton } from '../../actions/button/IconButton';
import { Tooltip } from '../../actions/tooltip/Tooltip';

import { Markdown } from '../../display/markdown/Markdown';
import { Avatar } from '../../display/person/Person';

import { AttachmentList } from '../../forms/file-upload/AttachmentList';
import { Textarea } from '../../forms/textarea/Textarea';

import { DeleteGlyph, EditGlyph, ReplyGlyph } from './threadGlyphs';
import { identityOf } from './threadIdentity';
import { sortedReplies } from './threadModel';

import type { AttachmentItem } from '../../forms/file-upload/AttachmentList';

import type { ThreadLabels } from './threadLabels';
import type { ThreadMessage, ThreadPerson } from './threadModel';


/* --------
 * Types Definition
 * -------- */

/** What every message of a thread shares: the words, and what may be done with it */
export interface ThreadMessageShared {
  labels: ThreadLabels;
  canReply: boolean;
  canEdit: (message: ThreadMessage) => boolean;
  canDelete: (message: ThreadMessage) => boolean;
  onEdit?: (message: ThreadMessage, text: string) => Promise<void>;
  onDelete?: (message: ThreadMessage) => void;
  onReply: (message: ThreadMessage) => void;
  onOpenAttachment: (item: AttachmentItem, message: ThreadMessage) => void;
  onDownloadAttachment: (item: AttachmentItem, message: ThreadMessage) => void;
}


/* --------
 * The head of a group or of a reply
 * -------- */

export function MessageHead(props: { author: ThreadPerson; at: string; labels: ThreadLabels }): React.ReactNode {
  const { at, author, labels } = props;

  return (
    <Stack as={'span'} data-slot={'thread-message-head'} direction={'horizontal'} align={'baseline'} gap={'xs'} className={'min-w-0 px-2'}>
      <span data-slot={'thread-message-author'} className={'truncate text-sm font-semibold text-foreground'}>{author.name}</span>
      <Tooltip content={labels.dateTime(at)}>
        <time data-slot={'thread-message-time'} dateTime={at} className={'shrink-0 text-xs text-muted-foreground'}>
          {labels.time(at)}
        </time>
      </Tooltip>
    </Stack>
  );
}


/* --------
 * A message
 * -------- */

interface MessageItemProps {
  message: ThreadMessage;

  /** The message the reply command answers: itself, or the one a reply hangs from */
  replyTarget: ThreadMessage;

  /** In a group under the head of its author: the author and the time are said to a screen reader only */
  head: 'shown' | 'hidden';

  shared: ThreadMessageShared;
}

function MessageItem(props: MessageItemProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { head, message, replyTarget, shared } = props;
  const { labels } = shared;


  // ----
  // Internal State
  // ----
  const [ draft, setDraft ] = React.useState<string | null>(null);
  const [ saving, setSaving ] = React.useState(false);
  const [ failed, setFailed ] = React.useState(false);

  /** The edit command takes the focus back when the text being changed leaves, saved or not */
  const editButton = React.useRef<HTMLButtonElement>(null);

  const editing = draft !== null;
  const editable = !!shared.onEdit && shared.canEdit(message);
  const deletable = !!shared.onDelete && shared.canDelete(message);


  // ----
  // Handlers
  // ----
  /** A chain rather than `try` and `finally`, which the React Compiler does not lower */
  const leaveEditing = (): void => {
    setDraft(null);
    setFailed(false);
    requestAnimationFrame(() => editButton.current?.focus());
  };

  const handleSave = (): void => {
    if (draft === null || !shared.onEdit || saving) {
      return;
    }

    if (draft.trim() === message.text.trim()) {
      leaveEditing();
      return;
    }

    setSaving(true);
    setFailed(false);

    shared.onEdit(message, draft).then(
      () => {
        setSaving(false);
        leaveEditing();
      },
      () => {
        setFailed(true);
        setSaving(false);
      }
    );
  };

  const handleEditKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      leaveEditing();
    }
    else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      handleSave();
    }
  };


  // ----
  // Component Render
  // ----
  const commands = !editing && (shared.canReply || editable || deletable);

  return (
    <Stack
      gap={'xs'}
      data-slot={'thread-message'}
      data-message={message.id}
      data-editing={editing || undefined}
      data-edited={message.editedAt ? true : undefined}
      className={cn(
        'relative rounded-md px-2 py-1 hover:bg-muted/50 has-focus-visible:bg-muted/50',
        '[&:hover>[data-slot=thread-message-actions]]:opacity-100 [&:focus-within>[data-slot=thread-message-actions]]:opacity-100'
      )}
    >
      {head === 'hidden' && (
        <VisuallyHidden>{`${message.author.name}, ${labels.dateTime(message.createdAt)}`}</VisuallyHidden>
      )}

      {editing
        ? (
          <Stack gap={'sm'} data-slot={'thread-message-edit'}>
            <Textarea
              aria-label={labels.message}
              value={draft}
              rows={2}
              maxRows={10}
              autoFocus
              disabled={saving}
              invalid={failed}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleEditKeyDown}
            />
            {failed && (
              <span role={'alert'} data-slot={'thread-message-edit-error'} className={'text-xs text-destructive'}>{labels.editError}</span>
            )}
            <Stack direction={'horizontal'} justify={'end'} gap={'xs'}>
              <Button size={'sm'} fill={'ghost'} tone={'muted'} onClick={leaveEditing} disabled={saving}>{labels.cancel}</Button>
              <Button size={'sm'} loading={saving} loadingLabel={labels.save} onClick={() => handleSave()}>{labels.save}</Button>
            </Stack>
          </Stack>
        )
        : (
          <Markdown size={'sm'} mentions>{message.text}</Markdown>
        )}

      {!editing && message.editedAt && (
        <Tooltip content={labels.dateTime(message.editedAt)}>
          <span data-slot={'thread-message-edited'} className={'self-start text-xs text-muted-foreground'}>{labels.edited}</span>
        </Tooltip>
      )}

      {!!message.attachments?.length && (
        <AttachmentList
          items={message.attachments}
          readOnly
          labels={labels.attachments}
          onOpen={(item) => shared.onOpenAttachment(item, message)}
          onDownload={(item) => shared.onDownloadAttachment(item, message)}
          className={'max-w-md'}
        />
      )}

      {commands && (
        <Stack
          direction={'horizontal'}
          gap={0}
          data-slot={'thread-message-actions'}
          className={cn(
            'absolute -top-3 end-2 rounded-md border border-border bg-card p-0.5 shadow-sm',
            'transition-opacity duration-100 motion-reduce:transition-none pointer-fine:opacity-0'
          )}
        >
          {shared.canReply && (
            <IconButton size={'sm'} fill={'ghost'} tone={'muted'} label={labels.reply} icon={<ReplyGlyph />} onClick={() => shared.onReply(replyTarget)} />
          )}
          {editable && (
            <IconButton
              ref={editButton}
              size={'sm'}
              fill={'ghost'}
              tone={'muted'}
              label={labels.edit}
              icon={<EditGlyph />}
              onClick={() => setDraft(message.text)}
            />
          )}
          {deletable && (
            <IconButton
              size={'sm'}
              fill={'ghost'}
              tone={'destructive'}
              label={labels.delete}
              icon={<DeleteGlyph />}
              onClick={() => shared.onDelete?.(message)}
            />
          )}
        </Stack>
      )}
    </Stack>
  );

}


/* --------
 * A message with its replies
 * -------- */

interface ThreadEntryProps {
  message: ThreadMessage;
  head: 'shown' | 'hidden';
  shared: ThreadMessageShared;
}

/** A message of a group and, under it, its replies, each with its own head and a smaller avatar */
export function ThreadEntry(props: ThreadEntryProps): React.ReactNode {
  const { head, message, shared } = props;
  const replies = sortedReplies(message);

  return (
    <React.Fragment>
      <MessageItem message={message} replyTarget={message} head={head} shared={shared} />

      {replies.length > 0 && (
        <Stack as={'ol'} gap={'xs'} data-slot={'thread-replies'} className={'ms-1 border-s-2 border-border ps-3'}>
          {replies.map((reply) => (
            <Stack as={'li'} key={reply.id} direction={'horizontal'} align={'start'} gap={'sm'} data-slot={'thread-reply'}>
              <Avatar {...identityOf(reply.author)} size={24} decorative className={'mt-1.5 shrink-0'} />
              <Stack gap={0} className={'min-w-0 grow'}>
                <MessageHead author={reply.author} at={reply.createdAt} labels={shared.labels} />
                <MessageItem message={reply} replyTarget={message} head={'shown'} shared={shared} />
              </Stack>
            </Stack>
          ))}
        </Stack>
      )}
    </React.Fragment>
  );
}
