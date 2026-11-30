<script lang="ts">
	import { resolve } from '$app/paths';
	import FlagCard from '#lib/components/flags/FlagCard.svelte';
	import FlagGrid from '#lib/components/flags/FlagGrid.svelte';
	import { flagUrl } from '#lib/countries.js';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const country = $derived(data.country);
	const similar = $derived(data.similar);
</script>

<svelte:head>
	<title>{country.name} · Flag Explorer</title>
</svelte:head>

<section class="selected">
	<img src={flagUrl(country.code, 'lg')} alt="Flag of {country.name}" />
	<h1>{country.name}</h1>
</section>

<FlagGrid>
	{#each similar as { country: other, similarity }, index (other.code)}
		<FlagCard
			country={other}
			href={resolve('/explorer/[code]', { code: other.code })}
			rank={index + 1}
			{similarity}
		/>
	{/each}
</FlagGrid>

<style>
	.selected {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 2rem;
	}

	img {
		width: min(100%, 24rem);
		aspect-ratio: 3 / 2;
		object-fit: contain;
	}

	h1 {
		margin: 0;
		font-size: 1.5rem;
	}
</style>
