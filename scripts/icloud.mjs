// Copies the photographs of an iCloud link or a shared album into a folder of its own under photos/icloud, where the
// site picks them up. Videos are skipped.
//
//   ICLOUD_ALBUM='https://photos.icloud.com/shared/album/0…' npm run photos
//
// ICLOUD_ALBUM takes either kind of link Photos makes:
// - an iCloud link (Share, then Copy iCloud Link): a fixed set of photographs that Apple stops serving after 30 days.
//   It is copied once, and its photographs stay on the site after the link ends.
// - a shared album with Public Website on (https://www.icloud.com/sharedalbum/#B0…, or the part after the #): every
//   run makes the folder match the album, so ones taken out of the album leave the site.
// The folder is named by a hash of the link, so a new link adds to the site instead of replacing what is there. On
// GitHub the link is a repository secret, and .github/workflows/icloud.yml runs this every hour.
//
// The requests are the ones the link's own page on icloud.com makes; Apple does not document them. iCloud serves
// the files with their GPS position in and the repository is public, so each is saved again without any metadata,
// by sharp as the build does for the site's images; the caption and camera settings the site shows go to the
// folder's photos.json instead.
import exifr from 'exifr';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// The tags src/lib/photos.ts reads from a photograph's metadata.
const TAGS = ['title', 'ObjectName', 'Headline', 'ImageDescription', 'City', 'city', 'Country', 'country', 'Make', 'Model',
  'LensModel', 'FocalLength', 'FNumber', 'ExposureTime', 'ISO', 'DateTimeOriginal'];
const BATCH = 25; // photographs downloaded at a time; a shared album's download links expire soon after they are given

