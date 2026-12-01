import { describe, expect, test } from 'vitest';
import data from '../../data/flag-attributes.json';
import type { FlagAttributes } from '#lib/models/flags.js';
import { createFlagComparer } from './comparer.js';
import { rankSimilar, similarity } from './scores.js';

const flags = data as Record<string, FlagAttributes>;
const codes = Object.keys(flags);

describe('cached similarity', () => {
	test('matches a fresh comparison of the current attributes', { timeout: 30_000 }, () => {
		const comparer = createFlagComparer(flags);
		for (const a of codes) {
			for (const b of codes) {
				if (a === b) continue;
				const fresh = comparer.compare(a, b).overall;
				expect(Math.abs(similarity(a, b) - fresh)).toBeLessThanOrEqual(0.0005);
			}
		}
	});

	test('covers every flag', () => {
		expect(rankSimilar('fr')).toHaveLength(codes.length - 1);
	});

	test('a flag is fully similar to itself', () => {
		expect(similarity('fr', 'fr')).toBe(1);
	});

	test('ranks most similar first', () => {
		const scores = rankSimilar('bs').map((ranked) => ranked.similarity);
		expect(scores).toEqual([...scores].sort((a, b) => b - a));
	});

	test('rejects unknown codes', () => {
		expect(() => similarity('fr', 'xx')).toThrow('xx');
	});
});
