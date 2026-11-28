/** Adjusted Rand index of two layouts' regions, so identical shapes match regardless of color. */
export function regionAgreement(a: string[], b: string[]): number {
	const cellsA = a.join('');
	const cellsB = b.join('');
	const pairCounts = new Map<string, number>();
	const countsA = new Map<string, number>();
	const countsB = new Map<string, number>();

	for (let i = 0; i < cellsA.length; i++) {
		increment(pairCounts, cellsA[i] + cellsB[i]);
		increment(countsA, cellsA[i]);
		increment(countsB, cellsB[i]);
	}

	const index = sumPairs(pairCounts);
	const pairsA = sumPairs(countsA);
	const pairsB = sumPairs(countsB);
	const expected = (pairsA * pairsB) / pairs(cellsA.length);
	const maximum = (pairsA + pairsB) / 2;

	if (maximum === expected) return cellsA === cellsB ? 1 : 0;
	return Math.max(0, (index - expected) / (maximum - expected));
}

function increment(counts: Map<string, number>, key: string) {
	counts.set(key, (counts.get(key) ?? 0) + 1);
}

function sumPairs(counts: Map<string, number>): number {
	let total = 0;
	for (const count of counts.values()) total += pairs(count);
	return total;
}

function pairs(count: number): number {
	return (count * (count - 1)) / 2;
}
