'use client';

import * as React from 'react';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Skeleton } from '../../primitives/Skeleton';
import { VisuallyHidden } from '../../primitives/VisuallyHidden';

import { Avatar } from '../../display/person/Person';

import { ThreadComposer } from './ThreadComposer';
import { identityOf } from './threadIdentity';
import { MessageHead, ThreadEntry } from './ThreadMessageView';
import { groupMessages } from './threadModel';

import type { BaseProps } from '../../core/base';

import type { AttachmentItem } from '../../forms/file-upload/AttachmentList';
import type { FileLimits } from '../../forms/file-upload/fileRules';

import type { ThreadSendRequest } from './ThreadComposer';
import type { ThreadLabels } from './threadLabels';
import type { ThreadEditRequest, ThreadMessageShared } from './ThreadMessageView';
import type { ThreadMessage, ThreadPerson } from './threadModel';


/* --------
 * Types Definition
 * -------- */

/** Where the composer sits: under the thread, the oldest message first, or over it, the newest first */
export type ThreadComposerPosition = 'bottom' | 'top';

export interface StrictThreadProps extends BaseProps, FileLimits {
  /** The messages, top level, each with its replies. Sorted here by `createdAt`, so their order does not matter */
  messages: readonly ThreadMessage[];

  /** Every word of the thread, the formats of its dates included */
  labels: ThreadLabels;

  /**
   * Sends a message. Resolved, the composer empties; rejected, it keeps the text and shows `labels.sendError`.
   * Without it there is no composer and no reply: a thread to read
   */
  onSend?: (request: ThreadSendRequest) => Promise<void>;

  /** Defaults to `bottom`, under the messages, the oldest first. `top` puts it over them, the newest first */
  composer?: ThreadComposerPosition;

  /** Who a mention can name: `@` in the composer and in a message being changed opens them. Without them, an `@` is text */
  people?: readonly ThreadPerson[];

  /** Shows the reply command on every message, when there is a composer. Defaults to `true` */
  canReply?: boolean;

  /**
   * Changes the text of a message, with the ids of the people the new text mentions, read from it at the save.
   * A rejection keeps the text being changed and shows `labels.editError`
   */
  onEdit?: (message: ThreadMessage, edit: ThreadEditRequest) => Promise<void>;

  /** Which messages the person may change, their own. Defaults to every one, when `onEdit` is given */
  canEdit?: (message: ThreadMessage) => boolean;

  /** Removes a message: the confirmation is the caller's */
  onDelete?: (message: ThreadMessage) => void;

  /** Which messages the person may remove. Defaults to every one, when `onDelete` is given */
  canDelete?: (message: ThreadMessage) => boolean;

  /** The clip and the drop of files on the composer, within `accept`, `maxSize` and `maxFiles` */
  allowFiles?: boolean;

  /** Opens an attachment of a message, with the token of the application. Left out, its name is plain text */
  onOpenAttachment?: (item: AttachmentItem, message: ThreadMessage) => void;

  /** Downloads an attachment of a message. Left out, no download button */
  onDownloadAttachment?: (item: AttachmentItem, message: ThreadMessage) => void;

  /** Shown in place of the messages when there are none */
  empty?: React.ReactNode;

  /**
   * Nothing can be written: the composer cannot be used and no message shows reply, edit or delete. The
   * messages can still be read
   */
  disabled?: boolean;

  className?: string;
}

/** The thread is a region named by its type: "Comments", "Notes of round 14" */
export type ThreadNameProps =
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string };

/** While the messages are read, three of skeleton stand in their place and `loadingLabel` is announced */
export type ThreadLoadingProps =
  | { loading?: false; loadingLabel?: string }
  | { loading: boolean; loadingLabel: string };

export type ThreadProps = StrictThreadProps & ThreadNameProps & ThreadLoadingProps & Omit<
  React.ComponentProps<'section'>,
  keyof StrictThreadProps | 'aria-label' | 'aria-labelledby' | 'children'
>;


/* --------
 * Constants Definition
 * -------- */

const SKELETON_GROUPS = 3;

const ALWAYS = (): boolean => true;

const NO_PEOPLE: readonly ThreadPerson[] = [];


/* --------
 * Helpers
 * -------- */

/** Every id of the messages, replies included: a message is new when its id was not here before it was sent */
function messageIds(messages: readonly ThreadMessage[]): Set<string> {
  const ids = new Set<string>();

  messages.forEach((message) => {
    ids.add(message.id);
    message.replies?.forEach((reply) => ids.add(reply.id));
  });

  return ids;
}


