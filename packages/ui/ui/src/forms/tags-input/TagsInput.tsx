'use client';

import * as React from 'react';

import { Input } from '@base-ui/react/input';

import { splitBaseProps } from '../../core/base';
import { bindable } from '../../core/binding';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { ClearGlyph } from '../../internal/glyphs';

import { IconButton } from '../../actions/button/IconButton';
import { LIST_CHIP, LIST_CHIP_REMOVE } from '../../actions/list-panel/listPanel';
import { Tooltip } from '../../actions/tooltip/Tooltip';

import { useFieldControl } from '../field/fieldContext';
import { FieldShell } from '../field-shell/FieldShell';
import { TEXT_CONTROL_TEXT } from '../text-control/textControl';

import type { BaseProps } from '../../core/base';
import type { BoundValue } from '../../core/binding';

import type { TextControlSize } from '../text-control/textControl';


/* --------
 * Types Definition
 * -------- */

export type TagsInputSize = TextControlSize;

export interface TagsInputLabels {
  /** Name and tooltip of the x of a tag: "Remove Large" */
  readonly remove: (tag: string) => string;

  /** Announced when a tag is added: "Large added" */
  readonly added: (tag: string) => string;

  /** Announced when a tag is removed: "Large removed" */
  readonly removed: (tag: string) => string;

  /** Announced when a text is already a tag, which is refused: "Large is already there" */
  readonly duplicate: (tag: string) => string;

  /** Announced when `max` refuses a tag: "At most 50 options" */
  readonly full: (max: number) => string;
}

export interface StrictTagsInputProps extends BaseProps {
  /** The tags, in the order they were added: `[]` while empty */
  value?: readonly string[];
  defaultValue?: readonly string[];

  /** Told with the whole list, after every addition and removal */
  onValueChange?: (tags: string[]) => void;

  /** Tags held at most: past it a text is refused and `labels.full` announced. Without it, no limit */
  max?: number;

  /** `sm` in a filter bar, `md` in forms, `lg` for an empty state. Defaults to `md` */
  size?: TagsInputSize;

  /** The error state. Inside a `Field` with an `error` it is on already */
  invalid?: boolean;

  /** The tags shown, none added or removed */
  readOnly?: boolean;

  /** Inside a disabled `Field` it is on already */
  disabled?: boolean;

  /** Told when the focus leaves the whole field, after the text left in it was added */
  onBlur?: (event: React.FocusEvent<HTMLDivElement>) => void;

  /** The texts announced to a screen reader and the name of the x of a tag: no visible string ships here */
  labels: TagsInputLabels;

  /** The name in a form: one hidden input per tag carries it, never the input being typed in */
  name?: string;

  /** The input, the element a form focuses on an error */
  ref?: React.Ref<HTMLInputElement>;

  /** Classes for the frame, last so they win */
  className?: string;
}

export type TagsInputProps = StrictTagsInputProps & Omit<
  React.ComponentProps<'input'>,
  keyof StrictTagsInputProps | 'children' | 'size' | 'type' | 'onChange' | 'value' | 'defaultValue'
>;


/* --------
 * Constants Definition
 * -------- */

const EMPTY: readonly string[] = [];

const TAG = '[data-slot=tags-input-tag]';

/** The frame grows with the rows of tags: the height of the control is its least */
const FRAME_HEIGHT: Readonly<Record<TagsInputSize, string>> = {
  sm: 'h-auto min-h-control-sm',
  md: 'h-auto min-h-control-md',
  lg: 'h-auto min-h-control-lg'
};

/** What separates two tags in a paste: a comma, a line, a tab from a spreadsheet */
const SEPARATORS = /[,\n\r\t]/;

/** What joins the texts refused and kept in the input: the comma, the one separator a line of text can hold */
const JOINER = ', ';


/* --------
 * Helpers
 * -------- */

function sameTag(a: string, b: string): boolean {
  return a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
}

/**
 * The text input with no name: Base UI gives it the `name` of the `Field` around it, and the half typed
 * text would reach the form beside the hidden inputs that carry the tags
 */
