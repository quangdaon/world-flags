<script lang="ts">
	import { Difficulties, GameRules, type Difficulty } from '#lib/game/config.js';
	import { signedPoints } from '#lib/game/format.js';

	const difficulties = Object.entries(Difficulties) as [
		Difficulty,
		(typeof Difficulties)[Difficulty]
	][];
	const { roundsPerGame, memorize, grid, selection, scoring } = GameRules;

	function formatPoints(points: number): string {
		return points === 0 ? 'no change' : `${signedPoints(points)} points`;
	}

	const flagDurationSec = $derived(memorize.flagDurationMs / 1000);
</script>

<ol class="steps">
	<li>
		<strong>Memorize.</strong>
		You are shown {memorize.flagCount} flags, one at a time, for {flagDurationSec}
		{memorize.flagDurationMs === 1000 ? 'second' : 'seconds'} each. This repeats (in the same order) {memorize.cycles} times.
	</li>
	<li>
		<strong>Find.</strong>
		A grid of {grid.columns * grid.rows} flags appears. {grid.matchCount} of the flags you memorized are hidden in this grid.
	</li>
	<li>
		<strong>Identify.</strong>
		You have {selection.durationMs / 1000} seconds to choose up to {grid.matchCount} flags. Click "Submit picks" to end the round early.
	</li>
</ol>
<p>A game lasts {roundsPerGame} rounds, and your final score is the total of all of them.</p>

<h3>Scoring</h3>
<dl>
	<dt>Correct pick</dt>
	<dd>{formatPoints(scoring.correct)}</dd>
	<dt>Wrong pick</dt>
	<dd>{formatPoints(scoring.incorrect)}</dd>
	<dt>Unused pick</dt>
	<dd>{formatPoints(scoring.unused)}</dd>
</dl>

<h3>Difficulty</h3>
<dl>
	{#each difficulties as [key, difficulty] (key)}
		<dt>{difficulty.label}</dt>
		<dd>{difficulty.description}</dd>
	{/each}
</dl>

<style>
	p {
		margin: 0 0 1.5rem;
	}

	.steps {
		margin: 0 0 1rem;
		padding-left: 1.25rem;
	}

	.steps li + li {
		margin-top: 0.5rem;
	}

	h3 {
		margin: 0 0 0.5rem;
		font-family: var(--font-display);
		font-size: 1.375rem;
		font-weight: 700;
	}

	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.375rem 1.25rem;
		margin: 0 0 1.5rem;
	}

	dl:last-child {
		margin-bottom: 0;
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: 0;
		color: var(--color-text-muted);
	}
</style>
