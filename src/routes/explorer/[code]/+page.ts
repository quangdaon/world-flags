import { error } from '@sveltejs/kit';
import { getCountry, getSimilarCountries } from '#lib/countries.js';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const country = getCountry(params.code);
	if (!country) error(404, 'Country not found.');

	return { country, similar: getSimilarCountries(country.code) };
};
