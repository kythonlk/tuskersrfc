import { getGalleryPhotos, hideGalleryPhoto, renameGalleryAlbum, uploadGalleryPhoto } from '../../lib/galleryStorage';
import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { supabase, type GalleryItem } from '../../lib/supabase';
import { galleryAlbumTitle, groupGalleryAlbums } from '../../lib/galleryAlbums';

const errorMessage = (error: unknown) => error instanceof Error ? error.message : 'The gallery could not be updated. Please try again.';

export default function GalleryManager() {
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [albumName, setAlbumName] = useState('');
  const [selectedAlbum, setSelectedAlbum] = useState('');
  const [rename, setRename] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const albums = groupGalleryAlbums(photos);
  const activeAlbum = albums.find(album => album.key === selectedAlbum);

  async function requireAdmin() {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || user?.email !== 'admin@dubaituskers.com') throw new Error('Gallery management is available to the club administrator only.');
  }
  async function refresh() {
    setPhotos(await getGalleryPhotos());
    setLoading(false);
  }
  useEffect(() => { requireAdmin().then(refresh).catch(error => { setError(errorMessage(error)); setLoading(false); }); }, []);

  async function upload(event: React.FormEvent) {
    event.preventDefault();
    setError(''); setNotice('');
    const trimmed = albumName.trim();
    const existing = albums.find(album => album.key.toLowerCase() === trimmed.toLowerCase() || album.title.toLowerCase() === trimmed.toLowerCase());
    const category = existing?.key ?? trimmed;
    const displayName = existing?.title ?? galleryAlbumTitle(category);
    if (!category || !files.length) { setError('Enter an album name and select at least one photo.'); return; }
    if (files.some(file => !['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type) || file.size > 10 * 1024 * 1024)) {
      setError('Choose JPG, PNG, WebP or GIF photos, each no larger than 10 MB.'); return;
    }
    setBusy(true);
    let uploaded = 0;
    try {
      await requireAdmin();
      for (const [index, file] of files.entries()) {
        setProgress(`Uploading ${index + 1} of ${files.length}…`);
        await uploadGalleryPhoto(file, category);
        uploaded++;
      }
      setNotice(`${uploaded} ${uploaded === 1 ? 'photo added' : 'photos added'} to ${displayName}.`);
    } catch (error) {
      setError(`${uploaded ? `${uploaded} photos saved. ` : ''}${errorMessage(error)}`);
    } finally {
      // Retain only files that were not saved, so retrying cannot duplicate earlier photos.
      setFiles(current => current.slice(uploaded));
      if (uploaded === files.length && fileRef.current) fileRef.current.value = '';
      setSelectedAlbum(category); setRename(displayName);
      await refresh().catch(error => setError(errorMessage(error)));
      setBusy(false); setProgress('');
    }
  }

  async function renameAlbum(event: React.FormEvent) {
    event.preventDefault();
    if (!activeAlbum || !rename.trim() || rename.trim() === activeAlbum.title) return;
    setError(''); setNotice('');
    if (albums.some(album => album.key !== activeAlbum.key && (album.key.toLowerCase() === rename.trim().toLowerCase() || album.title.toLowerCase() === rename.trim().toLowerCase()))) { setError('An album with that name already exists.'); return; }
    setBusy(true);
    try {
      await requireAdmin();
      const name = rename.trim();
      await renameGalleryAlbum(activeAlbum.key, name);
      if (albumName === activeAlbum.key || albumName === activeAlbum.title) setAlbumName(name);
      await refresh(); setNotice('Album renamed.');
    } catch (error) { setError(errorMessage(error)); } finally { setBusy(false); }
  }

  async function removePhoto(photo: GalleryItem) {
    if (!window.confirm(`Remove “${photo.title}” from the gallery?`)) return;
    setBusy(true); setError(''); setNotice('');
    try {
      await requireAdmin();
      await hideGalleryPhoto(photo.id);
      await refresh(); setNotice('Photo removed.');
    } catch (error) { setError(errorMessage(error)); } finally { setBusy(false); }
  }

  return <div className="space-y-8 max-w-6xl">
    <div><h1 className="text-3xl font-bold text-[#1a1f4e]">Gallery Albums</h1><p className="text-gray-600 mt-2">Create an album by uploading photos, or add photos to an existing album.</p></div>
    {error && <p role="alert" className="bg-red-50 text-red-800 border border-red-200 p-4 rounded-lg">{error}</p>}
    {notice && <p role="status" className="bg-green-50 text-green-800 p-4 rounded-lg">{notice}</p>}
    <form onSubmit={upload} className="bg-white rounded-xl border p-5 space-y-5">
      <h2 className="text-xl font-bold text-[#1a1f4e] flex gap-2 items-center"><ImagePlus />Upload Photos</h2>
      <label className="block font-semibold">Album name<input aria-label="Album name" required maxLength={120} list="gallery-albums" value={albumName} onChange={event => setAlbumName(event.target.value)} disabled={busy} placeholder="e.g. Dubai 7s 2026" className="block w-full border rounded-lg px-3 py-3 mt-2" /></label>
      <datalist id="gallery-albums">{albums.map(album => <option key={album.key} value={album.title} />)}</datalist>
      <label className="block font-semibold">Photos<input ref={fileRef} aria-label="Photos" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={busy} onChange={event => setFiles(Array.from(event.target.files ?? []))} className="block w-full mt-2" /></label>
      <p className="text-sm text-gray-500">Select multiple photos. JPG, PNG, WebP or GIF, up to 10 MB per photo. Albums appear on the website as soon as their photos are saved.</p>
      {files.length > 0 && <p className="text-sm">{files.length} selected: {files.map(file => file.name).join(', ')}</p>}
      <button disabled={busy || !files.length || !albumName.trim()} className="bg-[#1a1f4e] text-white px-5 py-3 rounded-lg font-bold disabled:opacity-50 inline-flex gap-2 items-center">{busy && <Loader2 className="animate-spin" size={18} />}{progress || 'Upload to Album'}</button>
    </form>
    {loading ? <p>Loading albums...</p> : <section className="space-y-5">
      <h2 className="text-2xl font-bold text-[#1a1f4e]">Manage Albums</h2>
      {albums.length ? <>
        <label className="block font-semibold">Select album<select aria-label="Select album" value={selectedAlbum} disabled={busy} onChange={event => { setSelectedAlbum(event.target.value); setRename(albums.find(album => album.key === event.target.value)?.title ?? galleryAlbumTitle(event.target.value)); }} className="block border rounded-lg px-3 py-3 mt-2 w-full"><option value="">Choose an album</option>{albums.map(album => <option key={album.key} value={album.key}>{album.title} ({album.photos.length})</option>)}</select></label>
        {activeAlbum && <>
          <form onSubmit={renameAlbum} className="flex flex-wrap items-end gap-3"><label className="font-semibold flex-1">Rename album<input aria-label="Rename album" required maxLength={120} value={rename} onChange={event => setRename(event.target.value)} disabled={busy} className="block border rounded-lg px-3 py-2 mt-2 w-full" /></label><button disabled={busy || !rename.trim()} className="border border-[#1a1f4e] rounded-lg px-4 py-2 font-bold">Save Name</button></form>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{activeAlbum.photos.map(photo => <div key={photo.id} className="bg-white rounded-xl border overflow-hidden"><img src={photo.image_url} alt={photo.title} loading="lazy" className="aspect-square w-full object-cover" /><div className="p-3"><p className="font-semibold truncate">{photo.title}</p><button disabled={busy} onClick={() => removePhoto(photo)} aria-label={`Remove ${photo.title}`} className="mt-3 text-red-700 inline-flex items-center gap-2 disabled:opacity-50"><Trash2 size={16} />Remove</button></div></div>)}</div>
        </>}
      </> : <p className="text-gray-600">No albums yet. Upload your first photos above.</p>}
    </section>}
  </div>;
}