function SkeletonGroup(): React.ReactNode {
  return (
    <Stack direction={'horizontal'} align={'start'} gap={'sm'} data-slot={'thread-skeleton'}>
      <Skeleton shape={'block'} className={'size-8 shrink-0 rounded-full'} />
      <Stack gap={'xs'} className={'min-w-0 grow'}>
        <Skeleton size={'sm'} className={'w-1/4'} />
        <Skeleton size={'sm'} lines={2} />
      </Stack>
    </Stack>
  );
}


/* --------
 * Component Definition
 * -------- */

/**
 * The messages of a record, written by the people who work on it, with the composer that adds one.
 *
 * ```tsx
 * <Thread
 *   aria-label={'Comments'}
 *   messages={comments}
 *   people={team}
 *   onSend={({ text, mentionIds, files, replyTo }) => send.mutateAsync({ … })}
 *   onEdit={(message, { text, mentionIds }) => edit.mutateAsync({ id: message.id, text, mentionIds })}
 *   canEdit={(message) => message.author.id === me.id}
 *   onDelete={confirmDelete}
 *   canDelete={(message) => message.author.id === me.id}
 *   allowFiles
 *   maxSize={10 * 1024 * 1024}
 *   onOpenAttachment={open}
 *   onDownloadAttachment={download}
 *   labels={labels}
 * />
 * ```
 *
 * The messages fall into days, and into groups under the name of their author: one author, close in time
 * (30 minutes), with no files before. Their text is `Markdown`, the mentions drawn. Replies hang one level
 * under the message they answer, oldest first. The commands of a message (reply, edit, delete) stand on its
 * corner under the pointer or the focus, always on a touch screen; editing happens in place, with the same `@`,
 * Ctrl or Cmd and Enter saving, Esc leaving. `disabled` takes every command away. The composer writes in
 * Markdown: Enter is a new line, Ctrl or Cmd and Enter
 * sends, `@` opens the people a mention can name (arrows, Enter or Tab, Esc). Files come from the clip or by
 * dropping them on the composer, checked against the limits as in `FileUpload`. A message sent is brought
 * into view once it is among the messages. Loading the messages and their realtime updates are the caller's.
 *
 * Parts with a slot: `thread` (with `data-composer`, `data-loading`, `data-disabled`), `thread-list`,
 * `thread-day`, `thread-day-separator`, `thread-day-label`, `thread-day-rule`, `thread-group`,
 * `thread-message-head`, `thread-message-author`, `thread-message-time`, `thread-message` (`data-editing`,
 * `data-edited`), `thread-message-edit`, `thread-message-edit-field`, `thread-message-edit-error`,
 * `thread-message-edit-actions`, `thread-message-edited`, `thread-message-actions`, `thread-replies`,
 * `thread-reply`, `thread-empty`, `thread-skeleton`, `thread-composer` (`data-dragging`, `data-sending`,
 * `data-disabled`), `thread-composer-reply`, `thread-composer-field`, `thread-composer-input`,
 * `thread-mention-list`, `thread-mention-option` (`data-highlighted`), the same two under a message being
 * changed, `thread-composer-files`,
 * `thread-composer-file` (`data-rejected`), `thread-composer-error`, `thread-composer-actions`, `thread-composer-status`.
 * The attachments of a message keep the slots of `AttachmentList`.
 */
