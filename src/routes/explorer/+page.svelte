<script lang="ts">
	import { resolve } from '$app/paths';
	import FlagCard from '#lib/components/flags/FlagCard.svelte';
	import FlagGrid from '#lib/components/flags/FlagGrid.svelte';
	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const countries = $derived(data.countries);
</script>

<svelte:head>
	<title>Flag Explorer</title>
</svelte:head>

<FlagGrid>
	{#each countries as country (country.code)}
		<FlagCard {country} href={resolve('/explorer/[code]', { code: country.code })} />
	{/each}
</FlagGrid>
