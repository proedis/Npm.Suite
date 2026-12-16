import * as React from 'react';

import { Autocomplete } from '@proedis/ui/forms/autocomplete';
import { Field } from '@proedis/ui/forms/field';
import { Switch } from '@proedis/ui/forms/switch';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';
import useStreetSearch from './useStreetSearch';


/** The suggestions of a search on the server: already narrowed, so the field shows them as they arrive */
export default function Example(): React.ReactNode {
  const [ street, setStreet ] = React.useState('');
  const [ slow, setSlow ] = React.useState(true);
  const [ failing, setFailing ] = React.useState(false);

  const search = useStreetSearch(street, { slow, failing });

  return (
    <Stack gap={4} className={'w-full max-w-sm'}>
      <Field label={'Street'} description={'The streets already written in Chieri'}>
        <Autocomplete value={street} onValueChange={setStreet} filter={'none'} minChars={2} labels={labels} {...search} />
      </Field>
      <Switch checked={slow} onCheckedChange={setSlow}>A slow server</Switch>
      <Switch checked={failing} onCheckedChange={setFailing}>A failing server</Switch>
    </Stack>
  );
}
