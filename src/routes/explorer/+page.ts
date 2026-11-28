import { getCountries } from '#lib/countries.js';

export const load = () => {
	return { countries: getCountries() };
};
