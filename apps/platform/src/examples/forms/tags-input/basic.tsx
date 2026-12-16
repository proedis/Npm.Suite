import * as React from 'react';

import { Field } from '@proedis/ui/forms/field';
import { TagsInput } from '@proedis/ui/forms/tags-input';

import labels from './labels';


/** The options of a custom field: Enter or a comma adds one, a paste of a list adds them all */
export default function Example(): React.ReactNode {
  const [ options, setOptions ] = React.useState<string[]>([ 'Small', 'Medium', 'Large' ]);

  return (
    <Field label={'Options'} hint={'Enter or a comma adds an option'} className={'w-full max-w-md'}>
      <TagsInput value={options} onValueChange={setOptions} placeholder={'Add an option'} labels={labels} />
    </Field>
  );
}
