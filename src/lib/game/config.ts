export interface GameRulesConfig {
	roundsPerGame: number;
	memorize: { flagCount: number; flagDurationMs: number; cycles: number };
	getReadyDurationMs: number;
	grid: { columns: number; rows: number; matchCount: number };
	selection: { durationMs: number; picks: number };
	scoring: { correct: number; incorrect: number; unused: number };
}

export const GameRules: GameRulesConfig = {
	roundsPerGame: 3,
	memorize: {
		flagCount: 10,
		flagDurationMs: 1000,
		cycles: 3
	},
	getReadyDurationMs: 3000,
	grid: {
		columns: 5,
		rows: 5,
		matchCount: 5
	},
	selection: {
		durationMs: 60_000,
		picks: 5
	},
	scoring: {
		correct: 1000,
		incorrect: -200,
		unused: 0
	}
};

/** How strongly a pick leans toward (positive) or away from (negative) flags similar to those already chosen, and the most similar a pick may be before it is avoided. */
export interface SimilarityBias {
	preference: number;
	maxSimilarity: number;
}

export interface DifficultySettings {
	label: string;
	description: string;
	memorize: SimilarityBias;
	decoys: SimilarityBias;
}

export const Difficulties = {
	easy: {
		label: 'Easy',
		description:
			'Memorized flags look different from each other, and decoys look different from them.',
		memorize: { preference: -8, maxSimilarity: 0.35 },
		decoys: { preference: -16, maxSimilarity: 0.3 }
	},
	medium: {
		label: 'Medium',
		description: 'Some decoys resemble the memorized flags.',
		memorize: { preference: 0, maxSimilarity: 0.55 },
		decoys: { preference: 4, maxSimilarity: 0.6 }
	},
	hard: {
		label: 'Hard',
		description: 'Memorized flags look alike, and most decoys resemble them.',
		memorize: { preference: 6, maxSimilarity: 1 },
		decoys: { preference: 14, maxSimilarity: 1 }
	}
} as const satisfies Record<string, DifficultySettings>;

export type Difficulty = keyof typeof Difficulties;
