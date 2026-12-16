import * as React from 'react';

import { Building2 } from 'lucide-react';

import { Heading } from '@proedis/ui/display/heading';
import { ImageBox } from '@proedis/ui/display/image-box';
import { Item } from '@proedis/ui/display/item';
import { Stack } from '@proedis/ui/layout';

import { BROKEN_LOGO, WIDE_LOGO } from './logos';


/** The header of a record: its logo when it has one, the icon of its type otherwise or when the logo is gone */
export default function Example(): React.ReactNode {
  return (
    <Stack gap={6} className={'w-full max-w-md'}>
      <Item>
        <Item.Icon>
          <ImageBox src={WIDE_LOGO} size={'xl'} color={'#0F766E'}><Building2 /></ImageBox>
        </Item.Icon>
        <Item.Heading>
          <Heading.Title>North district works</Heading.Title>
          <Heading.Description>The logo of the job</Heading.Description>
        </Item.Heading>
      </Item>
      <Item>
        <Item.Icon>
          <ImageBox src={null} size={'xl'} color={'#0F766E'}><Building2 /></ImageBox>
        </Item.Icon>
        <Item.Heading>
          <Heading.Title>Harbour depot</Heading.Title>
          <Heading.Description>No logo: the icon of its type</Heading.Description>
        </Item.Heading>
      </Item>
      <Item>
        <Item.Icon>
          <ImageBox src={BROKEN_LOGO} size={'xl'} color={'#0F766E'}><Building2 /></ImageBox>
        </Item.Icon>
        <Item.Heading>
          <Heading.Title>Riverside yard</Heading.Title>
          <Heading.Description>A logo that does not load: the icon again</Heading.Description>
        </Item.Heading>
      </Item>
    </Stack>
  );
}
