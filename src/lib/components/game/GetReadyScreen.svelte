<script lang="ts">
	import { scale } from 'svelte/transition';

	interface Props {
		secondsLeft: number;
	}

	const { secondsLeft }: Props = $props();
</script>

<section>
	<h2>Get ready</h2>
	<div class="count" aria-live="polite">
		{#key secondsLeft}
			<span in:scale={{ start: 1.6, duration: 450, opacity: 0 }}>{secondsLeft}</span>
		{/key}
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
		min-height: 100dvh;
		padding: 2rem 1rem;
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: clamp(2.5rem, 8vw, 4.5rem);
		font-weight: 900;
		line-height: 1;
	}

	.count {
		display: grid;
		place-items: center;
		height: 1em;
		color: var(--color-brass);
		font-family: var(--font-display);
		font-size: clamp(8rem, 30vw, 16rem);
		font-weight: 900;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}

	.count span {
		grid-area: 1 / 1;
	}
</style>
