import * as React from 'react';

import { DynamicIcon } from 'lucide-react/dynamic';

import { Field } from '@proedis/ui/forms/field';
import { IconPicker } from '@proedis/ui/forms/icon-picker';

import type { IconName } from 'lucide-react/dynamic';

import { LUCIDE } from './icons';
import labels from './labels';


/** The icon of a type: every icon of lucide by name, drawn only when in view */
export default function Example(): React.ReactNode {
  const [ icon, setIcon ] = React.useState<string | null>('truck');

  return (
    <Field label={'Icon'} hint={icon ?? 'No icon'} className={'w-full max-w-xs'}>
      <IconPicker
        options={LUCIDE}
        renderIcon={(name) => <DynamicIcon name={name as IconName} />}
        value={icon}
        onValueChange={setIcon}
        placeholder={'Choose'}
        labels={labels}
      />
    </Field>
  );
}
