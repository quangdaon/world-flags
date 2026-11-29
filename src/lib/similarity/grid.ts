export type Turn = 'clockwise' | 'counterclockwise';

export const TURNS: readonly Turn[] = ['clockwise', 'counterclockwise'];

/** Rotates a grid a quarter turn, stretching it back to its original dimensions. */
export function turnGrid(
	rows: string[],
	turn: Turn,
	turnCell: (cell: string) => string = (cell) => cell
): string[] {
	const height = rows.length;
	const width = rows[0].length;

	return rows.map((_, y) => {
		let row = '';
		for (let x = 0; x < width; x++) {
			const u = (x + 0.5) / width;
			const v = (y + 0.5) / height;
			const [sourceX, sourceY] = turn === 'clockwise' ? [v, 1 - u] : [1 - v, u];
			row += turnCell(rows[Math.floor(sourceY * height)][Math.floor(sourceX * width)]);
		}
		return row;
	});
}
