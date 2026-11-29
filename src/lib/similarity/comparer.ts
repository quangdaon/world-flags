import type { FlagAttributes } from '#lib/models/flags.js';
import { colorSimilarity } from './colors.js';
import { createEdgeProfiler, edgeAgreement, turnEdges, type EdgeProfile } from './edges.js';
import { TURNS, turnGrid } from './grid.js';
import { regionAgreement } from './regions.js';

const REGION_WEIGHT = 0.3;
const TURNED_LAYOUT_DISCOUNT = 0.8;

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

interface LayoutView {
	layout: string[];
	edges: EdgeProfile;
}

interface LayoutViews {
	upright: LayoutView;
	turned: LayoutView[];
}

export function createFlagComparer(flags: Record<string, FlagAttributes>): FlagComparer {
	const codes = Object.keys(flags);
	const profileEdges = createEdgeProfiler(codes.map((code) => flags[code].edges));
	const views = new Map<string, LayoutViews>(
		codes.map((code) => {
			const { layout, edges } = flags[code];
			return [
				code,
				{
					upright: { layout, edges: profileEdges(edges) },
					turned: TURNS.map((turn) => ({
						layout: turnGrid(layout, turn),
						edges: profileEdges(turnEdges(edges, turn))
					}))
				}
			];
		})
	);

	function compare(a: string, b: string): FlagSimilarity {
		const color = colorSimilarity(flags[a].colors, flags[b].colors);
		const layout = layoutSimilarity(views.get(a)!, views.get(b)!);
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

/** Scores the layouts as drawn, or a quarter turn apart at a discount, so rotated designs relate without outranking true matches. */
function layoutSimilarity(a: LayoutViews, b: LayoutViews): number {
	const upright = viewAgreement(a.upright, b.upright);
	const turned = Math.max(...b.turned.map((view) => viewAgreement(a.upright, view)));
	return Math.max(upright, TURNED_LAYOUT_DISCOUNT * turned);
}

function viewAgreement(a: LayoutView, b: LayoutView): number {
	const regions = regionAgreement(a.layout, b.layout);
	const edges = edgeAgreement(a.edges, b.edges);
	return REGION_WEIGHT * regions + (1 - REGION_WEIGHT) * edges;
}
