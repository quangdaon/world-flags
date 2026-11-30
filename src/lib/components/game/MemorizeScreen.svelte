<script lang="ts">
	import { flagUrl } from '#lib/countries.js';

	interface Props {
		code: string;
		roundNumber: number;
		rounds: number;
	}

	const { code, roundNumber, rounds }: Props = $props();
</script>

<section>
	<header>
		<p>Round {roundNumber} of {rounds}</p>
		<h2>Remember these flags</h2>
	</header>

	<div class="stage">
		<img src={flagUrl(code, 'lg')} alt="" />
	</div>
</section>

<style>
	section {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 2.5rem;
		min-height: 100dvh;
		padding: 2rem 1rem;
	}

	header {
		text-align: center;
	}

	p {
		margin: 0;
		color: var(--color-brass);
		font-family: var(--font-display);
		font-size: 1.75rem;
		font-weight: 700;
		line-height: 1.1;
	}

	h2 {
		margin: 0;
		color: var(--color-text-muted);
		font-size: 1.125rem;
		font-weight: 500;
	}

	.stage {
		display: flex;
		justify-content: center;
		width: 100%;
		height: min(48dvh, 26rem, 50vw);
	}

	img {
		height: 100%;
		max-width: 100%;
		object-fit: contain;
		filter: drop-shadow(0 1rem 2.5rem rgb(0 0 0 / 0.45));
	}
</style>
