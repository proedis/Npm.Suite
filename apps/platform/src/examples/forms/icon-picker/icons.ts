import { iconNames } from 'lucide-react/dynamic';

import type { IconOption } from '@proedis/ui/forms/icon-picker';


/** Every icon of lucide, by its name: strings, not elements, so the list costs nothing until it is drawn */
export const LUCIDE: readonly IconOption[] = iconNames.map((name) => ({ value: name, label: name.replaceAll('-', ' ') }));