export function Thread(props: ThreadProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    accept,
    allowFiles = false,
    canDelete = ALWAYS,
    canEdit = ALWAYS,
    canReply = true,
    className,
    composer = 'bottom',
    disabled = false,
    empty,
    labels,
    loading = false,
    loadingLabel,
    maxFiles,
    maxSize,
    messages,
    onDelete,
    onDownloadAttachment,
    onEdit,
    onOpenAttachment,
    onSend,
    people = NO_PEOPLE,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal State
  // ----
  const [ replyTo, setReplyTo ] = React.useState<ThreadMessage | null>(null);

  const listRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  /** The ids there were when a message was sent: the first id that is not among them is the message to show */
  const sentFrom = React.useRef<Set<string> | null>(null);

  const dayId = React.useId();


  // ----
  // Handlers
  // ----

  /**
   * Brings the first message that was not there before the send into view, once it is in the DOM. Kept as a
   * callback by hand: the effect below runs it again when the messages change, and its identity says when
   */
  const revealSent = React.useCallback((): boolean => {
    const before = sentFrom.current;
    const list = listRef.current;

    if (!before || !list) {
      return false;
    }

    const added = [ ...messageIds(messages) ].find((id) => !before.has(id));
    const element = added ? list.querySelector(`[data-message="${CSS.escape(added)}"]`) : null;

    if (!element) {
      return false;
    }

    sentFrom.current = null;
    element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

    return true;
  }, [ messages ]);

  const handleSend = (request: ThreadSendRequest): Promise<void> => {
    sentFrom.current = messageIds(messages);

    return (onSend ? onSend(request) : Promise.resolve()).catch((error: unknown) => {
      sentFrom.current = null;
      throw error;
    });
  };

  const handleSent = (): void => {
    setReplyTo(null);
    requestAnimationFrame(() => revealSent());
  };

  const handleReply = (message: ThreadMessage): void => {
    setReplyTo(message);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };


  // ----
  // Effects
  // ----

  /** A message that arrives after its send resolved is shown when it arrives */
  React.useEffect(() => {
    revealSent();
  }, [ revealSent ]);


  // ----
  // Component Render
  // ----
  /** Disabled, nothing is written: no reply, no change, no removal */
  const shared: ThreadMessageShared = {
    labels,
    people,
    canReply: !!onSend && canReply && !disabled,
    canEdit,
    canDelete,
    onEdit  : disabled ? undefined : onEdit,
    onDelete: disabled ? undefined : onDelete,
    onReply : handleReply,
    onOpenAttachment,
    onDownloadAttachment
  };

  const days = groupMessages(messages, composer === 'bottom');

  const composerElement = onSend && (
    <ThreadComposer
      labels={labels}
      people={people}
      onSend={handleSend}
      replyTo={replyTo}
      onCancelReply={() => setReplyTo(null)}
      allowFiles={allowFiles}
      limits={{ accept, maxFiles, maxSize }}
      disabled={disabled}
      listSide={composer === 'bottom' ? 'top' : 'bottom'}
      onSent={handleSent}
      textareaRef={textareaRef}
    />
  );

  let body: React.ReactNode;

  if (loading) {
    body = (
      <Stack gap={'md'} role={'status'} aria-busy data-slot={'thread-list'} data-loading>
        <VisuallyHidden>{loadingLabel}</VisuallyHidden>
        {Array.from({ length: SKELETON_GROUPS }, (_, index) => <SkeletonGroup key={index} />)}
      </Stack>
    );
  }
  else if (!messages.length) {
    body = empty !== undefined && <Stack gap={0} data-slot={'thread-empty'}>{empty}</Stack>;
  }
  else {
    body = (
      <Stack ref={listRef} role={'log'} gap={'md'} data-slot={'thread-list'}>
        {days.map((day) => (
          <Stack as={'section'} key={day.key} gap={'sm'} data-slot={'thread-day'} aria-labelledby={`${dayId}-${day.key}`}>
            <Stack direction={'horizontal'} align={'center'} gap={'sm'} data-slot={'thread-day-separator'}>
              <span aria-hidden={'true'} data-slot={'thread-day-rule'} className={'h-px grow bg-border'} />
              <h3 id={`${dayId}-${day.key}`} data-slot={'thread-day-label'} className={'shrink-0 text-xs font-medium text-muted-foreground'}>
                {labels.day(day.at)}
              </h3>
              <span aria-hidden={'true'} data-slot={'thread-day-rule'} className={'h-px grow bg-border'} />
            </Stack>

            {day.groups.map((group) => (
              <Stack key={group.key} direction={'horizontal'} align={'start'} gap={'sm'} data-slot={'thread-group'}>
                <Avatar {...identityOf(group.author)} size={32} decorative className={'mt-1 shrink-0'} />
                <Stack gap={0} className={'min-w-0 grow'}>
                  <MessageHead author={group.author} at={group.messages[0].createdAt} labels={labels} />
                  {group.messages.map((message, index) => (
                    <ThreadEntry key={message.id} message={message} head={index === 0 ? 'shown' : 'hidden'} shared={shared} />
                  ))}
                </Stack>
              </Stack>
            ))}
          </Stack>
        ))}
      </Stack>
    );
  }

  return (
    <Stack
      as={'section'}
      gap={'md'}
      data-slot={'thread'}
      data-composer={onSend ? composer : undefined}
      data-loading={loading || undefined}
      data-disabled={disabled || undefined}
      className={cn('min-w-0', baseClasses, className)}
      {...rest}
    >
      {composer === 'top' && composerElement}
      {body}
      {composer === 'bottom' && composerElement}
    </Stack>
  );

}

Thread.displayName = 'Thread';
