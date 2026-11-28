import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import { labDistance, rgbToHex, rgbToLab } from '../src/lib/utils/color.ts';

const svgDirectory = 'src/data/raw/flags';
const flagsPath = 'src/data/flags.json';
const outputPath = 'src/data/flag-attributes.json';

const GRID_COLUMNS = 24;
const GRID_ROWS = 16;
const CELL_SIZE = 10;
const RENDER_WIDTH = GRID_COLUMNS * CELL_SIZE;
const RENDER_HEIGHT = GRID_ROWS * CELL_SIZE;
const BIN_BITS = 3;
const MERGE_DISTANCE = 16;
const MIN_COLOR_SHARE = 0.012;
const MAX_COLORS = 9;
const BLEND_DISTANCE = 14;
const TRANSPARENT = -1;
const TRANSPARENT_CELL = '.';
const NO_EDGE_CELL = '.';
const ORIENTATION_BUCKETS = 8;
const MIN_EDGE_PIXELS = 3;

const NAMED_COLORS = Object.entries({
	white: [255, 255, 255],
	black: [0, 0, 0],
	red: [206, 17, 38],
	maroon: [128, 20, 40],
	orange: [255, 130, 0],
	yellow: [252, 209, 22],
	green: [0, 140, 69],
	'light blue': [100, 170, 230],
	blue: [0, 56, 168],
	navy: [10, 30, 80]
}).map(([name, rgb]) => ({ name, lab: rgbToLab(rgb) }));

const codes = Object.keys(JSON.parse(await readFile(flagsPath, 'utf8')));
const attributes = {};

for (const [index, code] of codes.entries()) {
	console.log(`[${index + 1}/${codes.length}] ${code}`);
	attributes[code] = await analyze(code);
}

await writeFile(outputPath, `${JSON.stringify(attributes, null, '\t')}\n`);
console.log(`Wrote attributes for ${codes.length} flags to ${outputPath}`);

async function analyze(code) {
	const source = join(svgDirectory, `${code}.svg`);
	const { width, height } = await sharp(source, { limitInputPixels: false }).metadata();
	const pixels = await render(source, width, height);
	const palette = cluster(pixels);
	const labels = assignLabels(pixels, palette);
	const ranked = rankByShare(palette, labels);
	const rankedLabels = labels.map((label) => ranked.order.get(label) ?? TRANSPARENT);

	return {
		aspectRatio: round(width / height, 3),
		colors: ranked.colors,
		layout: buildGrid((row, column) => cellLabel(rankedLabels, row, column)),
		edges: buildGrid((row, column) => cellEdgeOrientation(rankedLabels, row, column))
	};
}

async function render(source, width, height) {
	const density = Math.max(1, 72 * Math.max(RENDER_WIDTH / width, RENDER_HEIGHT / height) * 2);
	const { data } = await sharp(source, { density, limitInputPixels: false })
		.resize(RENDER_WIDTH, RENDER_HEIGHT, { fit: 'fill' })
		.ensureAlpha()
		.raw()
		.toBuffer({ resolveWithObject: true });

	const pixels = [];
	for (let offset = 0; offset < data.length; offset += 4) {
		const opaque = data[offset + 3] >= 128;
		pixels.push(opaque ? [data[offset], data[offset + 1], data[offset + 2]] : null);
	}
	return pixels;
}

function cluster(pixels) {
	const bins = new Map();
	for (const rgb of pixels) {
		if (!rgb) continue;
		const key = rgb.map((channel) => channel >> BIN_BITS).join(',');
		const bin = bins.get(key) ?? { sum: [0, 0, 0], count: 0 };
		rgb.forEach((channel, i) => (bin.sum[i] += channel));
		bin.count++;
		bins.set(key, bin);
	}

	const clusters = [];
	const sortedBins = [...bins.values()].sort((a, b) => b.count - a.count);
	for (const bin of sortedBins) {
		const rgb = bin.sum.map((total) => total / bin.count);
		const lab = rgbToLab(rgb);
		const match = clusters.find((candidate) => labDistance(candidate.lab, lab) < MERGE_DISTANCE);
		if (match) {
			rgb.forEach((channel, i) => (match.sum[i] += channel * bin.count));
			match.count += bin.count;
		} else {
			clusters.push({ sum: rgb.map((channel) => channel * bin.count), count: bin.count, lab });
		}
	}

	const opaqueCount = pixels.filter(Boolean).length;
	const palette = [];
	for (const candidate of clusters) {
		const rgb = candidate.sum.map((total) => total / candidate.count);
		const significant = candidate.count / opaqueCount >= MIN_COLOR_SHARE;
		if (significant && !isBlend(rgb, palette) && palette.length < MAX_COLORS) {
			palette.push({ rgb, lab: rgbToLab(rgb) });
		}
	}
	return palette;
}

