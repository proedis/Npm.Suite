'use client';

import * as React from 'react';

import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { LIST_ITEM, LIST_ITEMS, LIST_PANEL_CHROME } from '../../actions/list-panel/listPanel';

import { Avatar } from '../../display/person/Person';

import { identityOf } from './threadIdentity';
import { insertMention, mentionCandidates, mentionQueryAt } from './threadModel';

import type { MentionQuery, ThreadPerson } from './threadModel';


/* --------
 * Types Definition
 * -------- */

export interface ThreadMentionsOptions {
  /** The text of the field, and how it changes when a person is chosen */
  value: string;
  onValueChange: (value: string) => void;

  /** Who a mention can name: without them, an `@` is text and the field is no combobox */
  people: readonly ThreadPerson[];

  /** The field, focused again with the caret after the token once a person is chosen */
  textareaRef: React.RefObject<HTMLTextAreaElement | null>;

  /** The name of the list: `labels.mentions` */
  label: string;

  /** Where the list opens: above the field or under it */
  side: 'top' | 'bottom';
}

/** The attributes and handlers the field takes from the mentions: a combobox while there are people */
export interface ThreadMentionsFieldProps {
  role?: 'combobox';
  'aria-autocomplete'?: 'list';
  'aria-expanded'?: boolean;
  'aria-controls'?: string;
  'aria-activedescendant'?: string;
  onSelect: (event: React.SyntheticEvent<HTMLTextAreaElement>) => void;
  onBlur: () => void;
}

export interface ThreadMentions {
  /** Spread on the field */
  fieldProps: ThreadMentionsFieldProps;

  /** Reads the mention at the caret: called by the field's `onChange`, with the field */
  read: (element: HTMLTextAreaElement) => void;

  /**
   * The keys of the list while it is open (arrows, Enter or Tab, Esc), and every key while an input method
   * composes a word. `true` when the key was taken, so the field does nothing more with it
   */
  handleKeyDown: (event: React.KeyboardEvent<HTMLTextAreaElement>) => boolean;

  /** Closes the list, after a send */
  close: () => void;

  /** The list, drawn by the field's positioned container, or nothing */
  list: React.ReactNode;
}


/* --------
 * Hook Definition
 * -------- */

/**
 * The `@` of a field of the thread: the composer and the text of a message being changed share it, so a
 * mention is written the same way in both. The list holds up to eight `people` whose name holds what follows
 * the `@`, accents and case aside; the field is a combobox with `aria-activedescendant` while it is open.
 */
export function useThreadMentions(options: ThreadMentionsOptions): ThreadMentions {

  // ----
  // Options Deconstruct
  // ----
  const {
    label,
    onValueChange,
    people,
    side,
    textareaRef,
    value
  } = options;


  // ----
  // Internal State
  // ----

  /** The mention being typed, and the one the person closed with Esc, which stays closed */
  const [ query, setQuery ] = React.useState<MentionQuery | null>(null);
  const [ dismissed, setDismissed ] = React.useState<number | null>(null);
  const [ highlight, setHighlight ] = React.useState({ search: '', index: 0 });

  const listId = React.useId();


  // ----
  // Derived State
  // ----
  const candidates = query && query.start !== dismissed && people.length ? mentionCandidates(people, query.search) : [];
  const open = candidates.length > 0;
  const highlighted = open ? Math.min(highlight.search === query?.search ? highlight.index : 0, candidates.length - 1) : -1;


  // ----
  // Handlers
  // ----
  const read = (element: HTMLTextAreaElement): void => {
    const next = mentionQueryAt(element.value, element.selectionStart);

    setQuery(next);

    if (!next) {
      setDismissed(null);
    }
  };

  const choose = (person: ThreadPerson): void => {
    const element = textareaRef.current;

    if (!query || !element) {
      return;
    }

    const inserted = insertMention(value, query, person);

    onValueChange(inserted.text);
    setQuery(null);

    /** The caret goes after the token once the new value is in the field */
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(inserted.caret, inserted.caret);
    });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): boolean => {
    /** An input method composing a word owns Enter and the arrows: they confirm or move inside the word */
    if (event.nativeEvent.isComposing) {
      return true;
    }

    if (!open) {
      return false;
    }

    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();

      const step = event.key === 'ArrowDown' ? 1 : -1;

      setHighlight({ search: query?.search ?? '', index: (highlighted + step + candidates.length) % candidates.length });
      return true;
    }

    if ((event.key === 'Enter' && !event.metaKey && !event.ctrlKey) || event.key === 'Tab') {
      event.preventDefault();
      choose(candidates[highlighted]);
      return true;
    }

    if (event.key === 'Escape') {
      /** The list closes, and neither the text being changed nor the overlay around the thread */
      event.preventDefault();
      event.stopPropagation();
      setDismissed(query?.start ?? null);
      return true;
    }

    return false;
  };


  // ----
  // Hook Result
  // ----
  const list = open && (
    <Stack
      as={'ul'}
      gap={0}
      id={listId}
      role={'listbox'}
      aria-label={label}
      data-slot={'thread-mention-list'}
      className={cn(
        'absolute inset-x-0 z-popover',
        LIST_PANEL_CHROME,
        LIST_ITEMS,
        side === 'top' ? 'bottom-full mb-1' : 'top-full mt-1'
      )}
    >
      {candidates.map((person, index) => (
        <Stack
          as={'li'}
          key={person.id}
          id={`${listId}-${index}`}
          role={'option'}
          aria-selected={index === highlighted}
          data-slot={'thread-mention-option'}
          data-highlighted={index === highlighted || undefined}
          direction={'horizontal'}
          align={'center'}
          gap={'sm'}
          className={LIST_ITEM}
          onMouseDown={(event) => event.preventDefault()}
          onMouseMove={() => setHighlight({ search: query?.search ?? '', index })}
          onClick={() => choose(person)}
        >
          <Avatar {...identityOf(person)} size={24} decorative />
          <span className={'min-w-0 truncate'}>{person.name}</span>
        </Stack>
      ))}
    </Stack>
  );

  return {
    fieldProps: {
      role                   : people.length ? 'combobox' : undefined,
      'aria-autocomplete'    : people.length ? 'list' : undefined,
      'aria-expanded'        : people.length ? open : undefined,
      'aria-controls'        : open ? listId : undefined,
      'aria-activedescendant': open ? `${listId}-${highlighted}` : undefined,
      onSelect               : (event) => read(event.currentTarget),
      onBlur                 : () => setQuery(null)
    },
    read,
    handleKeyDown,
    close: () => setQuery(null),
    list
  };

}
