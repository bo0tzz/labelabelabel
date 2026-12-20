import { describe, expect, it } from 'vitest';
import type { LoadedMedia } from '#lib/printers/types.js';
import { MEDIA } from './media.js';
import { describeTape, tapeOptions } from './tapes.js';

const tape = (
	partNumber: string,
	{
		mediaId = 'tze-24',
		kind = 'laminated',
		status = 'owned'
	}: { mediaId?: string; kind?: string; status?: 'owned' | 'low' | 'empty' } = {}
) => ({ mediaId, kind, tape: 'white', text: 'black', partNumber, status });

const loadedN: LoadedMedia = {
	id: 'tze-24',
	name: '24 mm',
	key: 'brother-pt:3:24:1:8',
	kind: 'non-laminated',
	tape: 'white',
	text: 'black'
};

describe('tapeOptions', () => {
	it('keeps laminated and non-laminated tape apart', () => {
		const options = tapeOptions(
			[tape('TZe-251'), tape('TZe-N251', { kind: 'non-laminated' })],
			loadedN,
			{ id: 'tze-24', kind: 'laminated', tape: 'white', text: 'black' }
		);
		expect(options).toEqual([
			{
				key: 'tze-24|laminated|white|black',
				media: { id: 'tze-24', kind: 'laminated', tape: 'white', text: 'black' },
				title: '24 mm, black on white',
				detail: 'TZe-251',
				loaded: false
			},
			{
				key: 'tze-24|non-laminated|white|black',
				media: { id: 'tze-24', kind: 'non-laminated', tape: 'white', text: 'black' },
				title: '24 mm non-laminated, black on white',
				detail: 'TZe-N251',
				loaded: true
			}
		]);
	});

	it('lists the same cassette once', () => {
		const options = tapeOptions([tape('TZe-251'), tape('TZe-251', { status: 'low' })], null, {
			id: 'tze-24'
		});
		expect(options.slice(1).map((o) => [o.key, o.detail])).toEqual([
			['tze-24|laminated|white|black', 'TZe-251, TZe-251 · low']
		]);
	});

	it("leaves out used up tapes and adds the label's own tape", () => {
		const options = tapeOptions(
			[tape('TZe-231', { mediaId: 'tze-12', status: 'empty' }), tape('TZe-251')],
			null,
			{ id: 'tze-12' }
		);
		expect(options.map((o) => [o.key, o.title, o.detail])).toEqual([
			['tze-12|||', '12 mm', 'not in your tapes'],
			['tze-24|laminated|white|black', '24 mm, black on white', 'TZe-251']
		]);
	});

	it('offers every width before any tape has been inserted', () => {
		const options = tapeOptions([], null, { id: 'tze-12' });
		expect(options.map((o) => o.key)).toEqual(MEDIA.map((m) => `${m.id}|||`));
	});
});

describe('describeTape', () => {
	it('names the kind only where it is not the usual tape', () => {
		expect(describeTape({ id: 'tze-24', kind: 'laminated' })).toBe('24 mm');
		expect(describeTape({ id: 'tze-24', kind: 'non-laminated', tape: 'white' })).toBe(
			'24 mm non-laminated, any on white'
		);
		expect(describeTape({ id: 'hs21-11.7', kind: 'hs21' })).toBe('HS 11.7 mm');
	});
});
