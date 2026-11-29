import type { FlagColor } from '#lib/models/flags.js';
import { deltaE2000, hexToRgb, rgbToLab, type Lab } from '#lib/utils/color.js';

const COLOR_DISTANCE_SCALE = 20;
const SHADE_LENIENCY = 1.5;
const PROPORTION_WEIGHT = 0.3;

/** Scores shared colors mostly by presence and forgives small shade differences, so palettes in the same hues match closely. */
export function colorSimilarity(a: FlagColor[], b: FlagColor[]): number {
	const labsA = toLabs(a);
	const labsB = toLabs(b);
	const presence =
		(nearestColorDistance(a, labsA, labsB) + nearestColorDistance(b, labsB, labsA)) / 2;
	const proportion = transportDistance(a, labsA, b, labsB);
	const distance = (1 - PROPORTION_WEIGHT) * presence + PROPORTION_WEIGHT * proportion;
	return Math.max(0, 1 - (distance / COLOR_DISTANCE_SCALE) ** SHADE_LENIENCY);
}

function nearestColorDistance(colors: FlagColor[], from: Lab[], to: Lab[]): number {
	const shares = normalizedShares(colors);
	return from.reduce(
		(sum, lab, i) => sum + shares[i] * Math.min(...to.map((other) => deltaE2000(lab, other))),
		0
	);
}

function transportDistance(a: FlagColor[], labsA: Lab[], b: FlagColor[], labsB: Lab[]): number {
	const supply = normalizedShares(a);
	const demand = normalizedShares(b);
	const routes = labsA
		.flatMap((labA, from) =>
			labsB.map((labB, to) => ({ from, to, distance: deltaE2000(labA, labB) }))
		)
		.sort((x, y) => x.distance - y.distance);

	let cost = 0;
	for (const { from, to, distance } of routes) {
		const flow = Math.min(supply[from], demand[to]);
		supply[from] -= flow;
		demand[to] -= flow;
		cost += flow * distance;
	}
	return cost;
}

function toLabs(colors: FlagColor[]): Lab[] {
	return colors.map((color) => rgbToLab(hexToRgb(color.hex)));
}

function normalizedShares(colors: FlagColor[]): number[] {
	const total = colors.reduce((sum, color) => sum + color.share, 0);
	return colors.map((color) => color.share / total);
}
