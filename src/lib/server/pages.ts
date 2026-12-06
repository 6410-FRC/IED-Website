/** Gathers what each inner page (a unit, Field Trips, Gallery) needs from src/content/. */
import { getAlbums, getPage, getTrips, getUnits } from './content.ts';
import { pick, ui, unitNumberOf, type Locale, type PageKey } from '#lib/site.ts';

export function loadPage(key: PageKey, locale: Locale) {
	const number = unitNumberOf(key);
	if (number) {
		const units = getUnits();
		const unit = units.find((u) => u.number === number);
		if (!unit) throw new Error(`Missing content file for unit ${number} in src/content/units/`);
		const name = pick(locale, unit.nameEn, unit.nameEs);
		return {
			view: 'unit' as const, unit,
			c: { title: `${ui[locale].unit.name} ${number}: ${name}`, intro: pick(locale, unit.lineEn, unit.lineEs) }
		};
	}
	if (key === 'field-trips') return { view: 'field-trips' as const, c: getPage('field-trips', locale), trips: getTrips() };
	return { view: 'gallery' as const, c: getPage('gallery', locale), albums: getAlbums() };
}
export type PageView = ReturnType<typeof loadPage>;
export type ViewOf<V extends PageView['view']> = Extract<PageView, { view: V }>;
