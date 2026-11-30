<script lang="ts">
	import { flagUrl } from '#lib/countries.js';
	import { seededRandom, shuffle } from '#lib/game/round.js';

	interface Props {
		codes: readonly string[];
	}

	const { codes }: Props = $props();

	const FLAG_HEIGHT = 72;
	const GAP = 14;
	const NARROWEST_AVERAGE_ASPECT = 1;
	const TILT_OVERSCAN = 1.35;
	const SECONDS_PER_FLAG = 3.5;

	let innerWidth = $state(1920);
	let innerHeight = $state(1080);

	const order = $derived(shuffle(codes, seededRandom(7)));
	const span = $derived({ width: innerWidth * TILT_OVERSCAN, height: innerHeight * TILT_OVERSCAN });
	const rowCount = $derived(Math.ceil(span.height / (FLAG_HEIGHT + GAP)) + 1);
	const perRow = $derived(
		Math.ceil(span.width / (FLAG_HEIGHT * NARROWEST_AVERAGE_ASPECT + GAP)) + 1
	);
	const rows = $derived(
		Array.from({ length: rowCount }, (_, row) =>
			Array.from({ length: perRow }, (_, i) => order[(row * perRow + i) % order.length])
		)
	);
</script>

<svelte:window bind:innerWidth bind:innerHeight />

<div
	class="marquee"
	aria-hidden="true"
	style:--flag-height="{FLAG_HEIGHT}px"
	style:--gap="{GAP}px"
	style:--span-width="{span.width}px"
>
	<div class="wall">
		{#each rows as row, index (index)}
			<div
				class="track"
				class:reverse={index % 2 === 1}
				style:--duration="{row.length * SECONDS_PER_FLAG}s"
			>
				{#each [row, row] as copy, copyIndex (copyIndex)}
					<div class="copy">
						{#each copy as code, i (i)}
							<img src={flagUrl(code, 'sm')} alt="" />
						{/each}
					</div>
				{/each}
			</div>
		{/each}
	</div>
</div>

<style>
	.marquee {
		position: fixed;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.wall {
		position: absolute;
		top: 50%;
		left: 50%;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--gap);
		width: var(--span-width);
		transform: translate(-50%, -50%) rotate(-7deg);
	}

	.track {
		display: flex;
		width: max-content;
		animation: scroll var(--duration) linear infinite;
	}

	.track.reverse {
		animation-direction: reverse;
	}

	.copy {
		display: flex;
		flex-shrink: 0;
	}

	img {
		height: var(--flag-height);
		width: auto;
		margin-right: var(--gap);
	}

	@keyframes scroll {
		to {
			transform: translateX(-50%);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.track {
			animation-play-state: paused;
		}
	}
</style>