function isBlend(rgb, palette) {
	return palette.some((a, i) =>
		palette.slice(i + 1).some((b) => distanceToSegment(rgb, a.rgb, b.rgb) < BLEND_DISTANCE)
	);
}

function distanceToSegment(point, start, end) {
	const direction = end.map((value, i) => value - start[i]);
	const lengthSquared = direction.reduce((sum, value) => sum + value * value, 0);
	const projection = direction.reduce((sum, value, i) => sum + value * (point[i] - start[i]), 0);
	const t = Math.min(1, Math.max(0, projection / lengthSquared));
	return Math.hypot(...point.map((value, i) => value - (start[i] + t * direction[i])));
}

function assignLabels(pixels, palette) {
	return pixels.map((rgb) => (rgb ? nearestIndex(rgbToLab(rgb), palette) : TRANSPARENT));
}

function rankByShare(palette, labels) {
	const counts = palette.map(() => 0);
	for (const label of labels) if (label !== TRANSPARENT) counts[label]++;
	const total = counts.reduce((sum, count) => sum + count, 0);

	const ranked = palette
		.map((color, index) => ({ ...color, index, share: counts[index] / total }))
		.filter((color) => color.share > 0)
		.sort((a, b) => b.share - a.share);

	return {
		order: new Map(ranked.map((color, rank) => [color.index, rank])),
		colors: ranked.map((color) => ({
			hex: rgbToHex(color.rgb),
			name: NAMED_COLORS[nearestIndex(color.lab, NAMED_COLORS)].name,
			share: round(color.share, 4)
		}))
	};
}

function buildGrid(describeCell) {
	const rows = [];
	for (let row = 0; row < GRID_ROWS; row++) {
		let line = '';
		for (let column = 0; column < GRID_COLUMNS; column++) {
			line += describeCell(row, column);
		}
		rows.push(line);
	}
	return rows;
}

function cellLabel(labels, row, column) {
	const votes = new Map();
	for (let y = row * CELL_SIZE; y < (row + 1) * CELL_SIZE; y++) {
		for (let x = column * CELL_SIZE; x < (column + 1) * CELL_SIZE; x++) {
			const label = labels[y * RENDER_WIDTH + x];
			votes.set(label, (votes.get(label) ?? 0) + 1);
		}
	}
	const [winner] = [...votes.entries()].reduce((best, entry) =>
		entry[1] > best[1] ? entry : best
	);
	return winner === TRANSPARENT ? TRANSPARENT_CELL : String(winner);
}

function cellEdgeOrientation(labels, row, column) {
	const points = [];
	for (let y = row * CELL_SIZE; y < (row + 1) * CELL_SIZE; y++) {
		for (let x = column * CELL_SIZE; x < (column + 1) * CELL_SIZE; x++) {
			if (isEdgePixel(labels, x, y)) points.push([x, y]);
		}
	}
	if (points.length < MIN_EDGE_PIXELS) return NO_EDGE_CELL;

	const angle = principalAngle(points);
	const bucket = Math.round((angle / Math.PI) * ORIENTATION_BUCKETS) % ORIENTATION_BUCKETS;
	return String(bucket);
}

function isEdgePixel(labels, x, y) {
	const label = labels[y * RENDER_WIDTH + x];
	const right = x + 1 < RENDER_WIDTH ? labels[y * RENDER_WIDTH + x + 1] : label;
	const below = y + 1 < RENDER_HEIGHT ? labels[(y + 1) * RENDER_WIDTH + x] : label;
	return right !== label || below !== label;
}

function principalAngle(points) {
	const meanX = points.reduce((sum, [x]) => sum + x, 0) / points.length;
	const meanY = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
	let xx = 0;
	let yy = 0;
	let xy = 0;
	for (const [x, y] of points) {
		xx += (x - meanX) ** 2;
		yy += (y - meanY) ** 2;
		xy += (x - meanX) * (y - meanY);
	}
	return (0.5 * Math.atan2(2 * xy, xx - yy) + Math.PI) % Math.PI;
}

function nearestIndex(lab, candidates) {
	let best = 0;
	for (let i = 1; i < candidates.length; i++) {
		if (labDistance(lab, candidates[i].lab) < labDistance(lab, candidates[best].lab)) best = i;
	}
	return best;
}

function round(value, digits) {
	return Number(value.toFixed(digits));
}
