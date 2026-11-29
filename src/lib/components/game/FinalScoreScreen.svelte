<script lang="ts">
	import Button from '#lib/components/global/Button.svelte';
	import { signedPoints } from '#lib/game/format.js';
	import type { PlayedRound } from '#lib/game/session.svelte.js';

	interface Props {
		played: PlayedRound[];
		totalPoints: number;
		difficultyLabel: string;
		onPlayAgain: () => void;
		onChangeDifficulty: () => void;
	}

	const { played, totalPoints, difficultyLabel, onPlayAgain, onChangeDifficulty }: Props = $props();
</script>

<section>
	<h2>Final score</h2>

	<p class="points">
		<span class="value">{signedPoints(totalPoints)}</span>
		<span class="unit">points</span>
	</p>

	<table>
		<thead>
			<tr>
				<th scope="col">Round</th>
				<th scope="col">Correct</th>
				<th scope="col">Wrong</th>
				<th scope="col" class="numeric">Points</th>
			</tr>
		</thead>
		<tbody>
			{#each played as { score }, index (index)}
				<tr>
					<th scope="row">{index + 1}</th>
					<td>{score.correct.length}</td>
					<td>{score.incorrect.length}</td>
					<td class="numeric">{signedPoints(score.points)}</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<div class="actions">
		<Button size="large" onclick={onPlayAgain}>Play {difficultyLabel} again</Button>
		<Button variant="secondary" size="large" onclick={onChangeDifficulty}>Change difficulty</Button>
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1.75rem;
		min-height: 100dvh;
		padding: 2rem 1rem;
	}

	h2 {
		margin: 0 0 -1rem;
		color: var(--color-brass);
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 700;
		line-height: 1.1;
	}

	.points {
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
		margin: 0;
		font-family: var(--font-display);
		line-height: 0.9;
	}

	.value {
		font-size: clamp(5.5rem, 18vw, 11rem);
		font-weight: 900;
		font-variant-numeric: tabular-nums;
	}

	.unit {
		font-size: 2.25rem;
		font-weight: 700;
	}

	table {
		min-width: min(100%, 22rem);
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		padding: 0.5rem 0.75rem;
		border-bottom: 1px solid var(--color-ink-line);
		text-align: left;
	}

	thead th {
		color: var(--color-text-muted);
		font-size: 0.875rem;
		font-weight: 500;
	}

	tbody th {
		font-weight: 600;
	}

	td {
		color: var(--color-text-muted);
	}

	.numeric {
		text-align: right;
	}

	td.numeric {
		color: var(--color-text);
		font-weight: 600;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.75rem;
	}
</style>
