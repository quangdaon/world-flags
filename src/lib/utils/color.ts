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

/** CIEDE2000 color difference, which weighs hue shifts more heavily than lightness or saturation shifts. */
export function deltaE2000([l1, a1, b1]: Lab, [l2, a2, b2]: Lab): number {
	const chroma1 = Math.hypot(a1, b1);
	const chroma2 = Math.hypot(a2, b2);
	const meanChroma7 = ((chroma1 + chroma2) / 2) ** 7;
	const g = 0.5 * (1 - Math.sqrt(meanChroma7 / (meanChroma7 + 25 ** 7)));

	const a1Prime = a1 * (1 + g);
	const a2Prime = a2 * (1 + g);
	const c1 = Math.hypot(a1Prime, b1);
	const c2 = Math.hypot(a2Prime, b2);
	const h1 = hueDegrees(b1, a1Prime);
	const h2 = hueDegrees(b2, a2Prime);

	const deltaL = l2 - l1;
	const deltaC = c2 - c1;
	const hueStep = c1 * c2 === 0 ? 0 : wrapHueStep(h2 - h1);
	const deltaH = 2 * Math.sqrt(c1 * c2) * Math.sin(radians(hueStep / 2));

	const meanL = (l1 + l2) / 2;
	const meanC = (c1 + c2) / 2;
	const meanH = meanHue(h1, h2, c1 * c2);

	const t =
		1 -
		0.17 * Math.cos(radians(meanH - 30)) +
		0.24 * Math.cos(radians(2 * meanH)) +
		0.32 * Math.cos(radians(3 * meanH + 6)) -
		0.2 * Math.cos(radians(4 * meanH - 63));
	const lightnessScale = 1 + (0.015 * (meanL - 50) ** 2) / Math.sqrt(20 + (meanL - 50) ** 2);
	const chromaScale = 1 + 0.045 * meanC;
	const hueScale = 1 + 0.015 * meanC * t;
	const meanC7 = meanC ** 7;
	const rotation =
		-2 *
		Math.sqrt(meanC7 / (meanC7 + 25 ** 7)) *
		Math.sin(radians(60 * Math.exp(-(((meanH - 275) / 25) ** 2))));

	const lightnessTerm = deltaL / lightnessScale;
	const chromaTerm = deltaC / chromaScale;
	const hueTerm = deltaH / hueScale;
	return Math.sqrt(
		lightnessTerm ** 2 + chromaTerm ** 2 + hueTerm ** 2 + rotation * chromaTerm * hueTerm
	);
}

function hueDegrees(b: number, a: number): number {
	if (a === 0 && b === 0) return 0;
	const degrees = (Math.atan2(b, a) * 180) / Math.PI;
	return degrees < 0 ? degrees + 360 : degrees;
}

function wrapHueStep(step: number): number {
	if (step > 180) return step - 360;
	if (step < -180) return step + 360;
	return step;
}

function meanHue(h1: number, h2: number, chromaProduct: number): number {
	if (chromaProduct === 0) return h1 + h2;
	if (Math.abs(h1 - h2) <= 180) return (h1 + h2) / 2;
	return h1 + h2 < 360 ? (h1 + h2 + 360) / 2 : (h1 + h2 - 360) / 2;
}

function radians(degrees: number): number {
	return (degrees * Math.PI) / 180;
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
