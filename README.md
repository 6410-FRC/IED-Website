# EAHS Engineering website

The bilingual (English and Spanish) website for the engineering program at Everett Alvarez High School, built with [SvelteKit](https://svelte.dev/docs/kit) the same way as the WingNuts 6410 site. The whole site is built into plain files; there is no database, no login and no admin page. To change the site, edit the files in this folder.

Pages: Home, Unit 1 to Unit 4, Field Trips and Gallery.

## Run it on your computer

```sh
npm install
npm run dev
```

Open `http://localhost:5173/en/`. The page updates as you save files.

## Change the words on a page

All text lives in `src/content/`. Edit the file, save, and check the page in your browser.

| What | File |
| --- | --- |
| Program name, school name, teacher, room and email (footer) | `src/content/settings/site.yml` |
| Home, Field Trips, Gallery (English) | `src/content/pages/en/*.yml` |
| The same pages in Spanish | `src/content/pages/es/*.yml` |
| A unit: its name, overview, topics, subtopics and student projects, in both languages | `src/content/units/*.yml` |
| Field trips | `src/content/trips/*.yml` |

Menu labels and the "coming soon" notes are in `src/lib/site.ts`.

If a file has a typo or is missing something, `npm run dev` and `npm run build` stop and name the file and the field.

## Common edits

**Add a photo.** Put the picture in `static/images/`, then point to it from the content file. A description (`alt`) is required; add `altEs` for the Spanish description. Until a photo is added, the page shows a "Photo coming soon" block.

```yaml
photo:
  src: /images/unit-1.jpg
  alt: Students sketching a design in their engineering notebooks
  altEs: Estudiantes dibujando un diseño en sus cuadernos de ingeniería
```

**Shrink to fit.** Photos are cropped to fill their box. For a photo that loses something important that way (a tall photo in a wide box, for example), add `fit: shrink` under it. The whole photo then shows, shrunk to fit, with a blurred copy of the same photo filling the empty sides. Delete the line to go back to cropping.

```yaml
photo:
  src: /images/trades-day.jpg
  alt: Students at Santa Cruz Trades Day
  fit: shrink
```

For a logo, use `fit: contain` instead: the whole logo shows on a plain white panel.

Every unit, every topic inside a unit, the Home page sections and each field trip can have a `photo`.

**Change a unit's short line.** Each unit file has two: `lineEn`/`lineEs` show under the title at the top of the unit's page, and `cardEn`/`cardEs` show on the unit's card on the home page. They are separate, so changing one does not change the other.

**Change a topic or subtopic.** Open the unit's file in `src/content/units/`. Each topic has a `number`, a title and a one-line summary in both languages, and a list of `subtopics`.

**Add a student project.** In the unit's file, fill in `projects:` (an example is in the comment above it). The "Student projects" section appears on that unit's page once there is at least one.

**Add a field trip.** Create `src/content/trips/joby-aviation.yml`:

```yaml
nameEn: Trip name
nameEs: Nombre de la excursión
dateEn: March 2027
dateEs: marzo de 2027
location: City, California
bodyEn: One or two sentences about what students saw and did.
bodyEs: Una o dos oraciones sobre lo que vieron e hicieron los estudiantes.
photo:
  src: /images/trip.jpg
  alt: Students on the trip
upcoming: false     # true lists it under "Upcoming trips" instead
```

**Add photos to the gallery.** Every folder inside `static/gallery/` or `static/images/` is a gallery album, named after the folder. Drop photos into a folder and they show in that album, in file-name order; the first photo is the album's cover. To start a new album, make a new folder; it appears on the Gallery page at the next build, with no other file to edit. On GitHub: open the folder, then Add file → Upload files.

- Use JPG or PNG photos. iPhone HEIC photos are skipped because most browsers cannot show them; save them as JPG first.
- Large photos (in `static/images/` too) are shrunk automatically when the site is built, so phone photos can be uploaded as they are. The originals in `static/` are not changed.
- Each folder can have an optional `album.yml`:

```yaml
titleEs: Excursiones   # the album's name on the Spanish page (otherwise the folder name)
order: 5               # its place in the list; albums without a number come last, alphabetically
date: October 2026     # optional, shown under the album name
dateEs: octubre de 2026
descriptions:          # optional descriptions for particular photos, by file name
  "trades-day.jpg":
    alt: Students at Santa Cruz Trades Day
    altEs: Estudiantes en el Día de los Oficios de Santa Cruz
```

Photos without a description are described as "Album name, photo 3" for screen readers. An album folder with no photos yet shows as a "Photo coming soon" stack.

## Publish

The site is at https://eahsengineering.pages.dev (Cloudflare Pages, free tier). The code is at https://github.com/6410-FRC/IED-Website.

```sh
npm run check   # looks for mistakes
npm run build   # builds the site into dist/
git add -A && git commit -m "Describe the change" && git push
```

Pushing to the `main` branch on GitHub rebuilds and publishes the site automatically (`.github/workflows/deploy.yml`) once the `CLOUDFLARE_API_TOKEN` secret has been added to the repository's settings. Until then, publish from this computer after building:

```sh
npx wrangler@4 pages deploy dist --project-name eahsengineering --branch main
```

If the site moves to its own domain, change `SITE_URL` in `src/lib/site.ts`.

## Where things are

- `src/content/` — all page text and lists
- `static/` — pictures and other files served as they are
- `static/gallery/` and folders inside `static/images/` — gallery albums, one folder each
- `scripts/shrink-photos.js` — shrinks large photos after each build
- `src/routes/` — the pages: `/en/…` and `/es/…`
- `src/lib/components/` — page sections, header, footer
- `src/lib/schema.ts` — what each content file must contain
- `src/lib/site.ts` — site address, page addresses, menu labels
- `src/app.css` — all styling

Unit and topic names follow PLTW Introduction to Engineering Design. Do not put student or family information in the website.
