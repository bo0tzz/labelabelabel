import { describe, expect, it } from 'vitest';
import { createBitmap } from '#lib/bitmap.js';
import { getMedia, mmToDots } from '#lib/media.js';
import { printDeadlineMs } from './driver.js';

describe('printDeadlineMs', () => {
	const media = getMedia('tze-24')!;

	it('gives long jobs time to print at well under rated speed', () => {
		const metre = createBitmap(mmToDots(1000, 360), media.dots);
		expect(printDeadlineMs([metre, metre], { media, highRes: true })).toBeGreaterThan(200_000);
	});

	it('gives short labels at least half a minute', () => {
		const short = createBitmap(mmToDots(10, 180), media.dots);
		expect(printDeadlineMs([short], { media })).toBeGreaterThanOrEqual(30_000);
	});

	it('is a whole number of milliseconds, as AbortSignal.timeout requires', () => {
		// 1001 dots at 360 dpi is not a whole number of millimetres.
		const odd = createBitmap(1001, media.dots);
		const deadline = printDeadlineMs([odd], { media, highRes: true });
		expect(Number.isInteger(deadline)).toBe(true);
		expect(() => AbortSignal.timeout(deadline)).not.toThrow();
	});
});
