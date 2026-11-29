import type { DifficultySettings, GameRulesConfig, SimilarityBias } from './config.js';

export type Random = () => number;
export type Similarity = (a: string, b: string) => number;

export interface Round {
	memorize: string[];
	grid: string[];
	matches: string[];
}

export interface RoundSources {
	codes: readonly string[];
	similarity: Similarity;
	random?: Random;
}

/**
 * Chooses the flags to memorize and the grid to pick from. Memorized flags lean toward or away from each other,
 * and decoys lean toward or away from every memorized flag, including those that reappear in the grid.
 */
export function createRound(
	difficulty: DifficultySettings,
	rules: GameRulesConfig,
	{ codes, similarity, random = Math.random }: RoundSources
): Round {
	const memorize = pickRelated(codes, [], rules.memorize.flagCount, difficulty.memorize, {
		similarity,
		random,
		growing: true
	});
	const matches = shuffle(memorize, random).slice(0, rules.grid.matchCount);
	const decoyCount = rules.grid.columns * rules.grid.rows - matches.length;
	const remaining = codes.filter((code) => !memorize.includes(code));
	const decoys = pickRelated(remaining, memorize, decoyCount, difficulty.decoys, {
		similarity,
		random,
		growing: false
	});

	return { memorize, matches, grid: shuffle([...matches, ...decoys], random) };
}

interface PickOptions {
	similarity: Similarity;
	random: Random;
	growing: boolean;
}

function pickRelated(
	candidates: readonly string[],
	anchors: readonly string[],
	count: number,
	bias: SimilarityBias,
	{ similarity, random, growing }: PickOptions
): string[] {
	const picked: string[] = [];
	const pool = [...candidates];

	while (picked.length < count && pool.length > 0) {
		const reference = growing ? picked : anchors;
		const closeness = pool.map((code) => closestSimilarity(code, reference, similarity));
		const allowed = pool.map((_, i) => i).filter((i) => closeness[i] <= bias.maxSimilarity);
		const index =
			reference.length === 0
				? Math.floor(random() * pool.length)
				: allowed.length > 0
					? weightedIndex(allowed, (i) => Math.exp(bias.preference * closeness[i]), random)
					: leastSimilarIndex(closeness);

		picked.push(pool[index]);
		pool.splice(index, 1);
	}

	return picked;
}

function closestSimilarity(code: string, others: readonly string[], similarity: Similarity) {
	return others.reduce((closest, other) => Math.max(closest, similarity(code, other)), 0);
}

function weightedIndex(indices: number[], weight: (index: number) => number, random: Random) {
	const weights = indices.map(weight);
	let target = random() * weights.reduce((sum, value) => sum + value, 0);
	for (let i = 0; i < indices.length; i++) {
		target -= weights[i];
		if (target <= 0) return indices[i];
	}
	return indices[indices.length - 1];
}

function leastSimilarIndex(closeness: number[]): number {
	return closeness.indexOf(Math.min(...closeness));
}

export function shuffle<T>(items: readonly T[], random: Random = Math.random): T[] {
	const result = [...items];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}

/** Deterministic random source, so a round can be reproduced from its seed. */
export function seededRandom(seed: number): Random {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
