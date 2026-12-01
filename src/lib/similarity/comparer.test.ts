import { describe, expect, test } from 'vitest';
import data from '../../data/flag-attributes.json';
import type { FlagAttributes } from '#lib/models/flags.js';
import { combineScores, createFlagComparer, type SimilarityAspect } from './comparer.js';

const flags = data as Record<string, FlagAttributes>;
const comparer = createFlagComparer(flags);

const allPairs = Object.keys(flags).flatMap((code) =>
	comparer.rank(code).map((ranked) => ranked.similarity)
);

function percentile(aspect: SimilarityAspect, fraction: number): number {
	const scores = allPairs.map((similarity) => similarity[aspect]).sort((a, b) => a - b);
	return scores[Math.floor(scores.length * fraction)];
}

function rankOf(code: string, other: string, aspect: SimilarityAspect): number {
	return comparer.rank(code, aspect).findIndex((ranked) => ranked.code === other) + 1;
}

describe('flags considered similar', () => {
	test.each([
		['fr', 'us', 'color'],
		['it', 'ie', 'layout'],
		['it', 'ie', 'overall']
	] as const)('%s and %s score in the top tenth of all pairs by %s', (a, b, aspect) => {
		expect(comparer.compare(a, b)[aspect]).toBeGreaterThan(percentile(aspect, 0.9));
	});

	test('bs and cz rank among each other’s 20 closest layouts', () => {
		expect(rankOf('bs', 'cz', 'layout')).toBeLessThanOrEqual(20);
		expect(rankOf('cz', 'bs', 'layout')).toBeLessThanOrEqual(20);
	});

	test.each([
		['au', 'nz'],
		['id', 'mc'],
		['td', 'ro'],
		['co', 'ec']
	])('%s and %s are each other’s closest overall matches', (a, b) => {
		expect(rankOf(a, b, 'overall')).toBeLessThanOrEqual(2);
		expect(rankOf(b, a, 'overall')).toBeLessThanOrEqual(2);
	});

	test('Nordic crosses are each other’s closest layouts', () => {
		const nordic = ['se', 'no', 'fi', 'dk', 'is'];
		const closest = comparer.rank('se', 'layout').slice(0, nordic.length - 1);
		expect(closest.map((ranked) => ranked.code).sort()).toEqual(['dk', 'fi', 'is', 'no']);
	});
});

describe('quarter-turned layouts', () => {
	test('relate, but less than the same layout as drawn', () => {
		const turned = comparer.compare('fr', 'nl').layout;
		expect(turned).toBeGreaterThan(percentile('layout', 0.9));
		expect(turned).toBeLessThan(comparer.compare('fr', 'it').layout);
	});

	test('put Germany and Belgium among each other’s two closest matches', () => {
		expect(rankOf('de', 'be', 'overall')).toBeLessThanOrEqual(2);
		expect(rankOf('be', 'de', 'overall')).toBeLessThanOrEqual(2);
	});

	test('put the Netherlands among France’s closest matches', () => {
		expect(rankOf('fr', 'nl', 'overall')).toBeLessThanOrEqual(10);
	});
});

describe('color shades', () => {
	test('differing shades of the same hues still match closely', () => {
		expect(comparer.compare('fr', 'nl').color).toBeGreaterThan(percentile('color', 0.9));
	});
});

describe('color arrangement', () => {
	test('the same colors in the same places match even in different shades', () => {
		expect(rankOf('nl', 'lu', 'overall')).toBeLessThanOrEqual(3);
		expect(rankOf('lu', 'nl', 'overall')).toBeLessThanOrEqual(3);
	});

	test('a lighter blue counts as the same color, but black does not', () => {
		expect(comparer.compare('nl', 'lu').arrangement).toBeGreaterThan(
			comparer.compare('nl', 'ye').arrangement
		);
	});

	test('red and orange stay distinct in place', () => {
		expect(comparer.compare('it', 'ie').arrangement).toBeLessThan(
			comparer.compare('it', 'mx').arrangement
		);
	});

	test('only a near-complete match outweighs differing palettes', () => {
		const partial = comparer.compare('nl', 'hu');
		expect(partial.overall).toBeCloseTo(combineScores(partial.layout, partial.color));
	});
});

describe('layout ignores which color fills a region', () => {
	test('mirrored tricolors match exactly', () => {
		expect(comparer.compare('ie', 'ci').layout).toBeCloseTo(1);
	});

	test('inverted bicolors match exactly', () => {
		expect(comparer.compare('id', 'pl').layout).toBeCloseTo(1);
	});
});

describe('aspects stay independent', () => {
	test('the same layout in unrelated colors matches by layout, not color', () => {
		const similarity = comparer.compare('fr', 'ml');
		expect(similarity.layout).toBeCloseTo(1);
		expect(similarity.color).toBeLessThan(0.1);
	});

	test('sharing both ranks above sharing either alone', () => {
		const both = comparer.compare('it', 'mx').overall;
		expect(both).toBeGreaterThan(comparer.compare('it', 'fr').overall);
		expect(both).toBeGreaterThan(comparer.compare('it', 'bg').overall);
	});
});

describe('combineScores', () => {
	test('a strong score with a weak one outranks two middling scores', () => {
		expect(combineScores(0.75, 0.25)).toBeGreaterThan(combineScores(0.5, 0.5));
	});

	test('two equal scores combine to that score', () => {
		expect(combineScores(0.5, 0.5)).toBeCloseTo(0.5);
	});

	test('sharing both still beats a perfect score in one alone', () => {
		expect(combineScores(0.8, 0.8)).toBeGreaterThan(combineScores(1, 0));
	});
});
