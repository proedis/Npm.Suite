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
import { mentionedIds, sortedReplies } from './threadModel';
import { useThreadMentions } from './useThreadMentions';

import type { AttachmentItem } from '../../forms/file-upload/AttachmentList';

import type { ThreadLabels } from './threadLabels';
import type { ThreadMessage, ThreadPerson } from './threadModel';


/* --------
 * Types Definition
 * -------- */

/** What a change of a message hands to `onEdit`, beside the message */
export interface ThreadEditRequest {
  /** The new text, in Markdown, the mentions as their tokens */
  readonly text: string;

  /** The ids of the people the new text mentions, read from it when it is saved, as `onSend` reads them */
  readonly mentionIds: readonly string[];
}

/** What every message of a thread shares: the words, who a mention can name, and what may be done with it */
export interface ThreadMessageShared {
  labels: ThreadLabels;
  people: readonly ThreadPerson[];
  canReply: boolean;
  canEdit: (message: ThreadMessage) => boolean;
  canDelete: (message: ThreadMessage) => boolean;
  onEdit?: (message: ThreadMessage, edit: ThreadEditRequest) => Promise<void>;
  onDelete?: (message: ThreadMessage) => void;
  onReply: (message: ThreadMessage) => void;
  onOpenAttachment?: (item: AttachmentItem, message: ThreadMessage) => void;
  onDownloadAttachment?: (item: AttachmentItem, message: ThreadMessage) => void;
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
 * The text of a message being changed
 * -------- */

interface MessageEditorProps {
  message: ThreadMessage;
  shared: ThreadMessageShared;

  /** The change is over, saved or not: the message is drawn again */
  onLeave: () => void;
}

/** The text of a message in a field, with the `@` of the composer: Ctrl or Cmd and Enter saves, Esc leaves */
function MessageEditor(props: MessageEditorProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const { message, onLeave, shared } = props;
  const { labels } = shared;


  // ----
  // Internal State
  // ----
  const [ draft, setDraft ] = React.useState(message.text);
  const [ saving, setSaving ] = React.useState(false);
  const [ failed, setFailed ] = React.useState(false);

  const textareaRef = React.useRef<HTMLTextAreaElement>(null);


  // ----
  // Internal Hooks
  // ----

  /** The same `@` as the composer, the list opening under the text being changed */
  const mentions = useThreadMentions({
    value        : draft,
    onValueChange: setDraft,
    people       : shared.people,
    textareaRef,
    label        : labels.mentions,
    side         : 'bottom'
  });


  // ----
  // Handlers
  // ----

  /** A chain rather than `try` and `finally`, which the React Compiler does not lower */
  const handleSave = (): void => {
    if (!shared.onEdit || saving) {
      return;
    }

    if (draft.trim() === message.text.trim()) {
      onLeave();
      return;
    }

    setSaving(true);
    setFailed(false);

    /** The ids are read from the text at the save, as the composer reads them at the send */
    shared.onEdit(message, { text: draft.trim(), mentionIds: mentionedIds(draft, shared.people) }).then(
      () => {
        setSaving(false);
        onLeave();
      },
      () => {
        setFailed(true);
        setSaving(false);
      }
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (mentions.handleKeyDown(event)) {
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      onLeave();
    }
    else if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      handleSave();
    }
  };


  // ----
  // Component Render
  // ----
  return (
    <Stack gap={'sm'} data-slot={'thread-message-edit'}>
      <Stack gap={0} data-slot={'thread-message-edit-field'} className={'relative'}>
        <Textarea
          ref={textareaRef}
          aria-label={labels.message}
          value={draft}
          rows={2}
          maxRows={10}
          autoFocus
          disabled={saving}
          invalid={failed}
          {...mentions.fieldProps}
          onChange={(event) => {
            setDraft(event.target.value);
            setFailed(false);
            mentions.read(event.target);
          }}
          onKeyDown={handleKeyDown}
        />

        {mentions.list}
      </Stack>

      {failed && (
        <span role={'alert'} data-slot={'thread-message-edit-error'} className={'text-xs text-destructive'}>{labels.editError}</span>
      )}

      <Stack direction={'horizontal'} justify={'end'} gap={'xs'} data-slot={'thread-message-edit-actions'}>
        <Button size={'sm'} fill={'ghost'} tone={'muted'} onClick={onLeave} disabled={saving}>{labels.cancel}</Button>
        <Button size={'sm'} loading={saving} loadingLabel={labels.saving} onClick={() => handleSave()}>{labels.save}</Button>
      </Stack>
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
  const { labels, onDownloadAttachment: downloadAttachment, onOpenAttachment: openAttachment } = shared;


  // ----
  // Internal State
  // ----
  const [ editing, setEditing ] = React.useState(false);

  /** The edit command takes the focus back when the text being changed leaves, saved or not */
  const editButton = React.useRef<HTMLButtonElement>(null);

  const editable = !!shared.onEdit && shared.canEdit(message);
  const deletable = !!shared.onDelete && shared.canDelete(message);


  // ----
  // Handlers
  // ----
  const leaveEditing = (): void => {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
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
        ? <MessageEditor message={message} shared={shared} onLeave={leaveEditing} />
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
          onOpen={openAttachment === undefined ? undefined : (item) => openAttachment(item, message)}
          onDownload={downloadAttachment === undefined ? undefined : (item) => downloadAttachment(item, message)}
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
              onClick={() => setEditing(true)}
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
