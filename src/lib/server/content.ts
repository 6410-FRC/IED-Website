/** Reads the hand-edited YAML files in src/content/ when the site is built. */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import type { z } from 'zod';
import { albumFolderSchema, pageSchemas, settingsSchema, tripSchema, unitSchema, type ContentPage, type PageContent, type Settings } from '#lib/schema.ts';
import type { Locale } from '#lib/site.ts';

const files = import.meta.glob<string>('/src/content/**/*.yml', { query: '?raw', import: 'default', eager: true });

function check<S extends z.ZodType>(schema: S, value: unknown, file: string): z.infer<S> {
	const result = schema.safeParse(value);
	if (result.success) return result.data;
	const problems = result.error.issues.map((issue) => `  - ${issue.path.join('.') || '(file)'}: ${issue.message}`).join('\n');
	throw new Error(`Problem in ${file.slice(1)}:\n${problems}`);
}

function readYaml(file: string): unknown {
	try { return parse(files[file]!) ?? {}; }
	catch (e) { throw new Error(`Could not read ${file.slice(1)}: ${(e as Error).message}`); }
}

/** Every file in one content folder, parsed and checked. */
function folder<S extends z.ZodType>(dir: string, schema: S): z.infer<S>[] {
	const prefix = `/src/content/${dir}/`;
	return Object.keys(files)
		.filter((file) => file.startsWith(prefix))
		.sort()
		.map((file) => check(schema, readYaml(file), file));
}

export function getSettings(): Settings {
	return check(settingsSchema, readYaml('/src/content/settings/site.yml'), '/src/content/settings/site.yml');
}

export function getPage<P extends ContentPage>(page: P, locale: Locale): PageContent<P> {
	const file = `/src/content/pages/${locale}/${page}.yml`;
	if (!(file in files)) throw new Error(`Missing content file: ${file.slice(1)}`);
	return check(pageSchemas[page], readYaml(file), file) as PageContent<P>;
}

/** The four units, in order. */
export const getUnits = () => folder('units', unitSchema).sort((a, b) => a.number - b.number);

export const getTrips = () => folder('trips', tripSchema).sort((a, b) => a.order - b.order || a.nameEn.localeCompare(b.nameEn));

/** Picture files a gallery folder can hold. HEIC (iPhone) photos are skipped: most browsers cannot show them. */
const PHOTO = /\.(jpe?g|png|webp|gif|avif)$/i;
const HEIC = /\.hei[cf]$/i;
/** Folders whose sub-folders become gallery albums, and the web address each is served from. */
const ALBUM_ROOTS = [{ dir: 'static/gallery', url: '/gallery' }, { dir: 'static/images', url: '/images' }];
const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' }).compare;

/**
 * Albums made from folders: every folder inside static/gallery/ or static/images/ is an album named after
 * the folder, holding the pictures inside it in file-name order. New folders show up on their own at the next
 * build. An optional album.yml in the folder adds the Spanish title, the album's place in the list, a date, and
 * descriptions for particular photos. Two folders with the same name (one in each place) make one album.
 */
function getFolderAlbums() {
	const folders = ALBUM_ROOTS.flatMap((root) =>
		existsSync(root.dir)
			? readdirSync(root.dir)
					.filter((name) => !name.startsWith('.') && statSync(join(root.dir, name)).isDirectory())
					.map((folder) => ({ folder, dir: join(root.dir, folder), url: `${root.url}/${folder}` }))
			: []
	);
	const albums = folders
		.map(({ folder, dir, url }) => {
			const settingsFile = join(dir, 'album.yml');
			let raw: unknown = null;
			if (existsSync(settingsFile)) {
				try { raw = parse(readFileSync(settingsFile, 'utf8')); }
				catch (e) { throw new Error(`Could not read ${settingsFile}: ${(e as Error).message}`); }
			}
			const settings = check(albumFolderSchema, raw, '/' + settingsFile);
			const files = readdirSync(dir).filter((f) => !f.startsWith('.')).sort(byName);
			for (const f of files.filter((f) => HEIC.test(f)))
				console.warn(`Skipped ${join(dir, f)}: HEIC photos do not show in most browsers. Save it as a JPG instead.`);
			const titleEs = settings.titleEs ?? null;
			const photos = files.filter((f) => PHOTO.test(f)).map((file, i) => {
				const described = settings.descriptions[file];
				return {
					src: `${url}/${file}`,
					alt: described?.alt ?? `${folder}, photo ${i + 1}`,
					altEs: described?.altEs ?? `${titleEs ?? folder}, foto ${i + 1}`
				};
			});
			return { title: folder, titleEs, date: settings.date ?? null, dateEs: settings.dateEs ?? null, photos, order: settings.order ?? null };
		});
	/* A folder of the same name in both places makes one album. */
	const merged: typeof albums = [];
	for (const album of albums) {
		const same = merged.find((a) => a.title.toLowerCase() === album.title.toLowerCase());
		if (!same) { merged.push(album); continue; }
		same.photos.push(...album.photos);
		same.titleEs ??= album.titleEs; same.date ??= album.date; same.dateEs ??= album.dateEs; same.order ??= album.order;
	}
	return merged
		.sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || byName(a.title, b.title))
		.map(({ order: _order, ...album }) => album);
}

/**
 * Gallery albums: the folder albums from static/gallery/, then any albums listed by hand in
 * src/content/pages/en/gallery.yml. A listed album with the same title as a folder adds its photos to that album.
 * Albums are shared by both languages.
 */
export type Album = { title: string; titleEs: string | null; date: string | null; dateEs: string | null; photos: { src: string; alt: string; altEs: string | null }[] };

export function getAlbums(): Album[] {
	const albums: Album[] = getFolderAlbums();
	for (const listed of getPage('gallery', 'en').albums) {
		const same = albums.find((a) => a.title.toLowerCase() === listed.title.toLowerCase());
		if (same) {
			same.photos.push(...listed.photos.map((p) => ({ ...p, altEs: p.altEs ?? null })));
			same.titleEs ??= listed.titleEs ?? null;
		} else albums.push({ title: listed.title, titleEs: listed.titleEs ?? null, date: listed.date ?? null, dateEs: listed.dateEs ?? null, photos: listed.photos.map((p) => ({ ...p, altEs: p.altEs ?? null })) });
	}
	return albums;
}