// A share.icloud.com link redirects, and is followed by hand: fetch drops the part after the #, which holds the token.
// Link shorteners behind Cloudflare refuse the request, so the link goes in as Photos gives it.
async function parse(link) {
  if (/^[0-9A-Za-z]+$/.test(link)) return { kind: 'album', token: link };
  let url = /^https?:\/\//.test(link) ? link : `https://${link}`;
  for (let hop = 0; hop < 5; hop++) {
    const album = url.match(/\/sharedalbum\/[^#]*#([0-9A-Za-z]+)/)?.[1];
    if (album) return { kind: 'album', token: album };
    const shared = url.match(/\/(?:shared\/album\/|photos\/#\/?)([\w-]+)/)?.[1];
    if (shared) return { kind: 'link', token: shared };
    const res = await fetch(url, { redirect: 'manual' });
    if (!res.headers.has('location')) break;
    url = new URL(res.headers.get('location'), url).href;
  }
  throw new Error(`ICLOUD_ALBUM leads to ${url}, not to an iCloud link or a shared album: paste the link as Photos gives it`);
}

// Shared albums sit on numbered servers; any of them answers 330 with the one that holds the album.
let host = 'p23-sharedstreams.icloud.com';

async function post(token, path, body) {
  for (let hop = 0; hop < 3; hop++) {
    const res = await fetch(`https://${host}/${token}/sharedstreams/${path}`, { method: 'POST', body: JSON.stringify(body) });
    if (res.status !== 330) {
      if (res.ok) return res.json();
      throw new Error(`iCloud answered ${res.status}${res.status === 404 ? ': is Public Website on in the album settings?' : ''}`);
    }
    host = (await res.json())['X-Apple-MMe-Host'];
    if (!/^p\d+-sharedstreams\.icloud\.com$/.test(host)) throw new Error(`iCloud moved the album to ${host}`);
  }
  throw new Error('iCloud kept moving the album');
}

async function sharedAlbum(token) {
  const album = await post(token, 'webstream', { streamCtag: null });
  // The largest rendition: 2048 px on the long side for most, more for a panorama.
  const largest = (p) => Object.values(p.derivatives).reduce((a, b) => (b.width * b.height > a.width * a.height ? b : a));
  return {
    title: album.streamName,
    items: album.photos.length,
    photos: album.photos
      .filter((p) => p.mediaAssetType !== 'video')
      .map((p) => ({ file: `${p.photoGuid.toLowerCase()}.jpg`, guid: p.photoGuid, checksum: largest(p).checksum, caption: p.caption, date: p.dateCreated })),
    async urls(batch) {
      const { items, locations } = await post(token, 'webasseturls', { photoGuids: batch.map((p) => p.guid) });
      return batch.map((p) => {
        const item = items[p.checksum];
        if (!item) throw new Error(`iCloud sent no download link for ${p.file}`);
        const { scheme, hosts } = locations[item.url_location];
        return `${scheme}://${hosts[0]}${item.url_path}`;
      });
    },
  };
}

async function cloudKit(url, body) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(`iCloud answered ${res.status}: ${await res.text()}`);
  return res.json();
}

// An iCloud link is a CloudKit share: resolving it gives a token for reading it and the server it sits on.
async function iCloudLink(id) {
  const db = 'database/1/com.apple.photos.cloud/production';
  const [share] = (await cloudKit(`https://ckdatabasews.icloud.com/${db}/public/records/resolve?remapEnums=true&sharing_url_key=${id}`, {
    shortGUIDs: [{ value: id }],
  })).results;
  if (!share.anonymousPublicAccess) throw new Error(`iCloud does not open the link: ${share.reason ?? 'it asks for an Apple Account'}`);
  const { token, databasePartition } = share.anonymousPublicAccess;
  const query = `${databasePartition}/${db}/shared/records/query?remapEnums=true&sharing_url_key=${id}&publicAccessAuthToken=${encodeURIComponent(token)}`;
  // Each photograph comes as an asset (what Photos shows, with the edit if there is one) and its master (the file).
  // A page holds up to 100 assets, and startRank counts assets.
  const records = [];
  for (let rank = 0; ; ) {
    const page = await cloudKit(query, {
      zoneID: share.zoneID,
      resultsLimit: 200,
      query: {
        recordType: 'CPLAssetAndMasterByAddedDate',
        filterBy: [
          { fieldName: 'direction', comparator: 'EQUALS', fieldValue: { type: 'STRING', value: 'ASCENDING' } },
          { fieldName: 'startRank', comparator: 'EQUALS', fieldValue: { type: 'INT64', value: rank } },
        ],
      },
    });
    const assets = page.records.filter((r) => r.recordType === 'CPLAsset').length;
    if (!assets) break;
    records.push(...page.records);
    rank += assets;
  }
  const masters = new Map(records.filter((r) => r.recordType === 'CPLMaster').map((r) => [r.recordName, r.fields]));
  const assets = records.filter((r) => r.recordType === 'CPLAsset');
  const photos = assets.flatMap(({ recordName, fields: a }) => {
    const m = masters.get(a.masterRef.value.recordName);
    if (/movie|video/i.test(m.itemType.value)) return [];
    // The medium JPEG, 1800 to 2400 px on the long side and with the camera's EXIF: the edited one when there is an
    // edit, the original when the photograph is no larger than that.
    const { fileChecksum, downloadURL } = (a.resJPEGMedRes ?? m.resJPEGMedRes ?? m.resOriginalRes).value;
    return [{
      file: `${recordName.toLowerCase()}.jpg`,
      checksum: fileChecksum,
      url: downloadURL.replace('${f}', 'photo.jpg'),
      caption: a.extendedDescEnc && Buffer.from(a.extendedDescEnc.value, 'base64').toString(), // the caption in Photos
      date: new Date(a.assetDate.value).toISOString(),
    }];
  });
  return { title: share.share.fields['cloudkit.title'].value, items: assets.length, photos, urls: async (batch) => batch.map((p) => p.url) };
}

async function copy(album, dir) {
  const indexFile = `${dir}photos.json`;
  const before = existsSync(indexFile) ? JSON.parse(readFileSync(indexFile, 'utf8')) : {};
  const index = {};
  const todo = [];
  const seen = new Set(); // a photograph in the album twice is copied once
  for (const p of album.photos) {
    if (seen.has(p.checksum)) continue;
    seen.add(p.checksum);
    const kept = before[p.file];
    if (kept?.checksum === p.checksum && existsSync(dir + p.file)) index[p.file] = kept;
    else todo.push(p);
  }

  await mkdir(dir, { recursive: true });
  for (let i = 0; i < todo.length; i += BATCH) {
    const batch = todo.slice(i, i + BATCH);
    const urls = await album.urls(batch);
    await Promise.all(
      batch.map(async (p, j) => {
        const res = await fetch(urls[j]);
        if (!res.ok) throw new Error(`Downloading ${p.file} failed: ${res.status}`);
        const original = Buffer.from(await res.arrayBuffer());
        const tags = (await exifr.parse(original, { tiff: true, exif: true, xmp: true, iptc: true, gps: false }).catch(() => undefined)) ?? {};
        // Saved again with no metadata at all: turned upright, converted to sRGB, the GPS position gone.
        await sharp(original).rotate().jpeg({ quality: 90, mozjpeg: true }).toFile(dir + p.file);
        const caption = p.caption?.trim();
        index[p.file] = {
          checksum: p.checksum,
          ...Object.fromEntries(TAGS.filter((t) => tags[t] != null).map((t) => [t, tags[t]])),
          ...(caption && { title: caption }),
          // A screenshot or an exported edit may have lost the date taken; iCloud still knows it.
          DateTimeOriginal: tags.DateTimeOriginal ?? p.date,
        };
      }),
    );
  }

  const removed = (await readdir(dir)).filter((f) => f.endsWith('.jpg') && !(f in index));
  await Promise.all(removed.map((f) => unlink(dir + f)));
  const sorted = Object.fromEntries(Object.entries(index).sort(([a], [b]) => a.localeCompare(b)));
  // Written last: for an iCloud link it marks the copy as done.
  await writeFile(indexFile, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(
    `"${album.title}": photographs ${Object.keys(index).length}, downloaded ${todo.length}, removed ${removed.length},`,
    `videos skipped ${album.items - album.photos.length}.`,
  );
}

const link = process.env.ICLOUD_ALBUM?.trim();
if (!link) throw new Error('Set ICLOUD_ALBUM to an iCloud link or a shared album link');
const { kind, token } = await parse(link);
// The link itself stays private: it opens the originals, GPS position and all.
const dir = fileURLToPath(new URL(`../photos/icloud/${createHash('sha256').update(token).digest('hex').slice(0, 12)}/`, import.meta.url));
if (kind === 'link' && existsSync(`${dir}photos.json`)) console.log(`This iCloud link is in ${dir} already; a link never changes.`);
else await copy(kind === 'link' ? await iCloudLink(token) : await sharedAlbum(token), dir);
