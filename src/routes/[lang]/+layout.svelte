<script lang="ts">
	import { page } from '$app/state';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import Lightbox from '#lib/components/Lightbox.svelte';
	import { SITE_URL, pick, routeFor } from '#lib/site.ts';

	let { data, children } = $props();

	const meta = $derived(page.data.meta);
	const siteName = $derived(pick(data.locale, data.settings.programName, data.settings.programNameEs));
	const canonical = $derived(SITE_URL + routeFor(data.locale, meta?.page));
	const alternates = $derived({ en: SITE_URL + routeFor('en', meta?.page), es: SITE_URL + routeFor('es', meta?.page) });
	const shareImage = $derived(data.settings.seo?.shareImage?.src);

	/* Keeps <html lang> right when the language is switched without a full page load. */
	$effect(() => { document.documentElement.lang = data.locale; });
</script>

<svelte:head>
	{#if meta}
		<title>{meta.title} | {siteName}</title>
		<meta name="description" content={meta.description} />
		<link rel="canonical" href={canonical} />
		<link rel="alternate" hreflang="en" href={alternates.en} />
		<link rel="alternate" hreflang="es" href={alternates.es} />
		<link rel="alternate" hreflang="x-default" href={alternates.en} />
		<meta property="og:title" content={`${meta.title} | ${siteName}`} />
		<meta property="og:description" content={meta.description} />
		<meta property="og:type" content="website" />
		<meta property="og:url" content={canonical} />
		{#if shareImage}<meta property="og:image" content={new URL(shareImage, SITE_URL).href} />{/if}
	{/if}
</svelte:head>

<Header locale={data.locale} page={meta?.page} settings={data.settings} />
<main id="main">{@render children()}</main>
<Footer locale={data.locale} page={meta?.page} settings={data.settings} />
<Lightbox locale={data.locale} />
