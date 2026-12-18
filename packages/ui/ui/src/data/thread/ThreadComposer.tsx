'use client';

import * as React from 'react';

import { useAnnouncer } from '@proedis/react';

import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { ClearGlyph } from '../../internal/glyphs';

import { IconButton } from '../../actions/button/IconButton';

import { FileRow, FileThumbnail } from '../../forms/file-upload/FileRow';
import { guardDocumentDrop, validateFiles } from '../../forms/file-upload/fileRules';
import { Textarea } from '../../forms/textarea/Textarea';

import { AttachGlyph, SendGlyph } from './threadGlyphs';
import { mentionedIds } from './threadModel';
import { useThreadMentions } from './useThreadMentions';

import type { FileEntry, FileLimits } from '../../forms/file-upload/fileRules';

import type { ThreadLabels } from './threadLabels';
import type { ThreadMessage, ThreadPerson } from './threadModel';


/* --------
 * Types Definition
 * -------- */

/** What the composer hands to `onSend` */
export interface ThreadSendRequest {
  /** The text as typed, in Markdown, the mentions as their tokens */
  readonly text: string;

  /** The ids of the people the text mentions, read from the text when it is sent */
  readonly mentionIds: readonly string[];

  /** The files chosen and accepted by the limits */
  readonly files: readonly File[];

  /** The message answered, or `null` */
  readonly replyTo: ThreadMessage | null;
}

interface ThreadComposerProps {
  labels: ThreadLabels;
  people: readonly ThreadPerson[];
  onSend: (request: ThreadSendRequest) => Promise<void>;
  replyTo: ThreadMessage | null;
  onCancelReply: () => void;
  allowFiles: boolean;
  limits: FileLimits;
  disabled: boolean;

  /** Where the list of a mention opens: above the field when the composer is under the thread */
  listSide: 'top' | 'bottom';

  /** Called once a message was handed to `onSend` and accepted, so the thread brings it into view */
  onSent: () => void;

  textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}


/* --------
 * Component Definition
 * -------- */

