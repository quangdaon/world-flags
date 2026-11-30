<script lang="ts">
	import type { ResolvedPathname } from '$app/types';
	import type { Country } from '#lib/models/countries.js';
	import { flagUrl } from '#lib/countries.js';

	interface Props {
		country: Country;
		href: ResolvedPathname;
		rank?: number;
		similarity?: number;
	}

	const { country, href, rank, similarity }: Props = $props();
</script>

<li>
	<a {href}>
		<img src={flagUrl(country.code, 'sm')} alt="" loading="lazy" />
		{#if rank !== undefined || similarity !== undefined}
			<span class="meta">
				{#if rank !== undefined}<span class="rank">#{rank}</span>{/if}
				{#if similarity !== undefined}
					<span class="similarity" title="Similarity, from 0 to 1">{similarity}</span>
				{/if}
			</span>
		{/if}
		<span class="name">{country.name}</span>
	</a>
</li>

<style>
	a {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		height: 100%;
		padding: 0.5rem;
		border-radius: 0.5rem;
		color: inherit;
		text-decoration: none;
	}

	a:hover,
	a:focus-visible {
		background: var(--surface-hover);
	}

	img {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: contain;
	}

	.name {
		font-size: 0.875rem;
		line-height: 1.25;
	}

	.meta {
		display: flex;
		justify-content: space-between;
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}

	.rank {
		font-weight: 600;
	}

	.similarity {
		color: var(--text-muted);
	}
</style>
