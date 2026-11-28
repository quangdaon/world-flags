import { readFile, writeFile } from 'node:fs/promises';
import { runnerImport } from 'vite';

const attributesPath = 'src/data/flag-attributes.json';
const outputPath = 'src/data/flag-similarity.json';
const SCALE = 1000;

const { module } = await runnerImport('/src/lib/similarity/comparer.ts');
const flags = JSON.parse(await readFile(attributesPath, 'utf8'));
const codes = Object.keys(flags);
const comparer = module.createFlagComparer(flags);

const scores = codes.map((a) =>
	codes.map((b) => (a === b ? SCALE : Math.round(comparer.compare(a, b).overall * SCALE)))
);

await writeFile(outputPath, `${JSON.stringify({ scale: SCALE, codes, scores })}\n`);
console.log(`Wrote ${codes.length}×${codes.length} similarity scores to ${outputPath}`);