export function ThreadComposer(props: ThreadComposerProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    allowFiles,
    disabled,
    labels,
    limits,
    listSide,
    onCancelReply,
    onSend,
    onSent,
    people,
    replyTo,
    textareaRef
  } = props;


  // ----
  // Internal State
  // ----
  const [ text, setText ] = React.useState('');
  const [ files, setFiles ] = React.useState<FileEntry[]>([]);
  const [ sending, setSending ] = React.useState(false);
  const [ failed, setFailed ] = React.useState(false);
  const [ dragging, setDragging ] = React.useState(false);
  const [ announcement, announce ] = useAnnouncer();

  const inputRef = React.useRef<HTMLInputElement>(null);

  const errorId = React.useId();


  // ----
  // Internal Hooks
  // ----
  const mentions = useThreadMentions({
    value        : text,
    onValueChange: setText,
    people,
    textareaRef,
    label        : labels.mentions,
    side         : listSide
  });


  // ----
  // Derived State
  // ----
  const ready = files.filter((entry) => entry.status === 'ready');
  const canSend = !disabled && !sending && (text.trim().length > 0 || ready.length > 0);


  // ----
  // Effects
  // ----

  /** A file dropped beside the composer does not make the browser open it in place of the application */
  React.useEffect(() => (allowFiles ? guardDocumentDrop() : undefined), [ allowFiles ]);


  // ----
  // Handlers
  // ----

  /** Checked against the files already waiting, and announced as `FileUpload` announces them */
  const addFiles = (incoming: readonly File[]): void => {
    if (!incoming.length) {
      return;
    }

    const entries = validateFiles(incoming, files, limits);
    const rejected = entries.filter((entry) => entry.status === 'rejected').length;

    setFiles([ ...files, ...entries ]);
    announce(labels.added(entries.length - rejected, rejected));
  };

  /** A chain rather than `try` and `finally`, which the React Compiler does not lower */
  const send = (): void => {
    if (!canSend) {
      return;
    }

    setSending(true);
    setFailed(false);

    onSend({
      text      : text.trim(),
      mentionIds: mentionedIds(text, people),
      files     : ready.map((entry) => entry.file),
      replyTo
    }).then(
      () => {
        setText('');
        setFiles([]);
        mentions.close();
        setSending(false);
        onSent();
      },
      () => {
        setFailed(true);
        setSending(false);
      }
    );
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (mentions.handleKeyDown(event)) {
      return;
    }

    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      send();
    }
  };

  const handleDragOver = (event: React.DragEvent): void => {
    if (!allowFiles || disabled || !event.dataTransfer.types.includes('Files')) {
      return;
    }

    event.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent): void => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setDragging(false);
    }
  };

  const handleDrop = (event: React.DragEvent): void => {
    if (!allowFiles || disabled || !event.dataTransfer.types.includes('Files')) {
      return;
    }

    event.preventDefault();
    setDragging(false);
    addFiles([ ...event.dataTransfer.files ]);
  };


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={'xs'}
      data-slot={'thread-composer'}
      data-dragging={dragging || undefined}
      data-sending={sending || undefined}
      data-disabled={disabled || undefined}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative rounded-lg border border-transparent p-1',
        'data-dragging:border-dashed data-dragging:border-primary data-dragging:bg-primary-soft'
      )}
    >
      {replyTo && (
        <Stack
          direction={'horizontal'}
          align={'center'}
          gap={'xs'}
          data-slot={'thread-composer-reply'}
          className={'rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground'}
        >
          <span className={'min-w-0 grow truncate'}>{labels.replyingTo(replyTo.author.name)}</span>
          <IconButton size={'sm'} fill={'ghost'} tone={'muted'} label={labels.cancelReply} icon={<ClearGlyph />} onClick={onCancelReply} />
        </Stack>
      )}

      <Stack gap={0} data-slot={'thread-composer-field'} className={'relative'}>
        <Textarea
          ref={textareaRef}
          data-slot={'thread-composer-input'}
          aria-label={labels.message}
          placeholder={labels.placeholder}
          value={text}
          rows={2}
          maxRows={10}
          disabled={disabled}
          readOnly={sending}
          invalid={failed}
          {...mentions.fieldProps}
          aria-describedby={failed ? errorId : undefined}
          onChange={(event) => {
            setText(event.target.value);
            setFailed(false);
            mentions.read(event.target);
          }}
          onKeyDown={handleKeyDown}
        />

        {mentions.list}
      </Stack>

      {files.length > 0 && (
        <Stack as={'ul'} gap={0} data-slot={'thread-composer-files'} className={'rounded-md border border-border'}>
          {files.map((entry) => (
            <FileRow
              key={entry.id}
              slot={'thread-composer-file'}
              thumbnail={<FileThumbnail file={entry.file} />}
              name={entry.file.name}
              nameText={entry.file.name}
              rejected={entry.status === 'rejected'}
              detail={entry.rejection ? labels.rejection(entry.rejection) : labels.formatSize(entry.file.size)}
              actions={(
                <IconButton
                  size={'sm'}
                  fill={'ghost'}
                  tone={'muted'}
                  label={labels.remove(entry.file.name, entry.duplicateIndex)}
                  icon={<ClearGlyph />}
                  disabled={sending}
                  onClick={() => setFiles((current) => current.filter((item) => item.id !== entry.id))}
                />
              )}
            />
          ))}
        </Stack>
      )}

      <span role={'status'} data-slot={'thread-composer-status'} className={'sr-only'}>{announcement}</span>

      {failed && (
        <span id={errorId} role={'alert'} data-slot={'thread-composer-error'} className={'px-1 text-xs text-destructive'}>{labels.sendError}</span>
      )}

      <Stack direction={'horizontal'} align={'center'} gap={'xs'} data-slot={'thread-composer-actions'}>
        {allowFiles && (
          <React.Fragment>
            <input
              ref={inputRef}
              type={'file'}
              multiple={limits.maxFiles !== 1}
              accept={limits.accept}
              hidden
              tabIndex={-1}
              onChange={(event) => {
                addFiles([ ...(event.target.files ?? []) ]);
                event.target.value = '';
              }}
            />
            <IconButton
              size={'sm'}
              fill={'ghost'}
              tone={'muted'}
              label={labels.attach}
              icon={<AttachGlyph />}
              disabled={disabled || sending}
              onClick={() => inputRef.current?.click()}
            />
          </React.Fragment>
        )}

        <IconButton
          size={'sm'}
          label={labels.send}
          icon={<SendGlyph />}
          loading={sending}
          loadingLabel={labels.sending}
          disabled={!canSend && !sending}
          onClick={() => send()}
          className={'ms-auto'}
        />
      </Stack>
    </Stack>
  );

}
