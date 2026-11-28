export interface FlagColor {
	hex: string;
	name: string;
	share: number;
}

/**
 * Visual traits of a flag on a fixed grid. `layout` cells index into `colors` (`.` is transparent);
 * `edges` cells hold the direction of any region boundary in eighths of a half-turn (`.` is none).
 */
export interface FlagAttributes {
	aspectRatio: number;
	colors: FlagColor[];
	layout: string[];
	edges: string[];
}

export interface RankedFlag {
	code: string;
	similarity: number;
}
