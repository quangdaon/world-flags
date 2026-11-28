export interface Country {
	code: string;
	name: string;
}

export interface SimilarCountry {
	country: Country;
	similarity: number;
}
