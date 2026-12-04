import type { GalleryItem } from './supabase';
export type GalleryAlbum = { key: string; title: string; photos: GalleryItem[] };
const legacyNames: Record<string, string> = { matches: 'Matches', training: 'Training', tournaments: 'Tournaments', social: 'Social Events' };
export function galleryAlbumTitle(key: string): string { return legacyNames[key] ?? (key || 'Club Photos'); }
export function groupGalleryAlbums(photos: GalleryItem[]): GalleryAlbum[] {
  const albums = new Map<string, GalleryAlbum>();
  for (const photo of photos) {
    const key = photo.category || 'Club Photos';
    if (!albums.has(key)) albums.set(key, { key, title: photo.album_title || galleryAlbumTitle(key), photos: [] });
    albums.get(key)!.photos.push(photo);
  }
  return [...albums.values()];
}

export type GalleryCatalogue = { photos: GalleryItem[]; hiddenIds: string[]; albumNames: Record<string, string> };
export function mergeGalleryCatalogue(legacy: GalleryItem[], catalogue: GalleryCatalogue): GalleryItem[] {
  const photos = new Map([...legacy, ...catalogue.photos].map(photo => [photo.id, photo]));
  const hidden = new Set(catalogue.hiddenIds);
  return [...photos.values()].filter(photo => !hidden.has(photo.id))
    .map(photo => ({ ...photo, album_title: catalogue.albumNames[photo.category] }))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
}
