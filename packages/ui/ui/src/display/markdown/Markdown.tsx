import * as React from 'react';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { splitBaseProps } from '../../core/base';
import { cn } from '../../core/cn';

import { Stack } from '../../layout/Stack';

import { Divider } from '../../primitives/Divider';

import { CheckGlyph } from '../../internal/glyphs';

import { remarkFootnotesAsText } from './footnotes';
import { remarkMentions } from './mentions';

import type { Components } from 'react-markdown';

import type { BaseProps } from '../../core/base';


/* --------
 * Types Definition
 * -------- */

export type MarkdownSize = 'sm' | 'md';

export interface StrictMarkdownProps extends BaseProps {
  /** The text, in Markdown with the extensions of GitHub (tables, task lists, strikethrough, bare links) */
  children: string | null | undefined;

  /**
   * Draws the mentions of the text, `@` and a name whose words are joined by the word joiner
   * (`mentionToken('Mario Rossi')`), in the primary colour, the joiner shown as a space. Defaults to `false`
   */
  mentions?: boolean;

  /** The size of the body: `sm` for a message, `md` for a page. Defaults to `md` */
  size?: MarkdownSize;

  className?: string;
}

export type MarkdownProps = StrictMarkdownProps & Omit<React.ComponentProps<'div'>, keyof StrictMarkdownProps>;


/* --------
 * Constants Definition
 * -------- */

const DEFAULT_VARIANTS = {
  size: 'md'
} as const;

/** The six steps of the headings, from `#` to `######` */
type HeadingSteps = readonly [ string, string, string, string, string, string ];

/**
 * The body of each size and its headings, keyed by the same size so a message never holds a heading larger
 * than a page's: at `sm` the first two are a step above the body and the others its size, the weight alone
 * telling them from the text
 */
const SIZE: Readonly<Record<MarkdownSize, { body: string; headings: HeadingSteps }>> = {
  sm: {
    body    : 'text-sm',
    headings: [ 'text-base', 'text-base', 'text-sm', 'text-sm', 'text-sm', 'text-sm' ]
  },
  md: {
    body    : 'text-base',
    headings: [ 'text-xl', 'text-lg', 'text-base', 'text-base', 'text-base', 'text-base' ]
  }
};

/** Plugins as constants, so the parser is not handed a new array at every render */
const PLUGINS = [ remarkGfm, remarkFootnotesAsText ];

const PLUGINS_WITH_MENTIONS = [ remarkGfm, remarkFootnotesAsText, remarkMentions ];

/** An address on the web leaves the application, in a new tab. A path, `mailto:` and `tel:` stay */
const EXTERNAL = /^https?:/i;

const HEADING = 'font-semibold text-foreground text-balance';

const LIST = 'ps-6 marker:text-muted-foreground';

const CELL = 'border border-border px-3 py-1.5 text-start align-top';

/**
 * Every element Markdown writes but the headings, drawn in the look of the package. Each one drops `node`,
 * the tree react-markdown hands to a component, which is no attribute of the DOM
 */
