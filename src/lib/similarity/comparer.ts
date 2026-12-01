import type { FlagAttributes } from '#lib/models/flags.js';
import { arrangementAgreement, toPalette, type PaletteColor } from './arrangement.js';
import { colorSimilarity } from './colors.js';
import { createEdgeProfiler, edgeAgreement, turnEdges, type EdgeProfile } from './edges.js';
import { TURNS, turnGrid } from './grid.js';
import { regionAgreement } from './regions.js';

const REGION_WEIGHT = 0.3;
const TURNED_LAYOUT_DISCOUNT = 0.8;
const ARRANGEMENT_STRICTNESS = 3;
const STRONGER_SCORE_EMPHASIS = 1.5;

export interface FlagSimilarity {
	color: number;
	layout: number;
	arrangement: number;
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
	cells: string;
	palette: PaletteColor[];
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
			const { layout, edges, colors } = flags[code];
			const palette = toPalette(colors);
			return [
				code,
				{
					upright: { layout, cells: layout.join(''), palette, edges: profileEdges(edges) },
					turned: TURNS.map((turn) => {
						const turnedLayout = turnGrid(layout, turn);
						return {
							layout: turnedLayout,
							cells: turnedLayout.join(''),
							palette,
							edges: profileEdges(turnEdges(edges, turn))
						};
					})
				}
			];
		})
	);

	function compare(a: string, b: string): FlagSimilarity {
		const viewsA = views.get(a)!;
		const viewsB = views.get(b)!;
		const color = colorSimilarity(flags[a].colors, flags[b].colors);
		const layout = bestOrientation(viewsA, viewsB, layoutAgreement);
		const arrangement = bestOrientation(viewsA, viewsB, arrangementAgreement);
		const overall = combineScores(layout, Math.max(color, arrangement ** ARRANGEMENT_STRICTNESS));
		return { color, layout, arrangement, overall };
	}

	function rank(code: string, aspect: SimilarityAspect = 'overall'): ComparedFlag[] {
		return codes
			.filter((other) => other !== code)
			.map((other) => ({ code: other, similarity: compare(code, other) }))
			.sort((x, y) => y.similarity[aspect] - x.similarity[aspect]);
	}

	return { compare, rank };
}

/** Power mean of two scores, so the stronger one carries more weight than in a plain average. */
export function combineScores(a: number, b: number): number {
	const emphasis = STRONGER_SCORE_EMPHASIS;
	return ((a ** emphasis + b ** emphasis) / 2) ** (1 / emphasis);
}

/** Scores flags as drawn, or a quarter turn apart at a discount, so rotated designs relate without outranking true matches. */
function bestOrientation(
	a: LayoutViews,
	b: LayoutViews,
	agreement: (a: LayoutView, b: LayoutView) => number
): number {
	const upright = agreement(a.upright, b.upright);
	const turned = Math.max(...b.turned.map((view) => agreement(a.upright, view)));
	return Math.max(upright, TURNED_LAYOUT_DISCOUNT * turned);
}

function layoutAgreement(a: LayoutView, b: LayoutView): number {
	const regions = regionAgreement(a.layout, b.layout);
	const edges = edgeAgreement(a.edges, b.edges);
	return REGION_WEIGHT * regions + (1 - REGION_WEIGHT) * edges;
}
