<script lang="ts">
	import Media from '../Media.svelte';
	import type { ViewOf } from '#lib/server/pages.ts';
	import { pick, routeFor, ui, unitKey, unitNumbers, type Locale } from '#lib/site.ts';

	let { view, locale }: { view: ViewOf<'unit'>; locale: Locale } = $props();
	const unit = $derived(view.unit);
	const t = $derived(ui[locale]);
	const p = (en: string, es?: string | null) => pick(locale, en, es);
	const overview = $derived(locale === 'es' && unit.overviewEs?.length ? unit.overviewEs : unit.overviewEn);
	const last = unitNumbers[unitNumbers.length - 1];
</script>

<section class="section section-tight" aria-labelledby="overview-title">
	<div class="container split">
		<div>
			<p class="kicker">{t.unit.name} {unit.number} {t.unit.of} {last}</p>
			<h2 id="overview-title">{t.unit.overview}</h2>
			{#each overview as paragraph}<p>{paragraph}</p>{/each}
		</div>
		<Media photo={unit.photo} label={t.photoSoon} ratio="16 / 9" tone="gray" title={p(unit.nameEn, unit.nameEs)} />
	</div>
</section>

<section class="section band-gray" aria-labelledby="topics-title">
	<div class="container">
		<div class="section-title"><h2 id="topics-title">{t.unit.topics}</h2></div>
		<div class="units">
			{#each unit.topics as topic (topic.number)}
				<details class="unit" open>
					<summary>
						<span class="unit-num">{topic.number}</span>
						<span class="unit-title">{p(topic.titleEn, topic.titleEs)}</span>
						<span class="unit-chevron" aria-hidden="true"></span>
					</summary>
					<div class="unit-body">
						<div>
							<p>{p(topic.summaryEn, topic.summaryEs)}</p>
							{#if topic.subtopics.length}
								<ul class="sub-list">
									{#each topic.subtopics as sub (sub.number)}
										<li><span class="sub-num">{sub.number}</span><span>{p(sub.titleEn, sub.titleEs)}</span></li>
									{/each}
								</ul>
							{/if}
						</div>
						<Media photo={topic.photo} label={t.photoSoon} ratio="4 / 3" tone="gray" title={p(topic.titleEn, topic.titleEs)} />
					</div>
				</details>
			{/each}
		</div>
	</div>
</section>

<section class="section" aria-labelledby={unit.projects.length ? 'projects-title' : undefined}>
	<div class="container">
		{#if unit.projects.length}
			<div class="section-title"><h2 id="projects-title">{t.unit.projects}</h2></div>
			<ul class="cards cards-3">
				{#each unit.projects as project (project.titleEn)}
					<li class="card">
						<Media photo={project.photo} label={t.photoSoon} ratio="4 / 3" tone="gray" title={p(project.titleEn, project.titleEs)} text={p(project.bodyEn, project.bodyEs)} />
						<div class="card-body">
							<h3>{p(project.titleEn, project.titleEs)}</h3>
							<p>{p(project.bodyEn, project.bodyEs)}</p>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
		<div class={['course-nav', { 'course-nav-plain': !unit.projects.length }]}>
			{#if unit.number > 1}
				<a class="button button-outline" href={routeFor(locale, unitKey(unit.number - 1))}>← {t.nav[unitKey(unit.number - 1)]}</a>
			{:else}<span></span>{/if}
			{#if unit.number < last}
				<a class="button" href={routeFor(locale, unitKey(unit.number + 1))}>{t.nav[unitKey(unit.number + 1)]} →</a>
			{:else}
				<a class="button" href={routeFor(locale, 'field-trips')}>{t.nav['field-trips']} →</a>
			{/if}
		</div>
	</div>
</section>
