<script lang="ts">
	import Button from '#lib/components/global/Button.svelte';
	import FlagTile from './FlagTile.svelte';

	interface Props {
		grid: string[];
		columns: number;
		rows: number;
		selected: string[];
		picks: number;
		remainingMs: number;
		onToggle: (code: string) => void;
		onSubmit: () => void;
	}

	const { grid, columns, rows, selected, picks, remainingMs, onToggle, onSubmit }: Props = $props();

	const LOW_TIME_MS = 10_000;

	const remainingSeconds = $derived(Math.ceil(remainingMs / 1000));
	const clock = $derived(
		`${Math.floor(remainingSeconds / 60)}:${String(remainingSeconds % 60).padStart(2, '0')}`
	);
	const full = $derived(selected.length >= picks);
</script>

<section>
	<header>
		<time class:low={remainingMs <= LOW_TIME_MS} aria-label="{remainingSeconds} seconds left">
			{clock}
		</time>
		<p class="picks"><strong>{selected.length}</strong> of {picks} picked</p>
		<Button onclick={onSubmit}>Submit picks</Button>
	</header>

	<div class="grid" style:--columns={columns} style:--rows={rows}>
		{#each grid as code (code)}
			{@const isSelected = selected.includes(code)}
			<FlagTile
				{code}
				status={isSelected ? 'selected' : 'idle'}
				disabled={full && !isSelected}
				onSelect={onToggle}
			/>
		{/each}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
		min-height: 100dvh;
		padding: 1rem;
	}

	header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		width: min(100%, 80rem);
	}

	time {
		font-family: var(--font-display);
		font-size: 2.75rem;
		font-weight: 900;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	time.low {
		color: var(--color-incorrect);
	}

	.picks {
		margin: 0;
		color: var(--color-text-muted);
	}

	.picks strong {
		color: var(--color-text);
		font-family: var(--font-display);
		font-size: 1.75rem;
		font-weight: 900;
	}

	header :global(button) {
		justify-self: end;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(var(--columns), minmax(0, 1fr));
		grid-template-rows: repeat(var(--rows), minmax(0, 1fr));
		min-height: 0;
		gap: clamp(0.375rem, 1.2vw, 0.75rem);
		width: min(100%, 80rem, calc((100dvh - 7rem) * 2));
		aspect-ratio: 2 / 1;
	}

	@media (max-width: 30rem) {
		header {
			grid-template-columns: auto 1fr;
		}

		.picks {
			text-align: right;
		}

		header :global(button) {
			grid-column: 1 / -1;
			justify-self: stretch;
		}
	}
</style>
