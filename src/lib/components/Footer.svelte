<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import type { Settings } from '#lib/schema.ts';
	import { pick, routeFor, splitName, ui, type Locale } from '#lib/site.ts';

	interface Props { locale: Locale; settings: Settings }
	let { locale, settings }: Props = $props();

	const t = $derived(ui[locale]);
	const name = $derived(pick(locale, settings.programName, settings.programNameEs));
	const brand = $derived(splitName(name));
	const hasContact = $derived(Boolean(settings.teacher || settings.room || settings.email));
	const year = new Date().getFullYear();
</script>

<!-- Logo, name and school in the middle; teacher contact under them once it is filled in (src/content/settings/site.yml). -->
<footer class="site-footer">
	<div class="container">
		<div class="footer-grid">
			<div class="footer-brand">
				<a class="brand" href={routeFor(locale)}>
					<BrandMark />
					<span class="brand-text"><span class="brand-name">{brand[0]} {#if brand[1]}<span class="brand-num">{brand[1]}</span>{/if}</span></span>
				</a>
				<p>{settings.schoolName}<br />{settings.location}</p>
			</div>
			{#if hasContact}
				<div class="footer-col">
					<h2>{t.footer.contact}</h2>
					<ul>
						{#if settings.teacher}<li>{settings.teacher}</li>{/if}
						{#if settings.room}<li>{t.footer.room} {settings.room}</li>{/if}
						{#if settings.email}<li><a href={`mailto:${settings.email}`}>{settings.email}</a></li>{/if}
					</ul>
				</div>
			{/if}
		</div>
		<div class="footer-legal">
			<p>© {year} {name} · {settings.schoolName}</p>
		</div>
	</div>
</footer>
