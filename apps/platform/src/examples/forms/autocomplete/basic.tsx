import * as React from 'react';

import { Autocomplete } from '@proedis/ui/forms/autocomplete';
import { Field } from '@proedis/ui/forms/field';

import labels from './labels';
import { STREETS } from './streets';


/** A list of the caller's, narrowed as you type: any text is a value, a suggestion only helps */
export default function Example(): React.ReactNode {
  const [ street, setStreet ] = React.useState('');

  return (
    <Field label={'Street'} hint={street ? `Value: ${street}` : 'Type “via” or “piazza”, or a street of your own'} className={'w-full max-w-sm'}>
      <Autocomplete value={street} onValueChange={setStreet} suggestions={STREETS} labels={labels} />
    </Field>
  );
}
