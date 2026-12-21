// The dashboard's view of the photographs: plain data, small previews, every one including the hidden ones.
import { getImage } from 'astro:assets';
import { loadLibrary, type Edit, type Source } from './photos';

export interface LibraryPhoto {
  /** Path under photos/, the key of photos/edits.json. */
  id: string;
  file: string;
  source: Exclude<Source, 'sample'>;
  /** About 480px wide, webp. */
  thumb: string;
  /** Up to 2400px wide, webp. */
  src: string;
  width: number;
  height: number;
  title?: string;
  place?: string;
  /** ISO date taken. */
  taken?: string;
  camera?: string;
  lens?: string;
  focal?: number;
  aperture?: number;
  exposure?: number;
  iso?: number;
  settings?: string;
  hidden: boolean;
  featured: boolean;
  cover: boolean;
  /** Title and place as the file or iCloud gave them, before any edit. */
  original: Pick<Edit, 'title' | 'place'>;
}

export async function libraryManifest(): Promise<LibraryPhoto[]> {
  const photos = await loadLibrary();
  return Promise.all(
    photos.map(async (p) => {
      const thumb = await getImage({ src: p.image, width: Math.min(480, p.image.width), format: 'webp' });
      return {
        id: p.id,
        file: p.file,
        source: p.source as LibraryPhoto['source'],
        thumb: thumb.src,
        src: p.large.src,
        width: p.image.width,
        height: p.image.height,
        title: p.title,
        place: p.place,
        taken: p.taken ? new Date(p.taken).toISOString() : undefined,
        camera: p.camera,
        lens: p.lens,
        focal: p.focal,
        aperture: p.aperture,
        exposure: p.exposure,
        iso: p.iso,
        settings: p.settings,
        hidden: p.hidden,
        featured: p.featured,
        cover: p.cover,
        original: p.original,
      };
    }),
  );
}
