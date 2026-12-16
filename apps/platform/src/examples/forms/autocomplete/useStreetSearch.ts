import * as React from 'react';

import { STREETS } from './streets';


/*
 * What `useSearchQuery` of @proedis/react-query does in an application, written small so the examples
 * run without a server: the term is debounced, the request takes its time, the answer is the streets
 * holding the term. `slow` and `failing` let the reader meet every state.
 */


/* --------
 * Types Definition
 * -------- */

export interface StreetSearchOptions {
  /** The request takes 1.5s instead of 0.4s: past the 300ms after which "Searching…" shows */
  readonly slow?: boolean;

  /** Every request fails */
  readonly failing?: boolean;
}

export interface StreetSearch {
  readonly suggestions: readonly string[];
  readonly searching: boolean;
  readonly searchError: boolean;
}

interface Answer {
  readonly term: string;
  readonly streets: readonly string[];
  readonly failed: boolean;
}


/* --------
 * Constants Definition
 * -------- */

const MIN_CHARS = 2;

const DEBOUNCE_MS = 250;

const LIMIT = 8;


/* --------
 * Helpers
 * -------- */

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

function request(term: string, options: StreetSearchOptions): Promise<readonly string[]> {
  const wanted = normalize(term);

  return new Promise((resolve, reject) => {
    window.setTimeout(() => {
      if (options.failing) {
        reject(new Error('The server did not answer'));
        return;
      }

      resolve(STREETS.filter((street) => normalize(street).includes(wanted)).slice(0, LIMIT));
    }, options.slow ? 1500 : 400);
  });
}


/* --------
 * Hook
 * -------- */

/** The streets for the text, searched as the application's server would */
export default function useStreetSearch(term: string, options: StreetSearchOptions = {}): StreetSearch {
  const [ answer, setAnswer ] = React.useState<Answer | null>(null);

  const { failing, slow } = options;

  React.useEffect(() => {
    if (term.trim().length < MIN_CHARS) {
      return undefined;
    }

    let current = true;

    const timer = window.setTimeout(() => {
      request(term, { failing, slow }).then(
        (streets) => current && setAnswer({ term, streets, failed: false }),
        () => current && setAnswer({ term, streets: [], failed: true })
      );
    }, DEBOUNCE_MS);

    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [ term, failing, slow ]);

  const settled = answer !== null && answer.term === term;

  return {
    suggestions: settled ? answer.streets : [],
    searching  : term.trim().length >= MIN_CHARS && !settled,
    searchError: settled && answer.failed
  };
}
