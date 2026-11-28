import type { FlagAttributes } from '#lib/models/flags.js';
import { colorSimilarity } from './colors.js';
import { createEdgeProfiles, edgeAgreement } from './edges.js';
import { regionAgreement } from './regions.js';

const REGION_WEIGHT = 0.3;

export interface FlagSimilarity {
	color: number;
	layout: number;
	overall: number;
}

export type SimilarityAspect = keyof FlagSimilarity;

export interface ComparedFlag {
	code: string;
	similarity: FlagSimilarity;
}

export interface FlagComparer {
	compare(a: string, b: string): FlagSimilarity;
	rank(code: string, aspect?: SimilarityAspect): ComparedFlag[];
}

export function createFlagComparer(flags: Record<string, FlagAttributes>): FlagComparer {
	const codes = Object.keys(flags);
	const profiles = createEdgeProfiles(codes.map((code) => flags[code].edges));
	const edgeProfiles = new Map(codes.map((code, i) => [code, profiles[i]]));

	function compare(a: string, b: string): FlagSimilarity {
		const color = colorSimilarity(flags[a].colors, flags[b].colors);
		const regions = regionAgreement(flags[a].layout, flags[b].layout);
		const edges = edgeAgreement(edgeProfiles.get(a)!, edgeProfiles.get(b)!);
		const layout = REGION_WEIGHT * regions + (1 - REGION_WEIGHT) * edges;
		return { color, layout, overall: (color + layout) / 2 };
	}

	function rank(code: string, aspect: SimilarityAspect = 'overall'): ComparedFlag[] {
		return codes
			.filter((other) => other !== code)
			.map((other) => ({ code: other, similarity: compare(code, other) }))
			.sort((x, y) => y.similarity[aspect] - x.similarity[aspect]);
	}

	return { compare, rank };
}
