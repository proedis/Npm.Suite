import * as React from 'react';

import { CircleCheck, CirclePlus, Truck, Wrench } from 'lucide-react';

import type { Step } from './history';


/** The icon of the kind of a state, as an application keeps one per state */
export const MARKS: Readonly<Record<Step['kind'], React.ReactNode>> = {
  service: <Truck />,
  repair : <Wrench />,
  stop   : <CircleCheck />,
  new    : <CirclePlus />
};
