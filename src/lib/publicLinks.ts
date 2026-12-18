/** A CMS route should only be advertised when its page is published. */
export function isPublicPageLinkAvailable(url:unknown,pages:readonly {slug:string;isPublished?:boolean}[]=[]):boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const match=url.match(/^(?:https?:\/\/(?:www\.)?saeedbinayidh\.com)?\/page\/([^/?#]+)\/?(?:[?#].*)?$/i);
  if (!match) return true;
  let slug:string;
  try { slug=decodeURIComponent(match[1]); } catch { return false; }
  return pages.some(p=>p.slug===slug && p.isPublished!==false);
}
