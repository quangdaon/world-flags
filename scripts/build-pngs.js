import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const svgDirectory = 'src/data/raw/flags';
const outputDirectory = 'static/flags';
const baseDensity = 72;

const variants = process.argv.slice(2).map(parseVariant);

if (variants.length === 0) {
	console.error('Usage: build-pngs <name>=<width>:<height> ..., e.g. "sm=:120 lg=:600"');
	process.exit(1);
}

const svgs = (await readdir(svgDirectory)).filter((file) => /^[a-z-]+\.svg$/.test(file));

for (const variant of variants) {
	await mkdir(join(outputDirectory, variant.name), { recursive: true });
}

for (const [index, file] of svgs.entries()) {
	console.log(`[${index + 1}/${svgs.length}] ${file}`);
	await Promise.all(variants.map((variant) => convert(file, variant)));
}

const names = variants.map((variant) => variant.name).join(', ');
console.log(`Converted ${svgs.length} flags to ${outputDirectory} (${names})`);

async function convert(file, { name, width, height }) {
	const source = join(svgDirectory, file);
	const target = join(outputDirectory, name, file.replace(/\.svg$/, '.png'));
	const metadata = await sharp(source, { limitInputPixels: false }).metadata();
	const scale = Math.max(width / metadata.width || 0, height / metadata.height || 0);

	await sharp(source, { density: Math.max(1, baseDensity * scale), limitInputPixels: false })
		.resize(width, height, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
		.png({ compressionLevel: 9, effort: 10 })
		.toFile(target);
}

function parseVariant(argument) {
	const match = /^([a-z]+)=(\d*):(\d*)$/.exec(argument);

	if (!match || (!match[2] && !match[3])) {
		console.error(
			`Invalid variant "${argument}". Expected <name>=<width>:<height>, e.g. "lg=:600"`
		);
		process.exit(1);
	}

	return {
		name: match[1],
		width: Number(match[2]) || undefined,
		height: Number(match[3]) || undefined
	};
}