function renderUnnamedInput(props: React.ComponentProps<'input'>): React.ReactElement {
  return <input {...props} name={undefined} />;
}

function countCommas(text: string): number {
  return text.split(',').length - 1;
}

/** The text left in the input: the texts refused, then what was being typed after them */
function leftText(refused: readonly string[], tail = ''): string {
  return [ ...refused, tail.trimStart() ].filter((piece) => piece !== '').join(JOINER);
}


/* --------
 * Component Definition
 * -------- */

function TagsInputBase(props: TagsInputProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    className,
    defaultValue,
    disabled = false,
    invalid = false,
    labels,
    max,
    name,
    onBlur,
    onValueChange,
    readOnly = false,
    ref,
    size = 'md',
    value,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Internal Hooks
  // ----
  const field = useFieldControl();

  const frameRef = React.useRef<HTMLDivElement>(null);


  // ----
  // Internal State
  // ----
  const [ ownTags, setOwnTags ] = React.useState<readonly string[]>(defaultValue ?? EMPTY);
  const [ text, setText ] = React.useState('');
  const [ duplicateOf, setDuplicateOf ] = React.useState<string | null>(null);

  /* A message said twice in a row is still announced: the space after it changes the text of the region */
  const [ announcement, setAnnouncement ] = React.useState({ message: '', count: 0 });


  // ----
  // Derived State
  // ----
  const tags = value ?? ownTags;
  const isDisabled = disabled || field.disabled;
  const isInvalid = invalid || field.invalid;
  const inert = isDisabled || readOnly;
  const full = max !== undefined && tags.length >= max;


  // ----
  // Handlers
  // ----
  const announce = (message: string): void => {
    setAnnouncement((current) => ({ message, count: current.count + 1 }));
  };

  const change = (next: string[]): void => {
    setOwnTags(next);
    onValueChange?.(next);
  };

  /** The element of a tag, by its position, or the input past the last one */
  const focusAt = (index: number): void => {
    window.setTimeout(() => {
      const frame = frameRef.current;
      const chips = frame ? Array.from(frame.querySelectorAll<HTMLElement>(TAG)) : [];
      const target = chips[index] ?? frame?.querySelector<HTMLElement>('[data-field-control]');

      target?.focus();
    }, 0);
  };

  /**
   * Adds the texts it is given, in order: trimmed, the empty ones skipped, a duplicate or a text past
   * `max` refused. Returns every refused text, in order, to keep in the input: nothing typed is lost
   */
  const add = (texts: readonly string[]): string[] => {
    const next = [ ...tags ];
    const said: string[] = [];
    const refused: string[] = [];
    let saidFull = false;

    for (const raw of texts) {
      const tag = raw.trim();

      if (tag === '') {
        continue;
      }

      const existing = next.find((current) => sameTag(current, tag));

      if (existing !== undefined) {
        setDuplicateOf(existing);
        said.push(labels.duplicate(existing));
        refused.push(tag);
        continue;
      }

      /* Past `max` every text is kept, and the limit said once */
      if (max !== undefined && next.length >= max) {
        if (!saidFull) {
          said.push(labels.full(max));
          saidFull = true;
        }

        refused.push(tag);
        continue;
      }

      next.push(tag);
      said.push(labels.added(tag));
    }

    if (next.length !== tags.length) {
      change(next);
    }

    if (said.length > 0) {
      announce(said.join('. '));
    }

    return refused;
  };

  const remove = (index: number, focusAfter: number): void => {
    const tag = tags[index];

    if (tag === undefined) {
      return;
    }

    change(tags.filter((_, position) => position !== index));
    setDuplicateOf(null);
    announce(labels.removed(tag));
    focusAt(focusAfter);
  };

  /*
   * A comma typed, or one a phone keyboard inserts without a key event, closes the tags before it. Only a
   * new comma does: editing the texts refused before, kept with their commas, adds nothing until one is typed
   */
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const typed = event.currentTarget.value;
    const composing = event.nativeEvent instanceof InputEvent && event.nativeEvent.isComposing;

    setDuplicateOf(null);

    if (composing || countCommas(typed) <= countCommas(text)) {
      setText(typed);
      return;
    }

    const pieces = typed.split(',');
    const last = pieces.pop() ?? '';

    setText(leftText(add(pieces), last));
  };

  /* A paste of several lines or a list with commas becomes as many tags, the text around the caret with them */
  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>): void => {
    rest.onPaste?.(event);

    const pasted = event.clipboardData.getData('text');

    if (event.defaultPrevented || !SEPARATORS.test(pasted)) {
      return;
    }

    event.preventDefault();

    const input = event.currentTarget;
    const start = input.selectionStart ?? text.length;
    const end = input.selectionEnd ?? start;

    setText(leftText(add(`${text.slice(0, start)}${pasted}${text.slice(end)}`.split(SEPARATORS))));
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>): void => {
    rest.onKeyDown?.(event);

    if (event.defaultPrevented || event.nativeEvent.isComposing) {
      return;
    }

    const input = event.currentTarget;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;

    /* With text, Enter adds it; an empty Enter is left to the form, which submits */
    if (event.key === 'Enter' && text.trim() !== '') {
      event.preventDefault();
      setText(leftText(add(text.split(SEPARATORS))));
      return;
    }

    /* Into the tags from the start of the input: the first Backspace selects the last tag, the second removes it */
    if (tags.length > 0 && atStart && (event.key === 'Backspace' || event.key === 'ArrowLeft')) {
      event.preventDefault();
      focusAt(tags.length - 1);
    }
  };

  const handleTagKeyDown = (event: React.KeyboardEvent<HTMLElement>, index: number): void => {
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        focusAt(Math.max(0, index - 1));
        break;
      case 'ArrowRight':
        event.preventDefault();
        focusAt(index + 1);
        break;
      case 'Home':
        event.preventDefault();
        focusAt(0);
        break;
      case 'End':
        event.preventDefault();
        focusAt(tags.length);
        break;
      case 'Backspace':
        event.preventDefault();
        remove(index, index === 0 ? 0 : index - 1);
        break;
      case 'Delete':
        event.preventDefault();
        remove(index, index);
        break;
      default:
        break;
    }
  };

  /* Moving between a tag and the input is not leaving: the text left is added, and the form told, once */
  const handleBlur = (event: React.FocusEvent<HTMLDivElement>): void => {
    const next = event.relatedTarget;

    if (next instanceof Node && event.currentTarget.contains(next)) {
      return;
    }

    if (!inert && text.trim() !== '') {
      setText(leftText(add(text.split(SEPARATORS))));
    }

    onBlur?.(event);
  };


  // ----
  // Component Render
  // ----
  return (
    <FieldShell
      ref={frameRef}
      data-slot={'tags-input'}
      data-full={full || undefined}
      size={size}
      invalid={isInvalid}
      readOnly={readOnly}
      disabled={isDisabled}
      onBlur={handleBlur}
      className={cn('cursor-text', FRAME_HEIGHT[size], baseClasses, className)}
    >
      <Stack
        data-slot={'tags-input-row'}
        direction={'horizontal'}
        wrap
        align={'center'}
        gap={1}
        className={'min-w-0 flex-1 py-1'}
      >
        {tags.length > 0 && (
          <Stack as={'ul'} data-slot={'tags-input-tags'} gap={0} className={'contents'}>
            {tags.map((tag, index) => (
              <Stack
                as={'li'}
                key={tag}
                data-slot={'tags-input-tag'}
                data-duplicate={duplicateOf === tag || undefined}
                tabIndex={inert ? undefined : -1}
                inline
                direction={'horizontal'}
                align={'center'}
                gap={0.5}
                className={cn(
                  LIST_CHIP,
                  'max-w-full outline-none transition-colors duration-100 motion-reduce:transition-none',
                  'focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring',
                  'data-duplicate:bg-warning-soft data-duplicate:text-warning-soft-foreground',
                  inert && 'pe-1.5'
                )}
                onKeyDown={inert ? undefined : (event) => handleTagKeyDown(event, index)}
              >
                <Tooltip content={tag} truncatedOnly align={'start'}>
                  <span data-truncate={''} className={'min-w-0 truncate'}>{tag}</span>
                </Tooltip>

                {!inert && (
                  <IconButton
                    label={labels.remove(tag)}
                    icon={<ClearGlyph />}
                    tabIndex={-1}
                    size={'sm'}
                    data-slot={'tags-input-tag-remove'}
                    className={LIST_CHIP_REMOVE}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => remove(index, index)}
                  />
                )}
              </Stack>
            ))}
          </Stack>
        )}

        {/* Base UI's Input, the control of the field: the label, the description and the message are tied to it */}
        <Input
          autoComplete={'off'}
          {...rest}
          ref={ref}
          type={'text'}
          value={text}
          disabled={isDisabled}
          readOnly={readOnly}
          aria-required={field.required || undefined}
          aria-invalid={isInvalid || undefined}
          data-slot={'tags-input-input'}
          data-field-control={''}
          onChange={handleChange}
          onPaste={handlePaste}
          onKeyDown={handleInputKeyDown}
          className={cn('h-lh min-w-16 flex-1 bg-transparent outline-none', TEXT_CONTROL_TEXT)}
          render={renderUnnamedInput}
        />
      </Stack>

      {/* The value in a form: one hidden input per tag, as in a MultiSelect, never the text being typed */}
      {name && tags.map((tag) => <input key={tag} type={'hidden'} name={name} value={tag} />)}

      <span data-slot={'tags-input-status'} role={'status'} className={'sr-only'}>
        {announcement.message === '' ? '' : `${announcement.message}${announcement.count % 2 === 0 ? ' ' : ''}`}
      </span>
    </FieldShell>
  );

}

