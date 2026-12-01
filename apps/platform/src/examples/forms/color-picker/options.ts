import type { ColorOption } from '@proedis/ui/forms/color-picker';


/**
 * The colours of the product, as Orbit saves them: an uppercase hex, painted as it is. The palette is the
 * application's; the package ships none.
 */
export const COLORS: readonly ColorOption[] = [
  { value: '#64748B', label: 'Slate' },
  { value: '#EF4444', label: 'Red' },
  { value: '#F97316', label: 'Orange' },
  { value: '#F59E0B', label: 'Amber' },
  { value: '#EAB308', label: 'Yellow' },
  { value: '#84CC16', label: 'Lime' },
  { value: '#22C55E', label: 'Green' },
  { value: '#10B981', label: 'Emerald' },
  { value: '#14B8A6', label: 'Teal' },
  { value: '#06B6D4', label: 'Cyan' },
  { value: '#0EA5E9', label: 'Sky' },
  { value: '#3B82F6', label: 'Blue' },
  { value: '#6366F1', label: 'Indigo' },
  { value: '#8B5CF6', label: 'Violet' },
  { value: '#A855F7', label: 'Purple' },
  { value: '#D946EF', label: 'Fuchsia' },
  { value: '#EC4899', label: 'Pink' },
  { value: '#F43F5E', label: 'Rose' }
];

/** A product that saves the name of a colour and paints it with its own theme */
export const THEME_COLORS: readonly ColorOption[] = [
  { value: 'primary', label: 'Primary', color: 'var(--primary)' },
  { value: 'success', label: 'Success', color: 'var(--success)' },
  { value: 'warning', label: 'Warning', color: 'var(--warning)' },
  { value: 'destructive', label: 'Destructive', color: 'var(--destructive)' },
  { value: 'info', label: 'Info', color: 'var(--info)' },
  { value: 'muted', label: 'Muted', color: 'var(--muted-foreground)' }
];
