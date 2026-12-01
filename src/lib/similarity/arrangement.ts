import type { FlagColor } from '#lib/models/flags.js';
import { deltaE2000, hexToRgb, rgbToLab, type Lab } from '#lib/utils/color.js';

const TRANSPARENT = '.';
const SAME_FAMILY_FLOOR = 0.7;
const SHADE_SCALE = 20;
const SHADE_LENIENCY = 1.5;

const COLOR_FAMILIES: Record<string, string> = {
	red: 'red',
	maroon: 'red',
	blue: 'blue',
	navy: 'blue',
	'light blue': 'blue'
};

/** A layout grid flattened to one string, with the palette its cells index into. */
export interface ArrangementView {
	cells: string;
	palette: PaletteColor[];
}

export interface PaletteColor {
	lab: Lab;
	family: string;
}

export function toPalette(colors: FlagColor[]): PaletteColor[] {
	return colors.map((color) => ({
		lab: rgbToLab(hexToRgb(color.hex)),
		family: COLOR_FAMILIES[color.name] ?? color.name
	}));
}

/**
 * How closely the colors in the same positions match. Colors from the same family, like navy and sky blue,
 * count as a strong match whatever their shade, so the same design in different shades still scores high.
 */
export function arrangementAgreement(a: ArrangementView, b: ArrangementView): number {
	const { cells: cellsA } = a;
	const { cells: cellsB } = b;
	const overlaps = new Map<string, number>();

	for (let i = 0; i < cellsA.length; i++) {
		const key = cellsA[i] + cellsB[i];
		overlaps.set(key, (overlaps.get(key) ?? 0) + 1);
	}

	let matched = 0;
	for (const [key, count] of overlaps) {
		matched += count * cellSimilarity(key[0], key[1], a.palette, b.palette);
	}
	return matched / cellsA.length;
}

function cellSimilarity(
	cellA: string,
	cellB: string,
	paletteA: PaletteColor[],
	paletteB: PaletteColor[]
): number {
	if (cellA === TRANSPARENT || cellB === TRANSPARENT) return cellA === cellB ? 1 : 0;

	const colorA = paletteA[Number(cellA)];
	const colorB = paletteB[Number(cellB)];
	const shade = shadeSimilarity(colorA.lab, colorB.lab);
	return colorA.family === colorB.family
		? SAME_FAMILY_FLOOR + (1 - SAME_FAMILY_FLOOR) * shade
		: shade;
}

function shadeSimilarity(a: Lab, b: Lab): number {
	return Math.max(0, 1 - (deltaE2000(a, b) / SHADE_SCALE) ** SHADE_LENIENCY);
}
