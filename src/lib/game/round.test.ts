import { describe, expect, test } from 'vitest';
import cache from '../../data/flag-similarity.json';
import { similarity } from '#lib/similarity/scores.js';
import { Difficulties, GameRules, type Difficulty } from './config.js';
import { createRound, seededRandom, type Round } from './round.js';

const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);

function roundFor(difficulty: Difficulty, seed: number): Round {
	return createRound(Difficulties[difficulty], GameRules, {
		codes: cache.codes,
		similarity,
		random: seededRandom(seed)
	});
}

function closest(code: string, others: string[]): number {
	return Math.max(
		...others.filter((other) => other !== code).map((other) => similarity(code, other))
	);
}

function average(values: number[]): number {
	return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function decoyCloseness(difficulty: Difficulty): number {
	return average(
		SEEDS.flatMap((seed) => {
			const round = roundFor(difficulty, seed);
			return round.grid
				.filter((code) => !round.matches.includes(code))
				.map((code) => closest(code, round.memorize));
		})
	);
}

function memorizeCloseness(difficulty: Difficulty): number {
	return average(
		SEEDS.flatMap((seed) => {
			const { memorize } = roundFor(difficulty, seed);
			return memorize.map((code) => closest(code, memorize));
		})
	);
}

describe('createRound', () => {
	test.each(Object.keys(Difficulties) as Difficulty[])(
		'builds a well-formed %s round',
		(difficulty) => {
			for (const seed of SEEDS.slice(0, 20)) {
				const round = roundFor(difficulty, seed);
				const gridSize = GameRules.grid.columns * GameRules.grid.rows;

				expect(new Set(round.memorize).size).toBe(GameRules.memorize.flagCount);
				expect(new Set(round.grid).size).toBe(gridSize);
				expect(round.matches).toHaveLength(GameRules.grid.matchCount);
				expect(round.matches.every((code) => round.memorize.includes(code))).toBe(true);
				expect(round.grid.filter((code) => round.memorize.includes(code)).sort()).toEqual(
					[...round.matches].sort()
				);
			}
		}
	);

	test('is reproducible from a seed', () => {
		expect(roundFor('medium', 42)).toEqual(roundFor('medium', 42));
	});

	test('harder difficulties choose decoys closer to the memorized flags', () => {
		const easy = decoyCloseness('easy');
		const medium = decoyCloseness('medium');
		const hard = decoyCloseness('hard');
		expect(easy).toBeLessThan(medium);
		expect(medium).toBeLessThan(hard);
	});

	test('medium sits between easy and hard', () => {
		const easy = decoyCloseness('easy');
		const hard = decoyCloseness('hard');
		const midpoint = (easy + hard) / 2;
		expect(Math.abs(decoyCloseness('medium') - midpoint)).toBeLessThan((hard - easy) / 4);
	});

	test('easy keeps memorized flags apart and hard groups them', () => {
		expect(memorizeCloseness('easy')).toBeLessThan(memorizeCloseness('medium'));
		expect(memorizeCloseness('medium')).toBeLessThan(memorizeCloseness('hard'));
	});

	test('easy never shows a decoy that closely resembles a memorized flag', () => {
		const resemblance = 0.5;
		for (const seed of SEEDS) {
			const round = roundFor('easy', seed);
			for (const code of round.grid.filter((code) => !round.matches.includes(code))) {
				expect(closest(code, round.memorize)).toBeLessThan(resemblance);
			}
		}
	});

	test('fills the grid with the least similar flags when the cap leaves too few', () => {
		const codes = Array.from({ length: 40 }, (_, i) => `f${i}`);
		const round = createRound(
			{
				label: 'Strict',
				description: '',
				memorize: { preference: 0, maxSimilarity: 1 },
				decoys: { preference: 0, maxSimilarity: 0 }
			},
			GameRules,
			{ codes, similarity: () => 0.9, random: seededRandom(1) }
		);
		expect(round.grid).toHaveLength(GameRules.grid.columns * GameRules.grid.rows);
	});
});
