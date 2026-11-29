<script lang="ts">
	import Button from '#lib/components/global/Button.svelte';
	import type { GameRulesConfig } from '#lib/game/config.js';
	import { signedPoints } from '#lib/game/format.js';
	import type { Round } from '#lib/game/round.js';
	import type { RoundScore } from '#lib/game/scoring.js';
	import FlagTile, { type TileStatus } from './FlagTile.svelte';

	interface Props {
		round: Round;
		score: RoundScore;
		rules: GameRulesConfig;
		roundNumber: number;
		totalPoints: number;
		isLastRound: boolean;
		onContinue: () => void;
		onQuit: () => void;
	}

	const { round, score, rules, roundNumber, totalPoints, isLastRound, onContinue, onQuit }: Props =
		$props();

	const breakdown = $derived([
		{ label: 'Correct', count: score.correct.length, each: rules.scoring.correct },
		{ label: 'Wrong', count: score.incorrect.length, each: rules.scoring.incorrect },
		{ label: 'Unused', count: score.unusedPicks, each: rules.scoring.unused }
	]);

	function statusOf(code: string): TileStatus {
		if (score.correct.includes(code)) return 'correct';
		if (score.incorrect.includes(code)) return 'incorrect';
		if (score.missed.includes(code)) return 'missed';
		return 'dimmed';
	}
</script>

<section>
	<div class="summary">
		<h2>Round {roundNumber} of {rules.roundsPerGame}</h2>

		<p class="points">
			<span class="value">{signedPoints(score.points)}</span>
			<span class="unit">points</span>
		</p>

		<table>
			<tbody>
				{#each breakdown as row (row.label)}
					<tr>
						<th scope="row">{row.label}</th>
						<td>{row.count} × {signedPoints(row.each)}</td>
						<td class="total">{signedPoints(row.count * row.each)}</td>
					</tr>
				{/each}
			</tbody>
			{#if roundNumber > 1}
				<tfoot>
					<tr>
						<th scope="row" colspan="2">Game total</th>
						<td class="total">{signedPoints(totalPoints)}</td>
					</tr>
				</tfoot>
			{/if}
		</table>

		<div class="actions">
			<Button size="large" onclick={onContinue}>
				{isLastRound ? 'See final score' : 'Next round'}
			</Button>
			<Button variant="quiet" onclick={onQuit}>Quit game</Button>
		</div>
	</div>

	<div class="board">
		<div class="grid" style:--columns={rules.grid.columns} style:--rows={rules.grid.rows}>
			{#each round.grid as code (code)}
				<FlagTile {code} status={statusOf(code)} />
			{/each}
		</div>

		<ul class="legend">
			<li><span class="swatch correct"></span>Correct pick</li>
			<li><span class="swatch incorrect"></span>Wrong pick</li>
			<li><span class="swatch missed"></span>Missed</li>
		</ul>
	</div>
</section>

<style>
	section {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 2rem 3rem;
		min-height: 100dvh;
		padding: 2rem 1rem;
	}

	.summary {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
	}

	h2 {
		margin: 0 0 -1rem;
		color: var(--color-brass);
		font-family: var(--font-display);
		font-size: 1.75rem;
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
		font-size: clamp(4.5rem, 12vw, 7.5rem);
		font-weight: 900;
		font-variant-numeric: tabular-nums;
	}

	.unit {
		font-size: 2rem;
		font-weight: 700;
	}

	table {
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		padding: 0.375rem 0;
		border-bottom: 1px solid var(--color-ink-line);
	}

	th {
		padding-right: 2rem;
		font-weight: 600;
		text-align: left;
	}

	td {
		color: var(--color-text-muted);
	}

	td.total {
		padding-left: 2rem;
		color: var(--color-text);
		text-align: right;
	}

	tfoot th,
	tfoot td {
		padding-top: 0.625rem;
		border-bottom: 0;
		font-weight: 600;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.board {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: min(100%, 46rem);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
		min-height: 0;
		gap: 0.5rem;
		aspect-ratio: 2 / 1;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		margin: 0;
		padding: 0;
		color: var(--color-text-muted);
		font-size: 0.9375rem;
		list-style: none;
	}

	.legend li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.swatch {
		width: 1rem;
		height: 0.75rem;
		border-radius: 0.1875rem;
	}

	.swatch.correct {
		box-shadow: inset 0 0 0 2px var(--color-correct);
	}

	.swatch.incorrect {
		box-shadow: inset 0 0 0 2px var(--color-incorrect);
	}

	.swatch.missed {
		outline: 2px dashed var(--color-brass);
		outline-offset: -2px;
	}
</style>
