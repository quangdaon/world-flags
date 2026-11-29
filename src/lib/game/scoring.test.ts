import { describe, expect, test } from 'vitest';
import { GameRules, type GameRulesConfig } from './config.js';
import { scoreSelections } from './scoring.js';

const matches = ['fr', 'it', 'de', 'jp', 'br'];

describe('scoreSelections', () => {
	test('awards points for each correct pick', () => {
		const score = scoreSelections(matches, matches, GameRules);
		expect(score.points).toBe(5 * GameRules.scoring.correct);
		expect(score.missed).toEqual([]);
	});

	test('deducts points for each incorrect pick', () => {
		const score = scoreSelections(['fr', 'it', 'us', 'ca'], matches, GameRules);
		expect(score.correct).toEqual(['fr', 'it']);
		expect(score.incorrect).toEqual(['us', 'ca']);
		expect(score.points).toBe(2 * GameRules.scoring.correct + 2 * GameRules.scoring.incorrect);
	});

	test('does not penalize unused picks by default', () => {
		const score = scoreSelections(['fr'], matches, GameRules);
		expect(score.unusedPicks).toBe(4);
		expect(score.points).toBe(GameRules.scoring.correct);
	});

	test('applies a configured unused pick value', () => {
		const rules: GameRulesConfig = {
			...GameRules,
			scoring: { ...GameRules.scoring, unused: -50 }
		};
		expect(scoreSelections(['fr'], matches, rules).points).toBe(GameRules.scoring.correct - 200);
	});

	test('can go below zero', () => {
		expect(scoreSelections(['us', 'ca', 'mx'], matches, GameRules).points).toBe(
			3 * GameRules.scoring.incorrect
		);
	});

	test('lists matches that were not picked', () => {
		expect(scoreSelections(['fr', 'it'], matches, GameRules).missed).toEqual(['de', 'jp', 'br']);
	});
});
