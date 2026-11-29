import { describe, expect, test } from 'vitest';
import { deltaE2000, type Lab } from './color.js';

describe('deltaE2000', () => {
	test.each([
		[[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
		[[50, 3.1571, -77.2803], [50, 0, -82.7485], 2.8615],
		[[50, 0, 0], [50, -1, 2], 2.3669],
		[[50, 2.5, 0], [73, 25, -18], 27.1492],
		[[2.0776, 0.0795, -1.135], [0.9033, -0.0636, -0.5514], 0.9082],
		[[90.9257, -0.5406, -0.9208], [88.6381, -0.8985, -0.7239], 1.5381]
	] satisfies [Lab, Lab, number][])(
		'matches the reference difference for %j and %j',
		(a, b, expected) => {
			expect(deltaE2000(a, b)).toBeCloseTo(expected, 4);
		}
	);

	test('is symmetric', () => {
		const a: Lab = [40, 60, 30];
		const b: Lab = [55, -20, 45];
		expect(deltaE2000(a, b)).toBeCloseTo(deltaE2000(b, a), 10);
	});
});