TagsInputBase.displayName = 'TagsInput';


/**
 * A list of short texts written one by one, each a tag with its x: the options of a field, the
 * keywords of a record, the addresses of a list.
 *
 * ```tsx
 * <Field label={'Options'} hint={'Enter or a comma adds an option'}>
 *   <TagsInput value={options} onValueChange={setOptions} max={50} labels={tagsLabels} />
 * </Field>
 * ```
 *
 * The value is a `string[]`, in the order the tags were added, `[]` while empty. A tag is trimmed, an
 * empty one never added, a duplicate refused whatever its case: the text stays in the input, the tag it
 * repeats is marked, and a screen reader hears why. `max` refuses past it the same way.
 *
 * Enter and the comma add the text; a paste with commas, lines or tabs adds a tag for each, at the caret;
 * leaving the field adds what was left in it, so nothing typed is lost. Every text refused stays in the
 * input, joined by commas, and editing it adds nothing until a comma, Enter or a blur. An empty Enter is
 * left to the form. The tags wrap and the frame grows with them: they are being edited, so all of them
 * are in view.
 *
 * In a form, `name` goes to one hidden input per tag; the text input is never submitted.
 *
 * From the keyboard: Backspace or ← at the start of the input moves to the last tag, the arrows, Home
 * and End move between the tags and back to the input, Backspace and Delete remove the tag in focus.
 * The x of a tag is for the pointer. Every change is announced through `labels`. `onBlur` runs once,
 * when the focus leaves the whole field.
 *
 * Bound as `options`, with `[]` as the empty value: a schema with `.min(1)` makes it required.
 *
 * Needs `@base-ui/react`, an optional peer of this package, for the x and its tooltip.
 *
 * Slots: `tags-input` (the frame, with `data-size`, `data-full`, `data-invalid`, `data-status`,
 * `data-readonly`, `data-disabled`), `tags-input-row`, `tags-input-tags`, `tags-input-tag` (with
 * `data-duplicate`), `tags-input-tag-remove`, `tags-input-input`, `tags-input-status`.
 */
export const TagsInput = bindable(TagsInputBase, {
  kind: 'options',
  bind: (field: BoundValue<string[]>) => ({
    name         : field.name,
    ref          : field.ref,
    value        : field.value ?? EMPTY,
    onValueChange: field.onChange,
    onBlur       : field.onBlur
  })
});
