# canyon.github.io

The personal site of Raymond (Yongqi) Pi, 皮永琪: software developer at Ford in Ottawa, photographer on weekends.
Live at **[canyon.github.io](https://canyon.github.io/)**.

It is also a template. Fork it, rewrite one file, and GitHub Pages publishes yours, photo dashboard included.

![The home page in the light theme](.github/readme/home.webp)

## Opinions

The site follows a few rules. Keep them, or fork it and break them on purpose.

- **One file of words.** Every sentence, figure, link and picture outside `photos/` is in
  [`src/data/content.ts`](src/data/content.ts). The components only lay it out.
- **The name is the headline.** The hero sets it edge to edge, with the name in its own script beside it, and the
  footer closes on it.
- **Numbers, not adjectives.** Work is told as before and after: a crash that hit CI 4–8 times a day, then 0 times in
  50,000 reruns; a log line traced to its source in 3.1 s, down from 95–288 s. No skill bars, no "passionate about".
- **A ruled sheet.** Hairline rails, a + where each rule crosses them, crop marks around photographs, Geist and Geist
  Mono, one signal colour. Light by default. Dark when you choose it, remembered, and never flashed on load.
- **Motion that shows something.** Hover the hero photograph, or touch and hold it on a phone, and a lens reads it as
  type. Figures roll into place digit by digit as they scroll in. The CI board reruns a flaky test 200 times, before
  the fix and after. Reduced motion turns all of it off.
- **The repository is the database.** Photographs and their edits are files in `photos/`. The dashboard commits to the
  repository from the browser, and GitHub Actions publishes the result: no server, no CMS, no bill.

## Built with

[Astro](https://astro.build) 7, static · [React](https://react.dev) 19 islands · [Tailwind CSS](https://tailwindcss.com) 4 ·
[shadcn/ui](https://ui.shadcn.com) on Radix · [cmdk](https://github.com/pacocoursey/cmdk) ·
[PhotoSwipe](https://photoswipe.com) · [Recharts](https://recharts.org) · [sharp](https://sharp.pixelplumbing.com) and
[exifr](https://github.com/MikeKovarik/exifr) · GitHub Pages and Actions

## Make it yours

1. **Use this template** (or fork). Name the repository `<you>.github.io` to publish at the root, or anything else to
   publish at `<you>.github.io/<name>/`: [`astro.config.mjs`](astro.config.mjs) works out the address and base path
   from the repository's name.
2. Settings > Pages > Build and deployment > Source: **GitHub Actions**.
3. Rewrite [`src/data/content.ts`](src/data/content.ts): profile, hero, figures, about, work, experience, contact.
   Swap the pictures it imports from `src/assets/` (portrait in `me/`, logos in `logos/`, screenshots in `work/`), and
   the icons in `public/`. Then fit your name (below).
4. Delete `photos/icloud/` and `photos/edits.json`, then add your own photographs (below). Until the first one
   arrives, the site shows the credited samples in `photos/samples/`.
5. Push. The **Deploy** workflow type-checks, builds and publishes. Pull requests get the same check and build,
   without publishing.

A custom domain goes in the repository variable `SITE_URL` (Settings > Secrets and variables > Actions > Variables),
for example `https://example.com`, as well as in the Pages settings. The colours are the tokens in
[`src/styles/global.css`](src/styles/global.css), light and dark; `--signal` is the one accent.

### Your name

The hero and the footer set `profile.name` across the full width of the page. CSS can't measure text, so
`profile.fit` holds the name's width in em. Open the home page in a window wider than 800px, run this in the browser
console, and copy the two numbers into `profile.fit`:

```js
const w = document.querySelector('.wordmark'), em = parseFloat(getComputedStyle(w).fontSize);
const [a, b] = [...w.querySelectorAll('.ink')].map((e) => e.getBoundingClientRect());
const fit = (px) => Math.ceil((px / em - 0.07) * 100) / 100;
console.log({ line: fit(b.right - a.left), stack: fit(Math.max(a.width, b.width)) });
```

`profile.native` is the name in its own script, drawn from a subset of Noto Sans CJK SC Bold that holds only its
three characters. Set it to `undefined` to leave it out, or cut a subset of a font for your name's script with
[fonttools](https://github.com/fonttools/fonttools), then measure again:

```sh
pip install fonttools brotli
pyftsubset NotoSansCJKsc-Bold.otf --text='皮永琪' --flavor=woff2 --output-file=src/assets/fonts/native.woff2
```

## Photographs

Three ways in. All of them end as files in `photos/`, read with their EXIF at build time
([`src/lib/photos.ts`](src/lib/photos.ts)).

| Way | How | Lands in |
| --- | --- | --- |
| Commit files | Put JPEG, PNG, WebP or AVIF files in `photos/` and push. | `photos/` |
| iCloud | Set the repository secret `ICLOUD_ALBUM` to an iCloud link or a shared album with Public Website on. The **iCloud photos** workflow copies it every hour, or when started from Actions or the dashboard, and republishes when something changed. Without the secret it skips. | `photos/icloud/<link>/` |
| Dashboard | Add, at `/dashboard`. Photographs are resized in the browser before upload. | `photos/uploads/` |

iCloud and dashboard copies are saved without metadata, so no GPS position reaches the public repository; the
camera settings are kept in the `photos.json` beside them. To copy an album from your own machine:

```sh
ICLOUD_ALBUM='https://www.icloud.com/sharedalbum/#B0…' npm run photos
```

## Dashboard

`/dashboard` is a photo manager in the browser, adapted from
[ECarry/photography-website](https://github.com/ECarry/photography-website): an overview with charts, the library
(title, place, hide, feature, set as cover, delete), uploads, and the sync and deploy runs. The footer and the ⌘K menu
link to it; search engines are asked to skip it.

Anyone can open it and look. To publish, connect it in Settings with a
[fine-grained token](https://github.com/settings/personal-access-tokens/new):

| Setting | Value |
| --- | --- |
| Repository access | Only select repositories: this one |
| Contents | Read and write |
| Actions | Read and write |

The token stays in your browser, for the session unless you ask it to remember. Changes are staged in the page and
published as one commit, and the Deploy workflow rebuilds the site from it. Edits go to `photos/edits.json`, keyed by
the path under `photos/`.

## Develop

Node 24 ([`.nvmrc`](.nvmrc)).

```sh
npm ci
npm run dev       # http://localhost:4321
npm run build     # astro check, then the static site in dist/
npm run preview
```

Locally the dashboard talks to `canyon/canyon.github.io`; run `GITHUB_REPOSITORY=<you>/<repo> npm run dev` to point it
at yours. On Actions it is set for you.

```
src/data/content.ts         every word and picture on the site
src/components/site/        the home page's sections
src/components/dashboard/   the dashboard, one React island
src/components/ui/          shadcn/ui components
src/lib/photos.ts           photos/ and their EXIF, merged with photos/edits.json
src/lib/github.ts           the dashboard's GitHub client
src/styles/global.css       tokens, rails, crop marks, type
scripts/icloud.mjs          copies an iCloud link or shared album
.github/workflows/          deploy.yml, icloud.yml
```

![The dashboard in the dark theme](.github/readme/dashboard.webp)

## Credits

[shadcn/ui](https://ui.shadcn.com) for the components, [ECarry/photography-website](https://github.com/ECarry/photography-website)
(MIT) for the dashboard's shape, [Geist](https://vercel.com/font) for the type, and
[Noto Sans CJK](https://github.com/notofonts/noto-cjk) (SIL Open Font License 1.1) for the name in its own script. The
sample photographs are from Unsplash, credited in [`photos/samples/credits.json`](photos/samples/credits.json); the
found pictures in the work section are credited in [`src/assets/found/credits.json`](src/assets/found/credits.json).

## Licence

The code is [MIT](LICENSE). The words, the portrait and my photographs are mine: replace them with yours.
