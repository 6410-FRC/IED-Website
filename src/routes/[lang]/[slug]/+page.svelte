<script lang="ts">
	import FieldTripsPage from '#lib/components/pages/FieldTripsPage.svelte';
	import GalleryPage from '#lib/components/pages/GalleryPage.svelte';
	import UnitPage from '#lib/components/pages/UnitPage.svelte';

	let { data } = $props();
	const { view, locale } = $derived(data);
</script>

<article class={['inner-page', `page-${view.view}`]}>
	<header class="page-header">
		<div class="container">
			<h1>{view.c.title}</h1>
			<p>{view.c.intro}</p>
		</div>
	</header>
	{#if view.view === 'unit'}<UnitPage {view} {locale} />
	{:else if view.view === 'field-trips'}<FieldTripsPage {view} {locale} />
	{:else if view.view === 'gallery'}<GalleryPage {view} {locale} />
	{/if}
</article>
