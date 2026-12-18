/** Explicit coming-soon pages have a public fallback until their CMS content is published. */
export const RECRUITMENT_SLUG = 'saeed-recruitment';

/** Advertise published CMS pages and supported coming-soon routes. */
export function isPublicPageLinkAvailable(url:unknown,pages:readonly {slug:string;isPublished?:boolean}[]=[]):boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const match=url.match(/^(?:https?:\/\/(?:www\.)?saeedbinayidh\.com)?\/page\/([^/?#]+)\/?(?:[?#].*)?$/i);
  if (!match) return true;
  let slug:string;
  try { slug=decodeURIComponent(match[1]); } catch { return false; }
  return slug===RECRUITMENT_SLUG || pages.some(p=>p.slug===slug && p.isPublished!==false);
}
