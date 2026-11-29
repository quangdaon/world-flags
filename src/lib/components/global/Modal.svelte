<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		title: string;
		children: Snippet;
	}

	let { open = $bindable(), title, children }: Props = $props();

	let dialog = $state<HTMLDialogElement>();

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});

	function closeOnBackdrop(event: MouseEvent) {
		if (event.target === dialog) open = false;
	}
</script>

<dialog bind:this={dialog} onclose={() => (open = false)} onclick={closeOnBackdrop}>
	<div class="panel">
		<header>
			<h2>{title}</h2>
			<button type="button" class="close" onclick={() => (open = false)} aria-label="Close">
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path d="M6 6l12 12M18 6L6 18" />
				</svg>
			</button>
		</header>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		width: min(100% - 2rem, 34rem);
		max-height: min(100dvh - 2rem, 44rem);
		padding: 0;
		border: 1px solid var(--color-ink-line);
		border-radius: 0.75rem;
		background: var(--color-ink-raised);
		color: var(--color-text);
	}

	dialog::backdrop {
		background: rgb(4 10 20 / 0.7);
	}

	.panel {
		padding: 1.5rem 1.75rem 1.75rem;
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1rem;
	}

	h2 {
		margin: 0;
		font-family: var(--font-display);
		font-size: 2rem;
		font-weight: 900;
		line-height: 1;
	}

	.close {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: transparent;
		cursor: pointer;
	}

	.close:hover {
		background: var(--color-ink-line);
	}

	svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
	}
</style>
