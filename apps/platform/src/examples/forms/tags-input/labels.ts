import type { TagsInputLabels } from '@proedis/ui/forms/tags-input';


const labels: TagsInputLabels = {
  remove   : (tag) => `Remove ${tag}`,
  added    : (tag) => `${tag} added`,
  removed  : (tag) => `${tag} removed`,
  duplicate: (tag) => `${tag} is already there`,
  full     : (max) => `At most ${max} options`
};

export default labels;
