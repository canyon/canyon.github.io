// Turns a chosen file into something the repository can hold: a JPEG without any metadata (so no GPS position
// reaches the public repository) and the tags read from the original, in the shape scripts/icloud.mjs writes.
import exifr from 'exifr';
import type { Tags } from '@/lib/github';
import type { Upload } from './model';

const LONG_EDGE = 4096;
const ACCEPTED = /^image\/(jpeg|png|webp|avif)$/;
const HEIC = /\.hei[cf]$|^image\/hei[cf]/i;

const HEIC_MESSAGE =
  'Export it as JPEG first (on iPhone: Settings > Camera > Formats > Most Compatible) or add it through the iCloud album';

const text = (value: unknown): string | undefined => {
  if (typeof value === 'string') return value.trim() || undefined;
  if (Array.isArray(value)) return text(value[0]);
  if (value && typeof value === 'object' && 'value' in value) return text(value.value);
  return undefined;
};
const num = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? value : undefined);

/** Why a file cannot be added, or undefined when it can. */
export function rejection(file: File): string | undefined {
  if (HEIC.test(file.name) || HEIC.test(file.type)) return `${file.name}: HEIC cannot be read by most browsers. ${HEIC_MESSAGE}`;
  if (!ACCEPTED.test(file.type)) return `${file.name} is not a JPEG, PNG, WebP or AVIF image`;
}

const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');

function formatSettings(focal?: number, aperture?: number, exposure?: number, iso?: number) {
  return [
    focal && `${Math.round(focal)} mm`,
    aperture && `f/${aperture}`,
    exposure && (exposure >= 1 ? `${exposure} s` : `1/${Math.round(1 / exposure)} s`),
    iso && `ISO ${iso}`,
  ]
    .filter(Boolean)
    .join(', ');
}

export async function prepare(file: File): Promise<Upload> {
  // Tags and GPS are read from the original; the position never goes into the tags.
  const [raw, gps] = await Promise.all([
    exifr.parse(file, { tiff: true, exif: true, xmp: true, iptc: true, gps: false }).catch(() => undefined),
    exifr.gps(file).catch(() => undefined),
  ]);
  const t: Record<string, unknown> = raw ?? {};

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error(`${file.name} could not be read as an image`);
  });
  const scale = Math.min(1, LONG_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d')!;
  context.fillStyle = '#fff'; // a PNG or WebP with transparency has no transparent JPEG
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const jpeg = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.9));
  if (!jpeg) throw new Error(`${file.name} could not be converted to JPEG`);

  // EXIF times carry no zone: keep the digits as written, as the build does.
  const read = t.DateTimeOriginal instanceof Date && !Number.isNaN(t.DateTimeOriginal.getTime()) ? t.DateTimeOriginal : undefined;
  const taken = read && new Date(Date.UTC(read.getFullYear(), read.getMonth(), read.getDate(), read.getHours(), read.getMinutes(), read.getSeconds()));
  const make = text(t.Make);
  const model = text(t.Model);
  const camera = model && make && !model.toLowerCase().startsWith(make.split(' ')[0].toLowerCase()) ? `${make} ${model}` : (model ?? make);
  const focal = num(t.FocalLength);
  const aperture = num(t.FNumber);
  const exposure = num(t.ExposureTime);
  const iso = num(t.ISO);
  const lens = text(t.LensModel);
  const title = text(t.title) ?? text(t.ObjectName) ?? text(t.Headline) ?? text(t.ImageDescription);
  const city = text(t.City) ?? text(t.city);
  const country = text(t.Country) ?? text(t.country);

  const tags: Tags = {};
  const put = (key: string, value: string | number | undefined) => value !== undefined && (tags[key] = value);
  put('Make', make);
  put('Model', model);
  put('LensModel', lens);
  put('FocalLength', focal);
  put('FNumber', aperture);
  put('ExposureTime', exposure);
  put('ISO', iso);
  put('DateTimeOriginal', taken?.toISOString());
  put('title', title);
  put('City', city);
  put('Country', country);

  const place = [city, country].filter(Boolean).join(', ') || undefined;
  const day = (taken ?? new Date()).toISOString().slice(0, 10);
  const id = `uploads/${day}-${hex()}.jpg`;
  const url = URL.createObjectURL(jpeg);
  return {
    id,
    file: id.slice('uploads/'.length),
    source: 'upload',
    thumb: url,
    src: url,
    width,
    height,
    title,
    place,
    taken: taken?.toISOString(),
    camera,
    lens,
    focal,
    aperture,
    exposure,
    iso,
    settings: formatSettings(focal, aperture, exposure, iso) || undefined,
    hidden: false,
    featured: false,
    cover: false,
    original: {},
    jpeg,
    tags,
    gps: Boolean(gps),
  };
}

export const release = (upload: Upload) => URL.revokeObjectURL(upload.src);
