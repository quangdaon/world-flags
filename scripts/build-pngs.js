import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const svgDirectory = 'src/data/raw/flags';
const outputDirectory = 'static/flags';
const baseDensity = 72;

const [width, height] = parseDimensions(process.argv[2]);

await mkdir(outputDirectory, { recursive: true });

const svgs = (await readdir(svgDirectory)).filter((file) => /^[a-z-]+\.svg$/.test(file));

for (const [index, file] of svgs.entries()) {
	console.log(`[${index + 1}/${svgs.length}] ${file}`);
	await convert(file);
}

console.log(`Converted ${svgs.length} flags to ${outputDirectory}`);

async function convert(file) {
	const source = join(svgDirectory, file);
	const target = join(outputDirectory, file.replace(/\.svg$/, '.png'));
	const metadata = await sharp(source, { limitInputPixels: false }).metadata();
	const scale = Math.max(width / metadata.width || 0, height / metadata.height || 0);

	await sharp(source, { density: Math.max(1, baseDensity * scale), limitInputPixels: false })
		.resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
		.png({ compressionLevel: 9, effort: 10 })
		.toFile(target);
}

function parseDimensions(argument) {
	const match = /^(\d*):(\d*)$/.exec(argument ?? '');

	if (!match || (!match[1] && !match[2])) {
		console.error('Usage: build-pngs <width>:<height>, e.g. ":200" for 200px tall');
		process.exit(1);
	}

	return [Number(match[1]) || undefined, Number(match[2]) || undefined];
}
