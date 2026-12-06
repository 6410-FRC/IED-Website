import { getAlbums, getPage, getUnits } from '#lib/server/content.ts';
import { isLocale, locales } from '#lib/site.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => locales.map((lang) => ({ lang }));

export const load = ({ params }) => {
	const locale = isLocale(params.lang) ? params.lang : 'en';
	const c = getPage('home', locale);
	return {
		c,
		units: getUnits().map(({ number, nameEn, nameEs, lineEn, lineEs, photo }) => ({ number, nameEn, nameEs, lineEn, lineEs, photo })),
		/* The first four gallery pictures, shown at the bottom of the home page. */
		photos: getAlbums().flatMap((album) => album.photos).slice(0, 4),
		meta: { title: c.title, description: c.description }
	};
};
