import cache from '../../data/flag-similarity.json';
import type { RankedFlag } from '#lib/models/flags.js';

const indexByCode = new Map(cache.codes.map((code, index) => [code, index]));

/** Precomputed similarity between two flags, read from the cache built by `npm run build:similarity`. */
export function similarity(a: string, b: string): number {
	return cache.scores[indexOf(a)][indexOf(b)] / cache.scale;
}

export function rankSimilar(code: string): RankedFlag[] {
	return cache.codes
		.filter((other) => other !== code)
		.map((other) => ({ code: other, similarity: similarity(code, other) }))
		.sort((x, y) => y.similarity - x.similarity);
}

function indexOf(code: string): number {
	const index = indexByCode.get(code);
	if (index === undefined) throw new Error(`Unknown flag code: ${code}`);
	return index;
}
