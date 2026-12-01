import * as React from 'react';

import { DynamicIcon } from 'lucide-react/dynamic';

import { Field } from '@proedis/ui/forms/field';
import { IconPicker } from '@proedis/ui/forms/icon-picker';
import { Stack } from '@proedis/ui/layout';

import type { IconName } from 'lucide-react/dynamic';

import { LUCIDE } from './icons';
import labels from './labels';


const renderIcon = (name: string): React.ReactNode => <DynamicIcon name={name as IconName} />;


export default function Example(): React.ReactNode {
  return (
    <Stack gap={4} className={'w-full max-w-xs'}>
      <Field label={'Small'}>
        <IconPicker size={'sm'} options={LUCIDE} renderIcon={renderIcon} defaultValue={'recycle'} labels={labels} />
      </Field>
      <Field label={'Read only'}>
        <IconPicker readOnly options={LUCIDE} renderIcon={renderIcon} defaultValue={'container'} labels={labels} />
      </Field>
      <Field label={'Disabled'}>
        <IconPicker disabled options={LUCIDE} renderIcon={renderIcon} defaultValue={'warehouse'} labels={labels} />
      </Field>
    </Stack>
  );
}
