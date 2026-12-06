/** Reads the hand-edited YAML files in src/content/ when the site is built. */
import { parse } from 'yaml';
import type { z } from 'zod';
import { pageSchemas, settingsSchema, tripSchema, unitSchema, type ContentPage, type PageContent, type Settings } from '#lib/schema.ts';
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

/** Albums are listed once, in the English gallery file, and shared by both languages. */
export const getAlbums = () => getPage('gallery', 'en').albums;
