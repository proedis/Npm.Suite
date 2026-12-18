import type { TileGridLabels } from '@proedis/ui/data/tile-grid';


const labels: TileGridLabels = {
  instructions: 'Space or Enter picks it up, the arrows move it, Space or Enter drops it, Esc puts it back.',
  grabbed     : (position, count) => `Picked up, position ${position} of ${count}`,
  moved       : (position, count) => `Position ${position} of ${count}`,
  dropped     : (position, count) => `Dropped at position ${position} of ${count}`,
  cancelled   : (position, count) => `Move cancelled, back to position ${position} of ${count}`,
  size        : (tile) => `Size of ${tile}`,
  remove      : (tile) => `Remove ${tile}`,
  resized     : (size) => `Size: ${size}`
};

export default labels;
