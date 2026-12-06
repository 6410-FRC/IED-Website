<script lang="ts">
	import BrandMark from './BrandMark.svelte';
	import type { Settings } from '#lib/schema.ts';
	import { pick, routeFor, routes, splitName, ui, type Locale, type PageKey } from '#lib/site.ts';

	interface Props { locale: Locale; page?: PageKey; settings: Settings }
	let { locale, page, settings }: Props = $props();

	const t = $derived(ui[locale]);
	const other = $derived<Locale>(locale === 'en' ? 'es' : 'en');
	const nav = $derived(Object.keys(routes[locale]) as PageKey[]);
	const name = $derived(pick(locale, settings.programName, settings.programNameEs));
	const brand = $derived(splitName(name));
	const hasContact = $derived(Boolean(settings.teacher || settings.room || settings.email));
	const year = new Date().getFullYear();
</script>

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
			<div class="footer-col">
				<h2>{t.footer.explore}</h2>
				<ul>
					<li><a href={routeFor(locale)}>{t.nav.home}</a></li>
					{#each nav as key (key)}<li><a href={routeFor(locale, key)}>{t.nav[key]}</a></li>{/each}
					<li><a href={routeFor(other, page)} lang={other} hreflang={other}>{t.language}</a></li>
				</ul>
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
