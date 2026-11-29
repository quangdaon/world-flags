import { turnGrid, type Turn } from './grid.js';

const ORIENTATION_BUCKETS = 8;
const NO_EDGE = '.';
const EDGE_TOLERANCE = 1.5;
const MATCH_RADIUS = Math.ceil(EDGE_TOLERANCE * 4);
const MIN_EDGE_WEIGHT = 0.1;

interface Edge {
	x: number;
	y: number;
	bucket: number;
}

interface Grid {
	columns: number;
	rows: number;
}

/** A flag's edges with their rarity weights, and how well each position and direction would match them. */
export interface EdgeProfile {
	grid: Grid;
	edges: Edge[];
	weights: number[];
	matchField: Float32Array;
}

/** Learns edge rarity across the given flags, so profiles built with it count common lines for less than distinctive ones. */
export function createEdgeProfiler(edgeGrids: string[][]): (edgeGrid: string[]) => EdgeProfile {
	const grid = { columns: edgeGrids[0][0].length, rows: edgeGrids[0].length };
	const rarity = edgeRarity(edgeGrids.map(parseEdges), grid);

	return (edgeGrid) => {
		const edges = parseEdges(edgeGrid);
		return {
			grid,
			edges,
			weights: edges.map((edge) => rarity[fieldIndex(edge, grid)]),
			matchField: matchField(edges, grid)
		};
	};
}

export function turnEdges(edgeGrid: string[], turn: Turn): string[] {
	const quarterTurn = ORIENTATION_BUCKETS / 2;
	return turnGrid(edgeGrid, turn, (cell) =>
		cell === NO_EDGE ? cell : String((Number(cell) + quarterTurn) % ORIENTATION_BUCKETS)
	);
}

export function edgeAgreement(a: EdgeProfile, b: EdgeProfile): number {
	if (a.edges.length === 0 || b.edges.length === 0)
		return a.edges.length === b.edges.length ? 1 : 0;
	return (coverage(a, b) + coverage(b, a)) / 2;
}

function coverage(from: EdgeProfile, to: EdgeProfile): number {
	let matched = 0;
	let total = 0;
	from.edges.forEach((edge, i) => {
		matched += from.weights[i] * to.matchField[fieldIndex(edge, to.grid)];
		total += from.weights[i];
	});
	return matched / total;
}

function parseEdges(rows: string[]): Edge[] {
	return rows.flatMap((row, y) =>
		[...row].flatMap((cell, x) => (cell === NO_EDGE ? [] : [{ x, y, bucket: Number(cell) }]))
	);
}

function edgeRarity(flags: Edge[][], grid: Grid): Float64Array {
	const counts = new Uint16Array(grid.columns * grid.rows * ORIENTATION_BUCKETS);
	for (const edges of flags) {
		const nearby = new Set(edges.flatMap((edge) => neighborhood(edge, grid, 1)));
		for (const index of nearby) counts[index]++;
	}
	return Float64Array.from(
		counts,
		(count) => MIN_EDGE_WEIGHT + Math.log((flags.length + 1) / (count + 1))
	);
}

function neighborhood({ x, y, bucket }: Edge, grid: Grid, radius: number): number[] {
	const indices: number[] = [];
	for (let dy = -radius; dy <= radius; dy++) {
		for (let dx = -radius; dx <= radius; dx++) {
			if (!inGrid(x + dx, y + dy, grid)) continue;
			for (let db = -1; db <= 1; db++) {
				const turned = (bucket + db + ORIENTATION_BUCKETS) % ORIENTATION_BUCKETS;
				indices.push(fieldIndex({ x: x + dx, y: y + dy, bucket: turned }, grid));
			}
		}
	}
	return indices;
}

function matchField(edges: Edge[], grid: Grid): Float32Array {
	const field = new Float32Array(grid.columns * grid.rows * ORIENTATION_BUCKETS);
	for (const edge of edges) {
		for (let dy = -MATCH_RADIUS; dy <= MATCH_RADIUS; dy++) {
			for (let dx = -MATCH_RADIUS; dx <= MATCH_RADIUS; dx++) {
				if (!inGrid(edge.x + dx, edge.y + dy, grid)) continue;
				const proximity = Math.exp(-Math.hypot(dx, dy) / EDGE_TOLERANCE);
				for (let bucket = 0; bucket < ORIENTATION_BUCKETS; bucket++) {
					const probe = { x: edge.x + dx, y: edge.y + dy, bucket };
					const index = fieldIndex(probe, grid);
					field[index] = Math.max(field[index], proximity * alignment(edge.bucket, bucket));
				}
			}
		}
	}
	return field;
}

function alignment(a: number, b: number): number {
	return Math.cos(((a - b) * Math.PI) / ORIENTATION_BUCKETS) ** 2;
}

function inGrid(x: number, y: number, grid: Grid): boolean {
	return x >= 0 && y >= 0 && x < grid.columns && y < grid.rows;
}

function fieldIndex({ x, y, bucket }: Edge, grid: Grid): number {
	return (y * grid.columns + x) * ORIENTATION_BUCKETS + bucket;
}
