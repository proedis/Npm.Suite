/**
 * @proedis/form
 *
 * react-hook-form and Zod bound to the form layer of `@proedis/ui`: `useSchemaForm` builds the form
 * from a schema, `BoundForm` binds the `Form`, `BoundField` binds a `Field` and its control by name,
 * `useWatch` reads a field while it is filled.
 */

export * from './BoundField';

export * from './BoundForm';

export * from './useSchemaForm';

export * from './watch';

export { schemaProps } from './schemaProps';

export type { SchemaProps } from './schemaProps';
