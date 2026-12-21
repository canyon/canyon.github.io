// Every photograph the site shows, newest first, with the camera settings read from its EXIF:
// - photos/*.jpg (or png, webp, avif): files committed as they are, metadata read from the file itself;
// - photos/icloud/<link>/*.jpg: copies of an iCloud link or shared album (scripts/icloud.mjs);
// - photos/uploads/*.jpg: photographs added from the dashboard (/dashboard).
// The last two are saved without metadata, so no GPS position reaches the public repository; the tags read from
// each original are kept in the photos.json beside it. photos/edits.json holds what the dashboard changed: a title,
// a place, hidden (kept off the site), featured (opens the home page's row) or cover (the home page's photograph, one
// at most; without one, the newest featured photograph), keyed by the path under photos/.
// Until the first photograph arrives, the site shows the credited samples in photos/samples.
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

export interface Edit {
  title?: string;
  place?: string;
  hidden?: boolean;
  featured?: boolean;
  cover?: boolean;
}

export type Source = 'file' | 'icloud' | 'upload' | 'sample';

export interface Photo {
  /** Path under photos/, the key of photos/edits.json. */
  id: string;
  file: string;
  source: Source;
  image: ImageMetadata;
  alt: string;
  /** Shown under the photograph in the lightbox. */
  caption: string;
  large: { src: string; width: number; height: number };
  title?: string;
  place?: string;
  date?: string;
  /** Milliseconds since 1970, when the date taken is known. */
  taken?: number;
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
  original: { title?: string; place?: string };
  credit?: Credit;
}

const OWN = import.meta.glob<ImageMetadata>(
  ['/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}', '/photos/icloud/*/*.jpg', '/photos/uploads/*.jpg'],
  { eager: true, import: 'default' },
);
const INDEXES = import.meta.glob<Record<string, Record<string, unknown>>>(
  ['/photos/icloud/*/photos.json', '/photos/uploads/photos.json'],
  { eager: true, import: 'default' },
);
const EDITS: Record<string, Edit> =
  Object.values(import.meta.glob<Record<string, Edit>>('/photos/edits.json', { eager: true, import: 'default' }))[0] ?? {};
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

const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : undefined);

async function readExif(file: string) {
  const index = INDEXES[`${path.dirname(file)}/photos.json`];
  const indexed = index?.[path.basename(file)];
  // gps: false keeps positions out of the build entirely; the resized images carry no metadata either.
  const tags = indexed
    ? { ...indexed, DateTimeOriginal: indexed.DateTimeOriginal ? new Date(indexed.DateTimeOriginal as string) : undefined }
    : await exifr
        .parse(path.join(process.cwd(), file), { tiff: true, exif: true, xmp: true, iptc: true, gps: false })
        .catch(() => undefined);
  if (!tags) return {};
  const make = text(tags.Make);
  const model = text(tags.Model);
  const camera = model && make && !model.toLowerCase().startsWith(make.split(' ')[0].toLowerCase()) ? `${make} ${model}` : model ?? make;
  // A phone names its lens after itself, its focal length and its aperture: "iPhone 16 back dual wide camera 5.96mm
  // f/1.6" is the lens "back dual wide camera", which the settings leave out (the camera's name says as much).
  const lensModel = text(tags.LensModel);
  const own = Boolean(model && lensModel?.startsWith(model));
  const lens = own ? lensModel?.slice(model?.length).replace(/\s+[\d.]+mm f\/[\d.]+$/, '').trim() : lensModel;
  const focal = num(tags.FocalLength);
  const aperture = num(tags.FNumber);
  const exposure = num(tags.ExposureTime);
  const iso = num(tags.ISO);
  const settings = [
    own ? undefined : lens,
    focal && `${Math.round(focal)} mm`,
    aperture && `f/${aperture}`,
    exposure && (exposure >= 1 ? `${exposure} s` : `1/${Math.round(1 / exposure)} s`),
    iso && `ISO ${iso}`,
  ]
    .filter(Boolean)
    .join(', ');
  const taken = tags.DateTimeOriginal instanceof Date && !Number.isNaN(tags.DateTimeOriginal.getTime()) ? tags.DateTimeOriginal : undefined;
  return {
    title: text(tags.title) ?? text(tags.ObjectName) ?? text(tags.Headline) ?? text(tags.ImageDescription),
    place: [text(tags.City) ?? text(tags.city), text(tags.Country) ?? text(tags.country)].filter(Boolean).join(', ') || undefined,
    taken: taken?.getTime(),
    camera,
    lens: lens || undefined,
    focal,
    aperture,
    exposure,
    iso,
    settings: settings || undefined,
  };
}

