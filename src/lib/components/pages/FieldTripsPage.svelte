<script lang="ts">
	import Media from '../Media.svelte';
	import type { ViewOf } from '#lib/server/pages.ts';
	import { pick, ui, type Locale } from '#lib/site.ts';

	let { view, locale }: { view: ViewOf<'field-trips'>; locale: Locale } = $props();
	const c = $derived(view.c);
	const t = $derived(ui[locale]);
	const p = (en: string, es?: string | null) => pick(locale, en, es);
	const past = $derived(view.trips.filter((trip) => !trip.upcoming));
	const upcoming = $derived(view.trips.filter((trip) => trip.upcoming));
	const meta = (trip: (typeof view.trips)[number]) => [p(trip.dateEn ?? '', trip.dateEs), trip.location].filter(Boolean).join(' · ');
</script>

{#if !view.trips.length}
	<section class="section section-tight" aria-label={c.title}>
		<div class="container"><p class="category-empty">{c.emptyNote}</p></div>
	</section>
{/if}

{#if past.length}
	<section class="section section-tight" aria-labelledby="past-title">
		<div class="container">
			<h2 id="past-title">{c.pastTitle}</h2>
			<div class="program-list">
				{#each past as trip, i (trip.nameEn)}
					<div class={['split', { 'split-reverse': i % 2 === 1 }]}>
						<div>
							<h3>{p(trip.nameEn, trip.nameEs)}</h3>
							{#if meta(trip)}<p class="trip-meta">{meta(trip)}</p>{/if}
							<p>{p(trip.bodyEn, trip.bodyEs)}</p>
						</div>
						<Media photo={trip.photo} label={t.photoSoon} ratio="4 / 3" tone={i % 2 === 1 ? 'navy' : 'gray'} title={p(trip.nameEn, trip.nameEs)} class="trip-photo" />
					</div>
				{/each}
			</div>
		</div>
	</section>
{/if}

{#if upcoming.length}
	<section class="section band-gray" aria-labelledby="upcoming-title">
		<div class="container split">
			<div>
				<h2 id="upcoming-title">{c.upcomingTitle}</h2>
				<p>{c.upcomingBody}</p>
			</div>
			<div class="panel">
				<ul class="check-list">
					{#each upcoming as trip (trip.nameEn)}
						<li>{#if meta(trip)}{meta(trip)} · {/if}{p(trip.nameEn, trip.nameEs)}</li>
					{/each}
				</ul>
			</div>
		</div>
	</section>
{/if}
