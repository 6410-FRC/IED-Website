/**
 * The shape every file in src/content/ must have. If a file is missing something or has a typo,
 * `npm run dev` and `npm run build` stop with a message naming the file and the field.
 */
import { z } from 'zod';

const opt = z.string().nullish();
const strings = z.array(z.string());
const order = z.number().int().default(100);

/** A picture: `src` is a path under static/ (for example /images/class.jpg). `alt` is required with a picture. */
export const imageSchema = z
	.object({ src: opt, alt: z.string().max(160).nullish(), altEs: z.string().max(160).nullish(), caption: z.string().max(240).nullish(), credit: z.string().max(120).nullish(),
		/** `expand: false` stops the picture opening full-screen. */
		expand: z.boolean().nullish(),
		/**
		 * How the picture fills its box. Leave out (or `cover`) to crop the picture to fill the box.
		 * `shrink`: shrink the whole picture to fit, uncropped, with a blurred copy of it filling the empty sides (tall or odd-shaped photos).
		 * `contain`: the whole picture on a plain white panel (logos).
		 */
		fit: z.enum(['cover', 'shrink', 'contain']).nullish() })
	.nullish()
	.superRefine((v, ctx) => {
		if (v?.src && !v.alt?.trim()) ctx.addIssue({ code: 'custom', path: ['alt'], message: 'Add "alt": a few words describing the picture.' });
	});
export type Image = z.infer<typeof imageSchema>;

export const settingsSchema = z.object({
	programName: z.string().min(1), programNameEs: opt,
	schoolName: z.string().min(1), location: z.string().min(1),
	/** Shown in the footer when filled in. */
	teacher: opt, room: opt, email: opt,
	seo: z.object({ shareImage: imageSchema }).nullish()
});
export type Settings = z.infer<typeof settingsSchema>;

export const pageSchemas = {
	home: z.object({
		title: z.string().min(1), description: z.string(),
		hero: z.object({ kicker: z.string(), tagline: z.string(), lead: z.string(), photo: imageSchema }),
		about: z.object({ title: z.string(), body: strings, photo: imageSchema }),
		units: z.object({ title: z.string(), intro: z.string() }),
		trips: z.object({ title: z.string(), body: z.string(), actionLabel: z.string(), photo: imageSchema })
	}),
	'field-trips': z.object({
		title: z.string().min(1), intro: z.string(),
		pastTitle: z.string(), upcomingTitle: z.string(), upcomingBody: z.string(), emptyNote: z.string()
	}),
	gallery: z.object({
		title: z.string().min(1), intro: z.string(),
		albums: z.array(z.object({
			title: z.string().min(1), titleEs: opt, date: opt, dateEs: opt,
			/** An album with no photos yet shows as a "Photo coming soon" stack. */
			photos: z.array(z.object({ src: z.string().min(1), alt: z.string().min(1), altEs: opt })).nullish().transform((v) => v ?? [])
		})).nullish().transform((v) => v ?? [])
	})
};
export type ContentPage = keyof typeof pageSchemas;
export type PageContent<P extends ContentPage> = z.infer<(typeof pageSchemas)[P]>;

/** One unit of the course: its topics (lessons) and their subtopics (activities). */
export const unitSchema = z.object({
	number: z.number().int().min(1).max(4),
	nameEn: z.string().min(1), nameEs: opt,
	/** Shown under the title at the top of the unit's own page. */
	lineEn: z.string(), lineEs: opt,
	/** Shown on the unit's card in the Units section of the home page. Separate from lineEn/lineEs. */
	cardEn: z.string(), cardEs: opt,
	overviewEn: strings, overviewEs: strings.nullish(),
	photo: imageSchema,
	topics: z.array(z.object({
		number: z.string().min(1),
		titleEn: z.string().min(1), titleEs: opt,
		summaryEn: z.string(), summaryEs: opt,
		photo: imageSchema,
		subtopics: z.array(z.object({ number: z.string().min(1), titleEn: z.string().min(1), titleEs: opt })).nullish().transform((v) => v ?? [])
	})),
	projects: z.array(z.object({ titleEn: z.string().min(1), titleEs: opt, bodyEn: z.string(), bodyEs: opt, photo: imageSchema })).nullish().transform((v) => v ?? [])
});
export type Unit = z.infer<typeof unitSchema>;

/**
 * Optional album.yml inside a gallery folder (static/gallery/<album>/album.yml).
 * Every field is optional: the folder name is the album title and photos sort by file name.
 */
export const albumFolderSchema = z.object({
	titleEs: opt,
	/** Lower numbers come first; albums without a number come after, in alphabetical order. */
	order: z.number().int().nullish(),
	date: opt, dateEs: opt,
	/** Descriptions for particular photos, by file name. Photos not listed get "<album>, photo <n>". */
	descriptions: z.record(z.string(), z.object({ alt: z.string().min(1), altEs: opt })).nullish().transform((v) => v ?? {})
}).nullish().transform((v) => v ?? { titleEs: null, order: null, date: null, dateEs: null, descriptions: {} });

export const tripSchema = z.object({
	nameEn: z.string().min(1), nameEs: opt,
	/** Shown exactly as typed, e.g. "March 2027". */
	dateEn: opt, dateEs: opt, location: opt,
	bodyEn: z.string().default(''), bodyEs: opt,
	photo: imageSchema,
	/** true lists the trip under "Upcoming trips"; false shows it with its photo under "Past trips". */
	upcoming: z.boolean().default(false), order
});
export type Trip = z.infer<typeof tripSchema>;
