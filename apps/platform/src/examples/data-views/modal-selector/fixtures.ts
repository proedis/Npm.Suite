/** A type of vehicle a service can be run with: a code and a name, the case of the selectors of CD Next */
export interface VehicleType {
  readonly id: string;
  readonly code: string;
  readonly name: string;
}

const NAMES = [
  'Compactor, rear loading', 'Compactor, side loading', 'Compactor, front loading', 'Tipper, small', 'Tipper, medium',
  'Tipper, large', 'Street sweeper, compact', 'Street sweeper, large', 'Washer', 'Crane truck', 'Roll-off truck',
  'Hook lift', 'Van', 'Pickup', 'Electric van', 'Satellite, small', 'Satellite, medium', 'Bulky waste truck',
  'Glass collector', 'Hazardous waste van', 'Bin washer', 'Tank truck', 'Snow plough', 'Salt spreader',
  'Grab truck', 'Mobile ecological station', 'Quad', 'Electric tricycle', 'Car, service', 'Trailer'
];

/** Thirty types, in the order a list of the server would give them */
export const VEHICLE_TYPES: readonly VehicleType[] = NAMES.map((name, index) => ({
  id  : `vt-${index + 1}`,
  code: `VT-${String(index + 1).padStart(2, '0')}`,
  name
}));

/** The types already on the service the dialog adds to: they cannot be added again */
export const ON_THE_SERVICE: ReadonlySet<string> = new Set([ 'vt-1', 'vt-4', 'vt-13' ]);
