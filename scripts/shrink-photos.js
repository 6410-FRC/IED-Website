/**
 * Runs after `vite build` (see package.json). Makes every large photo in the built site smaller so pages
 * load quickly on phones: anything wider or taller than 2000 pixels is scaled down to fit 2000 pixels, and
 * photos are re-saved at a size that still looks the same on screen. Phone photos are also turned the right
 * way up. The original files in static/ are never changed, so full-size copies stay in the repository.
 */
import { readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import sharp from 'sharp';

const SITE = 'dist';
const FOLDERS = ['images', 'gallery'];
const MAX_SIDE = 2000;
const SMALL_ENOUGH = 400 * 1024; // files under 400 KB are left alone

function* walk(dir) {
	let names;
	try { names = readdirSync(dir); } catch { return; }
	for (const name of names) {
		const path = join(dir, name);
		if (statSync(path).isDirectory()) yield* walk(path);
		else yield path;
	}
}

let saved = 0, count = 0;
for (const folder of FOLDERS) {
	for (const file of walk(join(SITE, folder))) {
		const ext = extname(file).toLowerCase();
		// album.yml only matters while building, and HEIC photos cannot be shown; neither needs to be on the website.
		if (ext === '.yml' || ext === '.heic' || ext === '.heif') { unlinkSync(file); continue; }
		if (!['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) continue;
		const before = statSync(file).size;
		const input = readFileSync(file);
		const { width = 0, height = 0 } = await sharp(input).metadata();
		if (before < SMALL_ENOUGH && Math.max(width, height) <= MAX_SIDE) continue;
		let image = sharp(input).rotate().resize({ width: MAX_SIDE, height: MAX_SIDE, fit: 'inside', withoutEnlargement: true });
		image = ext === '.png' ? image.png({ compressionLevel: 9, palette: true, quality: 90 })
			: ext === '.webp' ? image.webp({ quality: 82 })
			: image.jpeg({ quality: 82, mozjpeg: true });
		const output = await image.toBuffer();
		if (output.length >= before) continue;
		writeFileSync(file, output);
		saved += before - output.length;
		count++;
		console.log(`  ${relative(SITE, file)}: ${(before / 1048576).toFixed(1)} MB -> ${(output.length / 1048576).toFixed(1)} MB`);
	}
}
console.log(`Shrank ${count} photo${count === 1 ? '' : 's'}, saving ${(saved / 1048576).toFixed(1)} MB.`);
