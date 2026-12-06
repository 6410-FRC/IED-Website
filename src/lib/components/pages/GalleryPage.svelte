<script lang="ts">
	import type { ViewOf } from '#lib/server/pages.ts';
	import { pick, ui, type Locale } from '#lib/site.ts';
	import { viewer } from '#lib/lightbox.svelte.ts';

	let { view, locale }: { view: ViewOf<'gallery'>; locale: Locale } = $props();
	const t = $derived(ui[locale]);
	type Album = ViewOf<'gallery'>['albums'][number];

	const albumTitle = (album: Album) => pick(locale, album.title, album.titleEs);
	const count = (album: Album) => `${album.photos.length} ${album.photos.length === 1 ? t.photo : t.photos}`;
	const photoAlt = (photo: Album['photos'][number]) => pick(locale, photo.alt, photo.altEs);

	function openAlbum(album: Album) {
		// The site lightbox handles swipe, arrows, keyboard and zoom.
		viewer.slides = album.photos.map((photo) => ({ src: photo.src, alt: photoAlt(photo), title: albumTitle(album) }));
		viewer.index = 0;
	}
</script>

<section class="section section-tight" aria-label={view.c.title}>
	<div class="container">
		<div class="album-grid">
			{#each view.albums as album (album.title)}
				{@const first = album.photos[0]}
				{#if first}
					<button class="album" type="button" onclick={() => openAlbum(album)} aria-label={`${albumTitle(album)} — ${count(album)}`}>
						<span class="stack" class:single={album.photos.length === 1}>
							<span class="cover">
								<span class="cover-picture">
									<img src={first.src} alt={photoAlt(first)} loading="lazy" decoding="async" />
									<span class="photo-count">{count(album)}</span>
								</span>
							</span>
						</span>
						<span class="album-name">{albumTitle(album)}</span>
						{#if album.date}<span class="album-meta">{pick(locale, album.date, album.dateEs)}</span>{/if}
					</button>
				{:else}
					<!-- No photos yet: same stack, with a "coming soon" cover, and nothing to open. -->
					<div class="album album-soon">
						<span class="stack">
							<span class="cover">
								<span class="cover-picture"><span class="media media-gray" role="img" aria-label={t.photoSoon}><span>{t.photoSoon}</span></span></span>
							</span>
						</span>
						<span class="album-name">{albumTitle(album)}</span>
						{#if album.date}<span class="album-meta">{pick(locale, album.date, album.dateEs)}</span>{/if}
					</div>
				{/if}
			{:else}
				<p class="category-empty album-empty">{t.photosSoon}</p>
			{/each}
		</div>
	</div>
</section>
