import * as React from 'react';

import { MapPin } from 'lucide-react';

import { Autocomplete } from '@proedis/ui/forms/autocomplete';
import { Field } from '@proedis/ui/forms/field';
import { Stack } from '@proedis/ui/layout';

import labels from './labels';
import { STREETS } from './streets';


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-sm'}>
      <Field label={'Small, with an icon'}>
        <Autocomplete size={'sm'} leading={<MapPin />} suggestions={STREETS} labels={labels} />
      </Field>
      <Field label={'Large'}>
        <Autocomplete size={'lg'} suggestions={STREETS} labels={labels} />
      </Field>
      <Field label={'With an error'} error={'Write the street'}>
        <Autocomplete suggestions={STREETS} labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <Autocomplete readOnly defaultValue={'Via Roma'} suggestions={STREETS} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <Autocomplete disabled defaultValue={'Via Roma'} suggestions={STREETS} labels={labels} />
      </Field>
    </Stack>
  );
}
