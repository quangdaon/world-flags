<script lang="ts" module>
	export type TileStatus = 'idle' | 'selected' | 'correct' | 'incorrect' | 'missed' | 'dimmed';
</script>

<script lang="ts">
	import { flagUrl, getCountry } from '#lib/countries.js';

	interface Props {
		code: string;
		status?: TileStatus;
		disabled?: boolean;
		onSelect?: (code: string) => void;
	}

	const { code, status = 'idle', disabled = false, onSelect }: Props = $props();

	const name = $derived(getCountry(code)?.name ?? code.toUpperCase());
</script>

{#if onSelect}
	<button
		type="button"
		class="tile {status}"
		aria-pressed={status === 'selected'}
		aria-label={name}
		{disabled}
		onclick={() => onSelect(code)}
	>
		<img src={flagUrl(code, 'sm')} alt="" draggable="false" />
	</button>
{:else}
	<div class="tile {status}">
		<img src={flagUrl(code, 'sm')} alt={name} />
	</div>
{/if}

<style>
	.tile {
		position: relative;
		width: 100%;
		height: 100%;
		min-width: 0;
		min-height: 0;
		padding: 0;
		border: 0;
		border-radius: 0.5rem;
		background: var(--color-ink-raised);
		box-shadow: inset 0 0 0 1px var(--color-ink-line);
		transition:
			box-shadow 120ms ease,
			transform 120ms ease;
	}

	button.tile {
		cursor: pointer;
	}

	button.tile:hover:not(:disabled) {
		box-shadow: inset 0 0 0 2px var(--color-text-muted);
	}

	button.tile:disabled {
		cursor: not-allowed;
	}

	img {
		position: absolute;
		top: 50%;
		left: 50%;
		height: 80%;
		max-width: 90%;
		object-fit: contain;
		transform: translate(-50%, -50%);
		user-select: none;
	}

	.selected {
		box-shadow: inset 0 0 0 3px var(--color-brass);
		transform: scale(0.94);
	}

	button.selected:hover:not(:disabled) {
		box-shadow: inset 0 0 0 3px var(--color-brass-strong);
	}

	.correct {
		box-shadow: inset 0 0 0 3px var(--color-correct);
	}

	.incorrect {
		box-shadow: inset 0 0 0 3px var(--color-incorrect);
	}

	.missed {
		background: transparent;
		box-shadow: none;
		outline: 3px dashed var(--color-brass);
		outline-offset: -3px;
	}

	.dimmed img {
		opacity: 0.35;
	}

	@media (prefers-reduced-motion: reduce) {
		.tile {
			transition: none;
		}

		.selected {
			transform: none;
		}
	}
</style>
