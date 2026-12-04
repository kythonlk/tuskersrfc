import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Image as ImageIcon, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import type { GalleryItem } from '../lib/supabase';
import { getGalleryPhotos } from '../lib/galleryStorage';
import { groupGalleryAlbums } from '../lib/galleryAlbums';

export default function Gallery() {
  const [photos, setPhotos] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [params, setParams] = useSearchParams();
  const [openPhoto, setOpenPhoto] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lastPhotoRef = useRef<HTMLButtonElement | null>(null);
  const albumKey = params.get('album');
  const albums = groupGalleryAlbums(photos);
  const selected = albums.find(album => album.key === albumKey);
  const selectedPhotos = selected?.photos ?? [];
  const activePhoto = openPhoto === null ? null : selectedPhotos[openPhoto];
  const photoIsOpen = Boolean(activePhoto);

  useEffect(() => {
    let active = true;
    getGalleryPhotos().then(data => {
      if (active) { setPhotos(data); setLoading(false); }
    }).catch(() => {
      if (active) { setError('Unable to load the gallery. Please refresh to try again.'); setLoading(false); }
    });
    return () => { active = false; };
  }, []);

  useEffect(() => { setOpenPhoto(null); }, [albumKey]);
  useEffect(() => {
    if (!photoIsOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenPhoto(null);
      if (event.key === 'ArrowRight') setOpenPhoto(index => index === null ? null : (index + 1) % selectedPhotos.length);
      if (event.key === 'ArrowLeft') setOpenPhoto(index => index === null ? null : (index - 1 + selectedPhotos.length) % selectedPhotos.length);
      if (event.key === 'Tab') {
        const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-gallery-dialog] button')];
        const first = buttons[0]; const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey); lastPhotoRef.current?.focus(); };
  }, [photoIsOpen, selectedPhotos.length]);

  return <div className="min-h-screen bg-gray-50">
    <section className="bg-gradient-to-br from-[#1a1f4e] to-[#2a2f5e] text-white py-20 text-center px-4">
      <h1 className="text-4xl md:text-5xl font-bold mb-6">Gallery</h1><div className="w-24 h-1 bg-[#f5a623] mx-auto mb-8" />
      <p className="text-xl text-gray-300">Our club moments, one album at a time</p>
    </section>
    <section className="max-w-7xl mx-auto px-4 py-12">
      {loading ? <p role="status" className="text-center py-12">Loading albums...</p> : error ? <p role="alert" className="text-center text-red-700">{error}</p> : <>
        {params.has('album') && <button onClick={() => setParams({})} className="inline-flex items-center gap-2 mb-6 text-[#1a1f4e] font-bold"><ArrowLeft size={18} />All Albums</button>}
        {selected ? <>
          <h2 className="text-3xl font-bold text-[#1a1f4e] mb-2">{selected.title}</h2><p className="text-gray-600 mb-8">{selected.photos.length} photos</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {selected.photos.map((photo, index) => <button key={photo.id} onClick={event => { lastPhotoRef.current = event.currentTarget; setOpenPhoto(index); }} className="text-left rounded-xl bg-white shadow overflow-hidden focus-visible:ring-4 focus-visible:ring-[#f5a623]">
              <img src={photo.image_url} alt={photo.title} loading="lazy" className="aspect-square w-full object-cover" /><span className="block px-3 py-3 font-semibold text-[#1a1f4e]">{photo.title}</span>
            </button>)}
          </div>
        </> : params.has('album') ? <p className="text-gray-600">This album is no longer available.</p> : albums.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map(album => <button key={album.key} onClick={() => setParams({ album: album.key })} className="text-left bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl focus-visible:ring-4 focus-visible:ring-[#f5a623]">
            <img src={album.photos[0].image_url} alt={album.title} loading="lazy" className="aspect-[4/3] w-full object-cover" /><span className="block p-5"><span className="block text-xl font-bold text-[#1a1f4e]">{album.title}</span><span className="text-gray-600">{album.photos.length} {album.photos.length === 1 ? 'photo' : 'photos'}</span></span>
          </button>)}
        </div> : <div className="text-center py-12 text-gray-600"><ImageIcon className="mx-auto mb-4" size={48} /><p>New albums coming soon.</p></div>}
      </>}
    </section>
    {activePhoto && <div data-gallery-dialog role="dialog" aria-modal="true" aria-label={activePhoto.title} className="fixed inset-0 z-[100] bg-black/95 text-white p-4 flex flex-col items-center justify-center" onClick={event => { if (event.target === event.currentTarget) setOpenPhoto(null); }}>
      <button ref={closeRef} onClick={() => setOpenPhoto(null)} aria-label="Close photo" className="absolute right-4 top-4 p-3 bg-black/60 rounded-full"><X /></button>
      <img src={activePhoto.image_url} alt={activePhoto.title} className="max-h-[70vh] max-w-full object-contain" />
      <p className="font-semibold mt-4 text-center">{activePhoto.title}</p>{activePhoto.caption && <p className="text-center text-gray-300">{activePhoto.caption}</p>}
      <div className="flex items-center gap-6 mt-4"><button aria-label="Previous photo" onClick={() => setOpenPhoto(index => index === null ? null : (index - 1 + selectedPhotos.length) % selectedPhotos.length)} className="p-3"><ChevronLeft /></button><span>{openPhoto! + 1} / {selectedPhotos.length}</span><button aria-label="Next photo" onClick={() => setOpenPhoto(index => index === null ? null : (index + 1) % selectedPhotos.length)} className="p-3"><ChevronRight /></button></div>
    </div>}
  </div>;
}
