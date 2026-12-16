/**
 * Two logos as an application would store them on a record, written inline so the examples fetch nothing:
 * one wide, one square. Any URL works the same way.
 */
function svg(markup: string): string {
  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
}

export const WIDE_LOGO = svg(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 48">'
  + '<rect x="4" y="10" width="28" height="28" rx="6" fill="#0F766E"/>'
  + '<rect x="12" y="18" width="12" height="12" rx="2" fill="#99F6E4"/>'
  + '<rect x="40" y="16" width="72" height="7" rx="3.5" fill="#0F766E"/>'
  + '<rect x="40" y="28" width="48" height="5" rx="2.5" fill="#5EEAD4"/>'
  + '</svg>'
);

export const SQUARE_LOGO = svg(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">'
  + '<circle cx="24" cy="24" r="22" fill="#B45309"/>'
  + '<path d="M14 30 L24 14 L34 30 Z" fill="#FDE68A"/>'
  + '</svg>'
);

/** An address that answers 404, as a logo deleted after the record saved it */
export const BROKEN_LOGO = '/examples/a-logo-that-is-gone.png';
