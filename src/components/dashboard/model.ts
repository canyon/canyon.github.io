// What the dashboard shows and stages: the library as built, plus changes held in the page until they are published.
import type { Change, EditChange, NewPhoto, Tags } from '@/lib/github';
import type { LibraryPhoto } from '@/lib/library';

export type { LibraryPhoto };

/** A photograph added in this page: it has its JPEG and tags until it is published. */
export interface Upload extends LibraryPhoto {
  jpeg: Blob;
  tags: Tags;
  /** A GPS position was in the original; the saved JPEG has none. */
  gps: boolean;
}

/** What the owner typed or toggled, as typed. A title or place of '' means the original one. */
export interface Patch {
  title?: string;
  place?: string;
  hidden?: boolean;
  featured?: boolean;
  cover?: boolean;
}

export interface Staged {
  patches: Record<string, Patch>;
  deletes: Record<string, true>;
  uploads: Upload[];
}

export const emptyStaged: Staged = { patches: {}, deletes: {}, uploads: [] };

export type State = 'new' | 'edited' | 'hidden' | 'deleting';

export interface Row {
  /** With the staged changes applied. */
  photo: LibraryPhoto;
  /** As committed (an upload is its own base). */
  base: LibraryPhoto;
  /** Only the keys that differ from base. */
  patch: Patch;
  state?: State;
  upload?: Upload;
}

export const deletable = (p: LibraryPhoto) => p.source !== 'icloud';

export function derive(base: LibraryPhoto, staged: Staged, upload?: Upload): Row {
  const raw = staged.patches[base.id] ?? {};
  const photo: LibraryPhoto = { ...base };
  const patch: Patch = {};
  if (raw.title !== undefined) {
    photo.title = raw.title.trim() || base.original.title;
    if (photo.title !== base.title) patch.title = raw.title;
  }
  if (raw.place !== undefined) {
    photo.place = raw.place.trim() || base.original.place;
    if (photo.place !== base.place) patch.place = raw.place;
  }
  if (raw.hidden !== undefined && raw.hidden !== base.hidden) patch.hidden = photo.hidden = raw.hidden;
  if (raw.featured !== undefined && raw.featured !== base.featured) patch.featured = photo.featured = raw.featured;
  if (raw.cover !== undefined && raw.cover !== base.cover) patch.cover = photo.cover = raw.cover;

  let state: State | undefined;
  if (staged.deletes[base.id]) state = 'deleting';
  else if (upload) state = 'new';
  else if (patch.hidden === true) state = 'hidden';
  else if (Object.keys(patch).length) state = 'edited';
  return { photo, base, patch, state, upload };
}

/** New uploads first, then the library, each with its staged changes applied. */
export function rows(photos: LibraryPhoto[], staged: Staged): Row[] {
  // The home page has one cover: making one photograph the cover takes it from the one that had it.
  const all = [...staged.uploads, ...photos];
  const taking = all.find((p) => staged.patches[p.id]?.cover === true && !p.cover);
  const patches = { ...staged.patches };
  if (taking) for (const p of all) if (p.cover && p.id !== taking.id) patches[p.id] = { ...patches[p.id], cover: false };
  const next = { ...staged, patches };
  return [...staged.uploads.map((u) => derive(u, next, u)), ...photos.map((p) => derive(p, next))];
}

export interface Summary {
  total: number;
  counts: Record<'added' | 'edited' | 'hidden' | 'shown' | 'deleted', number>;
}

export function summarize(all: Row[]): Summary {
  const counts = { added: 0, edited: 0, hidden: 0, shown: 0, deleted: 0 };
  let total = 0;
  for (const r of all) {
    if (!r.state) continue;
    total++;
    if (r.state === 'new') counts.added++;
    else if (r.state === 'deleting') counts.deleted++;
    else {
      if (r.patch.hidden === true) counts.hidden++;
      if (r.patch.hidden === false) counts.shown++;
      if (r.patch.title !== undefined || r.patch.place !== undefined || r.patch.featured !== undefined || r.patch.cover !== undefined) counts.edited++;
    }
  }
  return { total, counts };
}

/** "Banff, Canada" is City Banff and Country Canada: the split is at the last comma. */
export function placeTags(place: string | undefined): Tags {
  const text = place?.trim();
  if (!text) return {};
  const at = text.lastIndexOf(',');
  return at < 0 ? { City: text } : { City: text.slice(0, at).trim(), Country: text.slice(at + 1).trim() };
}

/** The staged rows as what the commit writes. */
export function toChange(all: Row[]): Change {
  const change: Change = { edits: {}, deleted: [], added: [] };
  for (const { photo, base, patch, state, upload } of all) {
    if (state === 'deleting') {
      if (!upload) change.deleted.push(base.id);
      continue;
    }
    const edit: EditChange = {};
    if (upload) {
      const tags: Tags = { ...upload.tags };
      delete tags.title;
      delete tags.City;
      delete tags.Country;
      if (photo.title) tags.title = photo.title;
      Object.assign(tags, placeTags(photo.place));
      change.added.push({ id: upload.id, jpeg: upload.jpeg, tags } satisfies NewPhoto);
      if (photo.hidden) edit.hidden = true;
      if (photo.featured) edit.featured = true;
      if (photo.cover) edit.cover = true;
    } else {
      // An edit that brings back the original is dropped from edits.json instead of repeating it.
      if (patch.title !== undefined) edit.title = photo.title && photo.title !== base.original.title ? photo.title : null;
      if (patch.place !== undefined) edit.place = photo.place && photo.place !== base.original.place ? photo.place : null;
      if (patch.hidden !== undefined) edit.hidden = patch.hidden ? true : null;
      if (patch.featured !== undefined) edit.featured = patch.featured ? true : null;
      if (patch.cover !== undefined) edit.cover = patch.cover ? true : null;
    }
    if (Object.keys(edit).length) change.edits[base.id] = edit;
  }
  return change;
}

/** What the library looks like once a change is published: the staged rows without the deleted ones. */
export const committed = (all: Row[]): LibraryPhoto[] => all.filter((r) => r.state !== 'deleting').map((r) => r.photo);

// --- display -----------------------------------------------------------------------------------------------------

export const label = (p: LibraryPhoto) => p.title || p.file;

const date = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
export const formatDate = (iso?: string) => (iso ? date.format(new Date(iso)) : 'Unknown');

export const yearOf = (iso?: string) => (iso ? new Date(iso).getUTCFullYear() : undefined);

const ago = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
export function relativeTime(iso: string, now = Date.now()) {
  const seconds = Math.round((new Date(iso).getTime() - now) / 1000);
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [unit, size] of units) if (Math.abs(seconds) >= size) return ago.format(Math.round(seconds / size), unit);
  return 'just now';
}
