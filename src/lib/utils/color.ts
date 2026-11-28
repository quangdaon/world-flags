export type Rgb = readonly [number, number, number];
export type Lab = readonly [number, number, number];

export function hexToRgb(hex: string): Rgb {
	const value = Number.parseInt(hex.slice(1), 16);
	return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

export function rgbToHex([r, g, b]: Rgb): string {
	return `#${[r, g, b].map((channel) => Math.round(channel).toString(16).padStart(2, '0')).join('')}`;
}

export function rgbToLab([r, g, b]: Rgb): Lab {
	const [x, y, z] = linearRgbToXyz(toLinear(r), toLinear(g), toLinear(b));
	const fx = labCurve(x / 0.95047);
	const fy = labCurve(y);
	const fz = labCurve(z / 1.08883);
	return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}

export function labDistance(a: Lab, b: Lab): number {
	return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function toLinear(channel: number): number {
	const c = channel / 255;
	return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearRgbToXyz(r: number, g: number, b: number): [number, number, number] {
	return [
		0.4124 * r + 0.3576 * g + 0.1805 * b,
		0.2126 * r + 0.7152 * g + 0.0722 * b,
		0.0193 * r + 0.1192 * g + 0.9505 * b
	];
}

function labCurve(t: number): number {
	return t > 216 / 24389 ? Math.cbrt(t) : (841 / 108) * t + 4 / 29;
}
