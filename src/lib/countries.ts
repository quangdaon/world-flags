import names from '../data/countries.json';
import type { Country, SimilarCountry } from '#lib/models/countries.js';
import { rankSimilar } from '#lib/similarity/scores.js';

const countries: Country[] = Object.entries(names)
	.map(([code, name]) => ({ code: code.toLowerCase(), name }))
	.sort((a, b) => a.name.localeCompare(b.name));

const countriesByCode = new Map(countries.map((country) => [country.code, country]));

export function getCountries(): Country[] {
	return countries;
}

export function getCountry(code: string): Country | undefined {
	return countriesByCode.get(code.toLowerCase());
}

export function getSimilarCountries(code: string): SimilarCountry[] {
	return rankSimilar(code.toLowerCase()).flatMap(({ code: other, similarity }) => {
		const country = countriesByCode.get(other);
		return country ? [{ country, similarity }] : [];
	});
}

export type FlagSize = 'sm' | 'lg';

/** `sm` is 120px tall for grids and thumbnails; `lg` is 600px tall for flags shown large. */
export function flagUrl(code: string, size: FlagSize): string {
	return `/flags/${size}/${code.toLowerCase()}.png`;
}
