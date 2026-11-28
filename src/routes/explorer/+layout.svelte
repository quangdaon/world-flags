<script lang="ts">
	import { resolve } from '$app/paths';
	import type { LayoutProps } from './$types';

	const { children }: LayoutProps = $props();
</script>

<div class="explorer">
	<header>
		<a href={resolve('/explorer')}>Flag Explorer</a>
	</header>
	<main>
		{@render children()}
	</main>
</div>

<style>
	.explorer {
		--surface: light-dark(#ffffff, #16181d);
		--surface-hover: light-dark(#eef0f4, #262a33);
		--text: light-dark(#1b1d22, #e7e9ee);
		--text-muted: light-dark(#5d6371, #9aa1b0);
		--border: light-dark(#dde0e6, #2c313b);

		color-scheme: light dark;
		min-height: 100vh;
		background: var(--surface);
		color: var(--text);
		font-family: system-ui, sans-serif;
	}

	header {
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border);
	}

	header a {
		color: inherit;
		font-weight: 600;
		text-decoration: none;
	}

	main {
		max-width: 80rem;
		margin: 0 auto;
		padding: 1rem;
	}
</style>
