/*
 * Reading a field while the form is being filled, without importing react-hook-form.
 *
 * A re-export and not a hook of this package (Matteo Ballarini, 2026-12-01): `useWatch` is already
 * typed by the form it reads, through `control`, and a wrapper would have to restate its overloads to
 * add nothing. What it buys is the import: an application can keep react-hook-form behind this
 * package, as CD Next does with a lint rule, and still show a field that depends on another.
 *
 *   const kind = useWatch({ control: form.control, name: 'kind' });   // next to useSchemaForm
 *   const kind = useWatch({ name: 'kind' });                          // inside a BoundForm
 *
 * Inside a `BoundForm` the `control` may be left out: the form is provided to every child, the way
 * `BoundField` finds it. It re-renders the component that calls it when that field changes, and only
 * it: read it where the value is used, not at the top of the form.
 */
export { useWatch } from 'react-hook-form';

export type { UseWatchProps } from 'react-hook-form';
