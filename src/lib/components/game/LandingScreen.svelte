<script lang="ts">
	import FlagMarquee from '#lib/components/flags/FlagMarquee.svelte';
	import Button from '#lib/components/global/Button.svelte';
	import Modal from '#lib/components/global/Modal.svelte';
	import { getCountries } from '#lib/countries.js';
	import { Difficulties, GameRules, type Difficulty } from '#lib/game/config.js';
	import { signedPoints } from '#lib/game/format.js';

	interface Props {
		starting: boolean;
		onStart: (difficulty: Difficulty) => void;
	}

	const { starting, onStart }: Props = $props();

	let howToPlayOpen = $state(false);

	const codes = getCountries().map((country) => country.code);
	const difficulties = Object.entries(Difficulties) as [
		Difficulty,
		(typeof Difficulties)[Difficulty]
	][];
	const { roundsPerGame, memorize, grid, selection, scoring } = GameRules;

	function formatPoints(points: number): string {
		return points === 0 ? 'no change' : `${signedPoints(points)} points`;
	}
</script>

<FlagMarquee {codes} />
<div class="overlay"></div>

<div class="screen">
	<main>
		<h1>World Flags</h1>

		<div class="difficulties">
			{#each difficulties as [key, difficulty] (key)}
				<Button size="large" disabled={starting} onclick={() => onStart(key)}>
					{difficulty.label}
				</Button>
			{/each}
		</div>

		<Button variant="quiet" onclick={() => (howToPlayOpen = true)}>How to play</Button>
	</main>

	<footer>
		<p>
			Inspired by the flag match from <cite>The Devil’s Plan: Dead Again</cite>. An unofficial fan
			project, not affiliated with Netflix.
		</p>
		<p class="signature">
			A <a href="https://www.quangdao.com/" target="_blank" rel="noopener noreferrer">
				Quangdao Nguyen
			</a>
			catastrophe. All rights reserved. |&nbsp;&nbsp;<a href="https://github.com/quangdaon/world-flags">
				GitHub Repo
			</a>
		</p>
	</footer>
</div>

<Modal bind:open={howToPlayOpen} title="How to play">
	<ol class="steps">
		<li>
			<strong>Memorize.</strong>
			{memorize.flagCount} flags appear one at a time, {memorize.flagDurationMs / 1000}
			{memorize.flagDurationMs === 1000 ? 'second' : 'seconds'} each. The sequence plays
			{memorize.cycles} times.
		</li>
		<li>
			<strong>Find.</strong>
			A grid of {grid.columns * grid.rows} flags appears. {grid.matchCount} of them were in the sequence.
		</li>
		<li>
			<strong>Pick.</strong>
			Choose up to {selection.picks} flags within {selection.durationMs / 1000} seconds. Submit early,
			or your picks are submitted when time runs out.
		</li>
	</ol>
	<p>A game lasts {roundsPerGame} rounds, and your final score is the total of all of them.</p>

	<h3>Scoring</h3>
	<dl class="scoring">
		<dt>Correct pick</dt>
		<dd>{formatPoints(scoring.correct)}</dd>
		<dt>Wrong pick</dt>
		<dd>{formatPoints(scoring.incorrect)}</dd>
		<dt>Unused pick</dt>
		<dd>{formatPoints(scoring.unused)}</dd>
	</dl>

	<h3>Difficulty</h3>
	<dl class="difficulty-list">
		{#each difficulties as [key, difficulty] (key)}
			<dt>{difficulty.label}</dt>
			<dd>{difficulty.description}</dd>
		{/each}
	</dl>
</Modal>

<style>
	.overlay {
		position: fixed;
		inset: 0;
		background: radial-gradient(
			ellipse at center,
			rgb(13 27 46 / 0.78) 0%,
			rgb(13 27 46 / 0.86) 45%,
			rgb(13 27 46 / 0.95) 100%
		);
	}

	.screen {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		text-align: center;
	}

	main {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2.5rem;
		padding: 2rem 1rem;
	}

	footer {
		padding: 0 1rem 1.5rem;
		color: var(--color-text-muted);
		font-size: 0.8125rem;
		line-height: 1.6;
	}

	footer p {
		margin: 0;
	}

	footer a {
		color: var(--color-text);
		text-underline-offset: 0.2em;
	}

	footer a:hover {
		color: var(--color-brass);
	}

	.signature {
		margin-top: 0.5rem;
		color: var(--color-text);
	}

	h1 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(4rem, 15vw, 10rem);
		font-weight: 900;
		line-height: 0.85;
		letter-spacing: -0.01em;
		text-shadow: 0 0.04em 0.3em rgb(0 0 0 / 0.5);
	}

	.difficulties {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}

	.difficulties :global(button) {
		min-width: 8.5rem;
	}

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
