<script lang="ts">
	import Media from '#lib/components/Media.svelte';
	import { pick, routeFor, splitName, ui, unitKey } from '#lib/site.ts';

	let { data } = $props();
	const { locale, settings } = $derived(data);
	const c = $derived(data.c);
	const t = $derived(ui[locale]);
	const brand = $derived(splitName(pick(locale, settings.programName, settings.programNameEs)));
</script>

<!-- Hero: title, a picture across the whole screen, then the summary and buttons -->
<section class="hero" aria-labelledby="hero-title">
	<div class="container hero-title">
		<p class="kicker">{c.hero.kicker}</p>
		<h1 id="hero-title">{brand[0]} {#if brand[1]}<span>{brand[1]}</span>{/if}</h1>
	</div>
	<div class="hero-photo">
		<Media photo={c.hero.photo} label={t.photoSoon} ratio="21 / 9" tone="navy" />
	</div>
	<div class="container hero-caption">
		<p class="hero-tagline">{c.hero.tagline}</p>
		<p class="hero-lead">{c.hero.lead}</p>
		<div class="button-row">
			<a class="button button-gold" href="#units">{c.hero.unitsLabel}</a>
			<a class="button button-outline" href={routeFor(locale, 'gallery')}>{c.hero.galleryLabel}</a>
		</div>
	</div>
</section>

<!-- About -->
<section class="section band-gray" aria-labelledby="about-title">
	<div class="container split split-reverse">
		<div>
			<h2 id="about-title">{c.about.title}</h2>
			{#each c.about.body as paragraph}<p>{paragraph}</p>{/each}
		</div>
		<Media photo={c.about.photo} label={t.photoSoon} ratio="4 / 3" tone="gray" class="media-natural" />
	</div>
</section>

<!-- Units -->
<section class="section band-navy" id="units" aria-labelledby="units-title">
	<div class="container">
		<div class="section-title">
			<h2 id="units-title">{c.units.title}</h2>
			<p>{c.units.intro}</p>
		</div>
		<div class="cards cards-4">
			{#each data.units as unit (unit.number)}
				<a class="card" href={routeFor(locale, unitKey(unit.number))}>
					<Media photo={unit.photo} label={t.photoSoon} ratio="3 / 2" tone="gray" expand={false} />
					<div class="card-body">
						<span class="card-num">{t.nav[unitKey(unit.number)]}</span>
						<h3>{pick(locale, unit.nameEn, unit.nameEs)}</h3>
						<p>{pick(locale, unit.lineEn, unit.lineEs)}</p>
					</div>
				</a>
			{/each}
		</div>
	</div>
</section>

<!-- Field trips -->
<section class="section" aria-labelledby="trips-title">
	<div class="container split">
		<div>
			<h2 id="trips-title">{c.trips.title}</h2>
			<p>{c.trips.body}</p>
			<a class="button" href={routeFor(locale, 'field-trips')}>{c.trips.actionLabel}</a>
		</div>
		<Media photo={c.trips.photo} label={t.photoSoon} ratio="4 / 3" tone="gray" />
	</div>
</section>

<!-- Gallery: only once there are pictures -->
{#if data.photos.length}
	<section class="section band-gray" aria-labelledby="gallery-title">
		<div class="container">
			<div class="section-title row">
				<h2 id="gallery-title">{c.gallery.title}</h2>
				<a class="text-link" href={routeFor(locale, 'gallery')}>{c.gallery.actionLabel}</a>
			</div>
			<div class="cards cards-4">
				{#each data.photos as photo (photo.src)}
					<Media {photo} label={t.photoSoon} ratio="4 / 3" tone="gray" />
				{/each}
			</div>
		</div>
	</section>
{/if}
