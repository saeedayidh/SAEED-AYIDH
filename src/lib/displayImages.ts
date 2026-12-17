import images from '../data/display-images.json';
const displayImages: Record<string, string> = images;
/** Use small local copies for display only; original download links are unchanged. */
export function displayImage(source?: string | null): string | undefined {
  if (!source) return undefined;
  return displayImages[source] || source;
}