async function large(image: ImageMetadata) {
  const width = Math.min(LARGE, image.width);
  const out = await getImage({ src: image, width, format: 'webp', quality: 82 });
  return { src: out.src, width, height: Math.round((image.height * width) / image.width) };
}

function sourceOf(id: string): Source {
  if (id.startsWith('icloud/')) return 'icloud';
  if (id.startsWith('uploads/')) return 'upload';
  return 'file';
}

async function ownPhotos(): Promise<Photo[]> {
  const read = await Promise.all(
    Object.entries(OWN).map(async ([file, image]): Promise<Photo> => {
      const id = file.slice('/photos/'.length);
      const meta = await readExif(file);
      const edit = EDITS[id] ?? {};
      const title = edit.title?.trim() || meta.title;
      const place = edit.place?.trim() || meta.place;
      const date = meta.taken ? new Date(meta.taken).toLocaleDateString('en-CA', { year: 'numeric', month: 'long' }) : undefined;
      const words = [title, place, date].filter(Boolean).join(', ');
      const kit = [meta.camera, meta.settings].filter(Boolean).join(', ');
      return {
        ...meta,
        id,
        file: path.basename(file),
        source: sourceOf(id),
        image,
        alt: title ?? `Photograph${place ? ` taken in ${place}` : ''}${date ? `, ${date}` : ''}`,
        caption: [words, kit].filter(Boolean).join('. '),
        large: await large(image),
        title,
        place,
        date,
        hidden: edit.hidden === true,
        featured: edit.featured === true,
        cover: edit.cover === true,
        original: { title: meta.title, place: meta.place },
      };
    }),
  );
  return read.sort((a, b) => (b.taken ?? 0) - (a.taken ?? 0) || a.id.localeCompare(b.id));
}

async function samplePhotos(): Promise<Photo[]> {
  return Promise.all(
    Object.entries(SAMPLES).map(async ([file, image]): Promise<Photo> => {
      const name = path.basename(file);
      const credit = CREDITS[name];
      return {
        id: `samples/${name}`,
        file: name,
        source: 'sample',
        image,
        alt: credit?.title ?? 'Sample photograph',
        caption: credit ? `${credit.title}. Sample photograph by ${credit.author}, ${credit.licence}.` : 'Sample photograph.',
        large: await large(image),
        title: credit?.title,
        hidden: false,
        featured: false,
        cover: false,
        original: { title: credit?.title },
        credit,
      };
    }),
  );
}

let library: Promise<Photo[]> | undefined;

/** Every photograph of the owner's, hidden ones included: what the dashboard manages. */
export function loadLibrary() {
  library ??= ownPhotos();
  return library;
}

/** What the site shows: the owner's photographs minus the hidden ones, or the samples until there are any. */
export async function loadPhotos(): Promise<{ photos: Photo[]; samples: boolean }> {
  const shown = (await loadLibrary()).filter((p) => !p.hidden);
  return shown.length ? { photos: shown, samples: false } : { photos: await samplePhotos(), samples: true };
}

/** The home page's order: the cover, the featured photographs, then the rest, newest first within each. The first is
 *  the hero's. */
export async function loadHome(): Promise<{ photos: Photo[]; samples: boolean }> {
  const { photos, samples } = await loadPhotos();
  const rank = (p: Photo) => (p.cover ? 0 : p.featured ? 1 : 2);
  return { photos: photos.toSorted((a, b) => rank(a) - rank(b)), samples };
}
