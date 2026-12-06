import type { PageKey } from '#lib/site.ts';

declare global {
	namespace App {
		interface PageData {
			/** Title and description for the <head> of each page. */
			meta?: { title: string; description: string; page?: PageKey };
		}
	}
}

export {};
