<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		variant?: 'primary' | 'secondary' | 'quiet';
		size?: 'regular' | 'large';
		disabled?: boolean;
		onclick?: () => void;
		children: Snippet;
	}

	const {
		variant = 'primary',
		size = 'regular',
		disabled = false,
		onclick,
		children
	}: Props = $props();
</script>

<button type="button" class="{variant} {size}" {disabled} {onclick}>
	{@render children()}
</button>

<style>
	button {
		padding: 0.625rem 1.25rem;
		border: 2px solid transparent;
		border-radius: 999px;
		font-weight: 600;
		line-height: 1.2;
		cursor: pointer;
		transition:
			background-color 120ms ease,
			border-color 120ms ease;
	}

	button:disabled {
		opacity: 0.5;
		cursor: progress;
	}

	.large {
		padding: 0.875rem 2rem;
		font-size: 1.125rem;
	}

	.primary {
		background: var(--color-brass);
		color: var(--color-on-brass);
	}

	.primary:hover:not(:disabled) {
		background: var(--color-brass-strong);
	}

	.secondary {
		border-color: var(--color-ink-line);
		background: var(--color-ink-raised);
	}

	.secondary:hover:not(:disabled) {
		border-color: var(--color-text-muted);
	}

	.quiet {
		background: transparent;
		color: var(--color-text-muted);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.quiet:hover:not(:disabled) {
		color: var(--color-text);
	}
</style>
