export function signedPoints(points: number): string {
	if (points === 0) return '0';
	return `${points > 0 ? '+' : '−'}${Math.abs(points).toLocaleString('en-US')}`;
}