const BLOCKS: Components = {
  p: ({ node, ...props }) => <p data-slot={'markdown-paragraph'} {...props} />,

  /** An address react-markdown dropped (`javascript:`) arrives empty: its text stays, as text */
  a: ({ node, href, ...props }) => (!href ? <span data-slot={'markdown-link'} data-dropped>{props.children}</span> : (
    <a
      data-slot={'markdown-link'}
      data-external={EXTERNAL.test(href) || undefined}
      href={href}
      {...(EXTERNAL.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={cn(
        'rounded-sm font-medium text-primary underline underline-offset-2 hover:decoration-2',
        'outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring'
      )}
      {...props}
    />
  )),

  strong: ({ node, ...props }) => <strong data-slot={'markdown-strong'} className={'font-semibold'} {...props} />,

  em: ({ node, ...props }) => <em data-slot={'markdown-emphasis'} className={'italic'} {...props} />,

  del: ({ node, ...props }) => <del data-slot={'markdown-strikethrough'} className={'text-muted-foreground'} {...props} />,

  ul: ({ node, className, ...props }) => (
    <Stack
      as={'ul'}
      gap={'xs'}
      data-slot={'markdown-list'}
      data-ordered={false}
      data-tasks={className?.includes('contains-task-list') || undefined}
      className={cn(LIST, 'list-disc', className?.includes('contains-task-list') && 'list-none ps-0')}
      {...props}
    />
  ),

  ol: ({ node, className, ...props }) => (
    <Stack as={'ol'} gap={'xs'} data-slot={'markdown-list'} data-ordered className={cn(LIST, 'list-decimal')} {...props} />
  ),

  li: ({ node, className, ...props }) => (
    <li
      data-slot={'markdown-list-item'}
      data-task={className?.includes('task-list-item') || undefined}
      className={'ps-1 [&>[data-slot=markdown-list]]:mt-1'}
      {...props}
    />
  ),

  /** The box of a task, the only input Markdown writes: a native checkbox that cannot change, drawn as ours */
  input: ({ node, type, checked, ...props }) => {
    if (type !== 'checkbox') {
      return null;
    }

    return (
      <Stack
        as={'span'}
        inline
        align={'center'}
        justify={'center'}
        gap={0}
        data-slot={'markdown-task'}
        data-checked={checked || undefined}
        className={'relative -top-0.5 me-2 size-4 align-middle'}
      >
        <input
          {...props}
          type={'checkbox'}
          checked={checked}
          readOnly
          disabled
          className={cn(
            'peer absolute inset-0 size-4 appearance-none rounded-sm border border-input bg-card',
            'checked:border-transparent checked:bg-primary forced-colors:appearance-auto'
          )}
        />
        <CheckGlyph className={'pointer-events-none relative invisible text-primary-foreground peer-checked:visible'} />
      </Stack>
    );
  },

  blockquote: ({ node, ...props }) => (
    <Stack as={'blockquote'} gap={'sm'} data-slot={'markdown-quote'} className={'border-s-2 border-border ps-3 text-muted-foreground'} {...props} />
  ),

  /** A fenced block names its language as a class (`language-ts`), kept beside ours */
  code: ({ node, className, ...props }) => (
    <code data-slot={'markdown-code'} className={cn('rounded-sm bg-muted px-1 py-0.5 font-mono', className)} {...props} />
  ),

  pre: ({ node, ...props }) => (
    <pre
      data-slot={'markdown-code-block'}
      className={cn(
        'overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-sm leading-relaxed',
        '[&>code]:bg-transparent [&>code]:p-0 [&>code]:text-inherit'
      )}
      {...props}
    />
  ),

  hr: () => <Divider data-slot={'markdown-rule'} />,

  img: ({ node, alt, ...props }) => (
    <img data-slot={'markdown-image'} alt={alt ?? ''} loading={'lazy'} className={'h-auto max-w-full rounded-md'} {...props} />
  ),

  /** A wide table scrolls in a box of its own, so the text around it keeps its width */
  table: ({ node, ...props }) => (
    <div data-slot={'markdown-table-scroller'} className={'max-w-full overflow-x-auto'}>
      <table data-slot={'markdown-table'} className={'min-w-full border-collapse'} {...props} />
    </div>
  ),

  th: ({ node, ...props }) => <th data-slot={'markdown-table-cell'} data-head className={cn(CELL, 'bg-muted/50 font-medium')} {...props} />,

  td: ({ node, ...props }) => <td data-slot={'markdown-table-cell'} className={CELL} {...props} />
};

/** The six headings at the steps of one size */
function headings(steps: HeadingSteps): Components {
  return {
    h1: ({ node, ...props }) => <h1 data-slot={'markdown-heading'} data-level={1} className={cn(HEADING, steps[0])} {...props} />,
    h2: ({ node, ...props }) => <h2 data-slot={'markdown-heading'} data-level={2} className={cn(HEADING, steps[1])} {...props} />,
    h3: ({ node, ...props }) => <h3 data-slot={'markdown-heading'} data-level={3} className={cn(HEADING, steps[2])} {...props} />,
    h4: ({ node, ...props }) => <h4 data-slot={'markdown-heading'} data-level={4} className={cn(HEADING, steps[3])} {...props} />,
    h5: ({ node, ...props }) => <h5 data-slot={'markdown-heading'} data-level={5} className={cn(HEADING, steps[4])} {...props} />,
    h6: ({ node, ...props }) => <h6 data-slot={'markdown-heading'} data-level={6} className={cn(HEADING, steps[5])} {...props} />
  };
}

/** The elements of each size, built once, so nothing is new at a render */
const COMPONENTS: Readonly<Record<MarkdownSize, Components>> = {
  sm: { ...BLOCKS, ...headings(SIZE.sm.headings) },
  md: { ...BLOCKS, ...headings(SIZE.md.headings) }
};


/* --------
 * Component Definition
 * -------- */

/**
 * A text written in Markdown, drawn in the look of the package: a message of a thread, a note, the
 * description of a record.
 *
 * ```tsx
 * <Markdown size={'sm'} mentions>{message.text}</Markdown>
 * ```
 *
 * The extensions of GitHub are on: tables, task lists (a box that cannot change), strikethrough, bare
 * links, and footnotes kept as text (`[1]` where the call is, the definition a paragraph where it was
 * written, with no heading, no link back and no id). The headings follow `size`: in a message the largest
 * is a step above the text. HTML in the text is shown as text, never run, and an address that would run code
 * (`javascript:`) is dropped. A link to the web opens in a new tab, without the page that opened it; a
 * path, `mailto:` and `tel:` stay in the tab. `mentions` draws `@Mario⁠Rossi`, the token `mentionToken` writes,
 * as `@Mario Rossi` in the primary colour, in any text but code and links.
 *
 * Static: no state, no effect, so a Server Component renders it. `react-markdown` and `remark-gfm` are
 * optional peers of the package, which only this subpath and `data/thread` bring.
 *
 * Parts with a slot: `markdown` (with `data-size`, `data-mentions`), `markdown-paragraph`,
 * `markdown-heading` (`data-level`), `markdown-link` (`data-external`, `data-dropped`), `markdown-strong`,
 * `markdown-emphasis`, `markdown-strikethrough`, `markdown-list` (`data-ordered`, `data-tasks`),
 * `markdown-list-item` (`data-task`), `markdown-task` (`data-checked`), `markdown-quote`, `markdown-code`,
 * `markdown-code-block`, `markdown-rule`, `markdown-image`, `markdown-table-scroller`, `markdown-table`,
 * `markdown-table-cell` (`data-head`), `markdown-mention`.
 */
export function Markdown(props: MarkdownProps): React.ReactNode {

  // ----
  // Props Deconstruct
  // ----
  const {
    children,
    className,
    mentions = false,
    size = DEFAULT_VARIANTS.size,
    ...others
  } = props;

  const { baseClasses, rest } = splitBaseProps(others);


  // ----
  // Component Render
  // ----
  return (
    <Stack
      gap={'sm'}
      data-slot={'markdown'}
      data-size={size}
      data-mentions={mentions || undefined}
      className={cn('min-w-0 text-foreground wrap-break-word', SIZE[size].body, baseClasses, className)}
      {...rest}
    >
      <ReactMarkdown remarkPlugins={mentions ? PLUGINS_WITH_MENTIONS : PLUGINS} components={COMPONENTS[size]}>
        {children ?? ''}
      </ReactMarkdown>
    </Stack>
  );

}

Markdown.displayName = 'Markdown';
