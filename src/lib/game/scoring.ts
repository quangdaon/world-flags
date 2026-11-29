import type { GameRulesConfig } from './config.js';

export interface RoundScore {
	correct: string[];
	incorrect: string[];
	missed: string[];
	unusedPicks: number;
	points: number;
}

export function scoreSelections(
	selected: readonly string[],
	matches: readonly string[],
	rules: GameRulesConfig
): RoundScore {
	const correct = selected.filter((code) => matches.includes(code));
	const incorrect = selected.filter((code) => !matches.includes(code));
	const missed = matches.filter((code) => !selected.includes(code));
	const unusedPicks = Math.max(0, rules.selection.picks - selected.length);
	const { scoring } = rules;

	return {
		correct,
		incorrect,
		missed,
		unusedPicks,
		points:
			correct.length * scoring.correct +
			incorrect.length * scoring.incorrect +
			unusedPicks * scoring.unused
	};
}
