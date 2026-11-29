import { expect, test } from 'vitest';
import { signedPoints } from './format.js';

test.each([
	[1000, '+1,000'],
	[-200, '−200'],
	[0, '0'],
	[-12500, '−12,500']
])('formats %i as %s', (points, expected) => {
	expect(signedPoints(points)).toBe(expected);
});
