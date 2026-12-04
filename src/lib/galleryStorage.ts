import { supabase, type GalleryItem } from './supabase';
import { mergeGalleryCatalogue, type GalleryCatalogue } from './galleryAlbums';

// The 76 server stores albums and uploads; existing Supabase gallery rows remain readable.
const GALLERY_API = 'https://mobile.dubaituskers.com/api/gallery/';
async function galleryRequest(body?: FormData | Record<string, string>) {
  const headers: Record<string, string> = {};
  if (body) {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('Sign in to manage gallery albums.');
    headers.Authorization = `Bearer ${session.access_token}`;
    if (!(body instanceof FormData)) headers['Content-Type'] = 'application/json';
  }
  const response = await fetch(GALLERY_API, {
    method: body ? 'POST' : 'GET', headers, cache: 'no-store',
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'The gallery could not be updated. Please try again.');
  return result;
}
export async function getGalleryPhotos(): Promise<GalleryItem[]> {
  const [{ data: legacy, error }, catalogue] = await Promise.all([
    supabase.from('gallery').select('*').order('created_at', { ascending: false }),
    galleryRequest(),
  ]);
  if (error) throw new Error(error.message);
  if (!Array.isArray(catalogue.photos) || !Array.isArray(catalogue.hiddenIds) || !catalogue.albumNames || typeof catalogue.albumNames !== 'object') throw new Error('Unable to read album information.');
  return mergeGalleryCatalogue(legacy ?? [], catalogue as GalleryCatalogue);
}
export async function uploadGalleryPhoto(file: File, category: string): Promise<GalleryItem> {
  const form = new FormData();
  form.set('action', 'upload'); form.set('category', category); form.set('photo', file);
  const result = await galleryRequest(form);
  return result.photo as GalleryItem;
}
export async function renameGalleryAlbum(category: string, title: string) {
  await galleryRequest({ action: 'rename', category, title });
}
export async function hideGalleryPhoto(id: string) {
  await galleryRequest({ action: 'delete', id });
}
