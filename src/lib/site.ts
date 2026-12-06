/* Site address, routes and fixed interface strings. Page text lives in src/content/. */

/** The public address of the site. Change this if the site moves to its own domain. */
export const SITE_URL = 'https://eahsengineering.pages.dev';

export const locales = ['en', 'es'] as const;
export type Locale = (typeof locales)[number];

/** The course has four units; each one has its own page. */
export const unitNumbers = [1, 2, 3, 4] as const;
export type UnitNumber = (typeof unitNumbers)[number];
export type UnitKey = `unit-${UnitNumber}`;
export type PageKey = UnitKey | 'field-trips' | 'gallery';

export const isLocale = (value: string): value is Locale => (locales as readonly string[]).includes(value);

/** Page addresses, in the order they appear in the menu. */
export const routes: Record<Locale, Record<PageKey, string>> = {
	en: { 'unit-1': 'unit-1', 'unit-2': 'unit-2', 'unit-3': 'unit-3', 'unit-4': 'unit-4', 'field-trips': 'field-trips', gallery: 'gallery' },
	es: { 'unit-1': 'unidad-1', 'unit-2': 'unidad-2', 'unit-3': 'unidad-3', 'unit-4': 'unidad-4', 'field-trips': 'excursiones', gallery: 'galeria' }
};

export const routeFor = (locale: Locale, page?: PageKey) => (page ? `/${locale}/${routes[locale][page]}/` : `/${locale}/`);

export const pageFromSlug = (locale: Locale, slug: string): PageKey | undefined =>
	Object.entries(routes[locale]).find(([, value]) => value === slug)?.[0] as PageKey | undefined;

export const unitKey = (number: number) => `unit-${number}` as UnitKey;
export const unitNumberOf = (key: PageKey): UnitNumber | undefined =>
	key.startsWith('unit-') ? (Number(key.slice(5)) as UnitNumber) : undefined;

/** "EAHS Engineering" -> ["EAHS", "Engineering"] so the second part can be gold. */
export const splitName = (name: string): [string, string | undefined] => {
	const at = name.indexOf(' ');
	return at === -1 ? [name, undefined] : [name.slice(0, at), name.slice(at + 1)];
};

/** Spanish text when it exists, otherwise the English text. */
export const pick = (locale: Locale, en: string, es?: string | null) => (locale === 'es' && es ? es : en);

/* Shared UI strings: header, footer, labels. */
export const ui = {
	en: {
		language: 'Español', menu: 'Menu', close: 'Close', viewPhoto: 'View photo', previous: 'Previous photo', next: 'Next photo', zoomIn: 'Zoom in', zoomOut: 'Zoom out',
		photoSoon: 'Photo coming soon', photosSoon: 'Photos coming soon.', photo: 'photo', photos: 'photos',
		primaryNav: 'Primary navigation', notFound: 'Page not found', backHome: 'Back to the home page',
		nav: { home: 'Home', 'unit-1': 'Unit 1', 'unit-2': 'Unit 2', 'unit-3': 'Unit 3', 'unit-4': 'Unit 4', 'field-trips': 'Field Trips', gallery: 'Gallery' },
		unit: { name: 'Unit', of: 'of', overview: 'Overview', topics: 'Topics', projects: 'Student projects' },
		footer: { explore: 'Explore', contact: 'Contact', room: 'Room' }
	},
	es: {
		language: 'English', menu: 'Menú', close: 'Cerrar', viewPhoto: 'Ver foto', previous: 'Foto anterior', next: 'Foto siguiente', zoomIn: 'Acercar', zoomOut: 'Alejar',
		photoSoon: 'Foto próximamente', photosSoon: 'Fotos próximamente.', photo: 'foto', photos: 'fotos',
		primaryNav: 'Navegación principal', notFound: 'Página no encontrada', backHome: 'Volver al inicio',
		nav: { home: 'Inicio', 'unit-1': 'Unidad 1', 'unit-2': 'Unidad 2', 'unit-3': 'Unidad 3', 'unit-4': 'Unidad 4', 'field-trips': 'Excursiones', gallery: 'Galería' },
		unit: { name: 'Unidad', of: 'de', overview: 'Descripción', topics: 'Temas', projects: 'Proyectos de estudiantes' },
		footer: { explore: 'Explorar', contact: 'Contacto', room: 'Salón' }
	}
} as const;
