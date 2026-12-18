// The gallery's photographs: every image file dropped into /photos and every one copied from iCloud into a folder
// under /photos/icloud, newest first, with the camera settings read from its EXIF. Until the first one arrives the
// gallery shows the credited samples in /photos/samples.
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';
import exifr from 'exifr';
import path from 'node:path';
import sampleCredits from '../../photos/samples/credits.json';

interface Credit {
  title: string;
  author: string;
  source: string;
  licence: string;
}

export interface Photo {
  file: string;
  image: ImageMetadata;
  alt: string;
  /** Shown under the photograph in the lightbox. */
  caption: string;
  large: { src: string; width: number; height: number };
  title?: string;
  place?: string;
  date?: string;
  camera?: string;
  settings?: string;
  credit?: Credit;
}

const OWN = import.meta.glob<ImageMetadata>(
  ['/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', '/photos/icloud/*/*.jpg'],
  { eager: true, import: 'default' },
);
// The copies from iCloud (scripts/icloud.mjs) carry no metadata, so no GPS position reaches the public repository;
// the tags read from each original before that are kept in the photos.json beside it.
const SYNCED = import.meta.glob<Record<string, Record<string, unknown>>>('/photos/icloud/*/photos.json', {
  eager: true,
  import: 'default',
});
const SAMPLES = import.meta.glob<ImageMetadata>('/photos/samples/*.jpg', { eager: true, import: 'default' });
const CREDITS: Record<string, Credit> = sampleCredits;
const LARGE = 2400;

// XMP text can arrive as a plain string or as a language alternative ({ lang, value }).
function text(value: unknown): string | undefined {
  if (typeof value === 'string') return value.trim() || undefined;
  if (Array.isArray(value)) return text(value[0]);
  if (value && typeof value === 'object' && 'value' in value) return text(value.value);
  return undefined;
}

function exposure(seconds: number): string {
  return seconds >= 1 ? `${seconds} s` : `1/${Math.round(1 / seconds)} s`;
}

async function readExif(file: string) {
  const synced = file.startsWith('/photos/icloud/') ? SYNCED[`${path.dirname(file)}/photos.json`]?.[path.basename(file)] : undefined;
  // gps: false keeps positions out of the build entirely; the resized images carry no metadata either.
  const tags = synced
    ? { ...synced, DateTimeOriginal: new Date(synced.DateTimeOriginal as string) }
    : await exifr
        .parse(path.join(process.cwd(), file), { tiff: true, exif: true, xmp: true, iptc: true, gps: false })
        .catch(() => undefined);
  if (!tags) return {};
  const make = text(tags.Make);
  const model = text(tags.Model);
  const camera = model && make && !model.toLowerCase().startsWith(make.split(' ')[0].toLowerCase()) ? `${make} ${model}` : model ?? make;
  // A phone names its lens after itself, its focal length and its aperture, which the caption gives already:
  // "iPhone 16 back dual wide camera 5.96mm f/1.6" shows as "back dual wide camera".
  const lens = text(tags.LensModel);
  const settings = [
    model && lens?.startsWith(model) ? lens.slice(model.length).replace(/\s+[\d.]+mm f\/[\d.]+$/, '').trim() : lens,
    tags.FocalLength && `${Math.round(tags.FocalLength)} mm`,
    tags.FNumber && `f/${tags.FNumber}`,
    tags.ExposureTime && exposure(tags.ExposureTime),
    tags.ISO && `ISO ${tags.ISO}`,
  ]
    .filter(Boolean)
    .join(', ');
  const taken = tags.DateTimeOriginal instanceof Date ? tags.DateTimeOriginal : undefined;
  return {
    title: text(tags.title) ?? text(tags.ObjectName) ?? text(tags.Headline) ?? text(tags.ImageDescription),
    place: [text(tags.City) ?? text(tags.city), text(tags.Country) ?? text(tags.country)].filter(Boolean).join(', ') || undefined,
    date: taken?.toLocaleDateString('en-CA', { year: 'numeric', month: 'long' }),
    taken: taken?.getTime(),
    camera,
    settings: settings || undefined,
  };
}

async function large(image: ImageMetadata) {
  const width = Math.min(LARGE, image.width);
  const out = await getImage({ src: image, width, format: 'webp', quality: 82 });
  return { src: out.src, width, height: Math.round((image.height * width) / image.width) };
}

async function ownPhotos(): Promise<Photo[]> {
  const read = await Promise.all(
    Object.entries(OWN).map(async ([file, image]) => {
      const meta = await readExif(file);
      const words = [meta.title, meta.place, meta.date].filter(Boolean).join(', ');
      const kit = [meta.camera, meta.settings].filter(Boolean).join(', ');
      const photo: Photo = {
        file: path.basename(file),
        image,
        alt: meta.title ?? (meta.place ? `Photograph taken in ${meta.place}` : 'Photograph by Raymond Pi'),
        caption: [words, kit].filter(Boolean).join('. '),
        large: await large(image),
        title: meta.title,
        place: meta.place,
        date: meta.date,
        camera: meta.camera,
        settings: meta.settings,
      };
      return { photo, taken: meta.taken ?? 0 };
    }),
  );
  return read.sort((a, b) => b.taken - a.taken || a.photo.file.localeCompare(b.photo.file)).map((r) => r.photo);
}

async function samplePhotos(): Promise<Photo[]> {
  return Promise.all(
    Object.entries(SAMPLES).map(async ([file, image]) => {
      const name = path.basename(file);
      const credit = CREDITS[name];
      return {
        file: name,
        image,
        alt: credit?.title ?? 'Sample photograph',
        caption: credit ? `${credit.title}. Sample photograph by ${credit.author}, ${credit.licence}.` : 'Sample photograph.',
        large: await large(image),
        credit,
      };
    }),
  );
}

let cached: Promise<{ photos: Photo[]; samples: boolean }> | undefined;

export function loadPhotos() {
  cached ??= ownPhotos().then(async (own) => (own.length ? { photos: own, samples: false } : { photos: await samplePhotos(), samples: true }));
  return cached;
}
