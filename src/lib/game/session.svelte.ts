import { flagUrl } from '#lib/countries.js';
import { similarity } from '#lib/similarity/scores.js';
import cache from '../../data/flag-similarity.json';
import { Difficulties, GameRules, type Difficulty } from './config.js';
import { createRound, type Round } from './round.js';
import { scoreSelections, type RoundScore } from './scoring.js';

export type Phase = 'landing' | 'memorize' | 'ready' | 'select' | 'roundResults' | 'final';

export interface PlayedRound {
	round: Round;
	score: RoundScore;
}

const { memorize, getReadyDurationMs, selection, roundsPerGame } = GameRules;
const MEMORIZE_DURATION_MS = memorize.flagCount * memorize.flagDurationMs * memorize.cycles;

export class GameSession {
	phase = $state<Phase>('landing');
	difficulty = $state<Difficulty>('medium');
	round = $state<Round | null>(null);
	selected = $state<string[]>([]);
	played = $state<PlayedRound[]>([]);
	loading = $state(false);

	#phaseStartedAt = $state(0);
	#now = $state(0);
	#frame = 0;

	readonly elapsedMs = $derived(Math.max(0, this.#now - this.#phaseStartedAt));

	readonly memorizeFlag = $derived(
		this.round?.memorize[
			Math.floor(this.elapsedMs / memorize.flagDurationMs) % memorize.flagCount
		] ?? null
	);
	readonly readySecondsLeft = $derived(
		Math.max(1, Math.ceil((getReadyDurationMs - this.elapsedMs) / 1000))
	);
	readonly selectionRemainingMs = $derived(Math.max(0, selection.durationMs - this.elapsedMs));
	readonly picksLeft = $derived(selection.picks - this.selected.length);

	readonly roundNumber = $derived(
		this.phase === 'roundResults' || this.phase === 'final'
			? this.played.length
			: this.played.length + 1
	);
	readonly lastPlayed = $derived(this.played.at(-1) ?? null);
	readonly totalPoints = $derived(this.played.reduce((sum, { score }) => sum + score.points, 0));
	readonly isLastRound = $derived(this.played.length >= roundsPerGame);

	async startGame(difficulty: Difficulty) {
		this.difficulty = difficulty;
		this.played = [];
		await this.#startRound();
	}

	async nextRound() {
		if (this.phase !== 'roundResults' || this.isLastRound) return;
		await this.#startRound();
	}

	showFinal() {
		if (this.phase === 'roundResults' && this.isLastRound) this.#enter('final');
	}

	toggle(code: string) {
		if (this.phase !== 'select') return;
		if (this.selected.includes(code)) {
			this.selected = this.selected.filter((picked) => picked !== code);
		} else if (this.picksLeft > 0) {
			this.selected = [...this.selected, code];
		}
	}

	submit() {
		if (this.phase !== 'select' || !this.round) return;
		const score = scoreSelections(this.selected, this.round.matches, GameRules);
		this.played = [...this.played, { round: this.round, score }];
		this.#stopClock();
		this.#enter('roundResults');
	}

	quit() {
		this.#stopClock();
		this.round = null;
		this.selected = [];
		this.played = [];
		this.#enter('landing');
	}

	dispose() {
		this.#stopClock();
	}

	async #startRound() {
		if (this.loading) return;
		this.loading = true;

		const memorizedThisGame = this.played.flatMap(({ round }) => round.memorize);
		const round = createRound(Difficulties[this.difficulty], GameRules, {
			codes: cache.codes.filter((code) => !memorizedThisGame.includes(code)),
			similarity
		});
		await preloadImages([
			...round.memorize.map((code) => flagUrl(code, 'lg')),
			...round.grid.map((code) => flagUrl(code, 'sm'))
		]);

		this.round = round;
		this.selected = [];
		this.loading = false;
		this.#enter('memorize');
		this.#startClock();
	}

	#enter(phase: Phase) {
		this.phase = phase;
		this.#phaseStartedAt = performance.now();
		this.#now = this.#phaseStartedAt;
	}

	#startClock() {
		this.#stopClock();
		const tick = (time: number) => {
			this.#now = time;
			this.#advance();
			if (this.phase === 'memorize' || this.phase === 'ready' || this.phase === 'select') {
				this.#frame = requestAnimationFrame(tick);
			}
		};
		this.#frame = requestAnimationFrame(tick);
	}

	#stopClock() {
		cancelAnimationFrame(this.#frame);
	}

	#advance() {
		if (this.phase === 'memorize' && this.elapsedMs >= MEMORIZE_DURATION_MS) {
			this.#enter('ready');
		} else if (this.phase === 'ready' && this.elapsedMs >= getReadyDurationMs) {
			this.#enter('select');
		} else if (this.phase === 'select' && this.selectionRemainingMs <= 0) {
			this.submit();
		}
	}
}

async function preloadImages(urls: string[]) {
	await Promise.all(
		urls.map((url) => {
			const image = new Image();
			image.src = url;
			return image.decode().catch(() => undefined);
		})
	);
}
