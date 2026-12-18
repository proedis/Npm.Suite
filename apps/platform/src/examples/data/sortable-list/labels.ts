import type { SortableListLabels } from '@proedis/ui/data/sortable-list';


const labels: SortableListLabels = {
  instructions: 'Space or Enter picks it up, the arrows move it, Space or Enter drops it, Esc puts it back.',
  grabbed     : (position, count) => `Picked up, position ${position} of ${count}`,
  moved       : (position, count) => `Position ${position} of ${count}`,
  dropped     : (position, count) => `Dropped at position ${position} of ${count}`,
  cancelled   : (position, count) => `Move cancelled, back to position ${position} of ${count}`
};

export default labels;
