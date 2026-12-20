import { tapeLabel } from '#lib/colors.js';
import type { MediaRef } from '#lib/label/types.js';
import { getMedia, MEDIA, mediaKey } from '#lib/media.js';
import type { LoadedMedia } from '#lib/printers/types.js';

/** Usual length of a new cassette of this kind, per Brother's product line. */
export function nominalLengthMm(tape: { kind: string; tape?: string | null }): number {
	if (tape.kind === 'hs21' || tape.kind === 'hs31') return 1500;
	if (tape.tape?.startsWith('fluorescent')) return 5000;
	return 8000;
}

export function tapeLengthMm(tape: {
	kind: string;
	tape?: string | null;
	lengthMm?: number | null;
}) {
	return tape.lengthMm ?? nominalLengthMm(tape);
}

const KIND_NAMES: Record<string, string> = {
	hs21: 'heat shrink 2:1',
	hs31: 'heat shrink 3:1'
};

export function kindName(kind: string) {
	return KIND_NAMES[kind] ?? kind;
}

/** A tape as people name it, e.g. `24 mm` or `24 mm non-laminated, black on white`. */
export function describeTape(media: {
	id: string;
	kind?: string | null;
	tape?: string | null;
	text?: string | null;
}) {
	// Laminated is the usual tape, and heat shrink names say so already.
	const name = `${getMedia(media.id)?.name ?? media.id}${media.kind === 'non-laminated' ? ' non-laminated' : ''}`;
	return media.tape || media.text ? `${name}, ${tapeLabel(media)}` : name;
}

export interface TapeOption {
	key: string;
	media: MediaRef;
	title: string;
	detail?: string;
	loaded?: boolean;
}

interface OwnedTape {
	mediaId: string;
	kind: string;
	tape: string | null;
	text: string | null;
	partNumber: string | null;
	status: 'owned' | 'low' | 'empty';
}

/**
 * Tapes to make a label for: one option per width, kind and colours among the owned cassettes,
 * plus the label's own tape if it isn't among them. With nothing owned yet, every known width.
 */
export function tapeOptions(
	tapes: OwnedTape[],
	loaded: LoadedMedia | null,
	current: MediaRef
): TapeOption[] {
	const loadedKey = loaded ? mediaKey(loaded) : undefined;
	const byKey = new Map<string, TapeOption>();
	for (const t of tapes) {
		if (t.status === 'empty') continue;
		const media: MediaRef = {
			id: t.mediaId,
			kind: t.kind,
			tape: t.tape ?? undefined,
			text: t.text ?? undefined
		};
		const key = mediaKey(media);
		const detail = [t.partNumber, t.status === 'low' ? 'low' : ''].filter(Boolean).join(' · ');
		// The same cassette can be listed twice, e.g. once added by hand.
		const option = byKey.get(key);
		if (option) {
			option.detail = [...new Set([option.detail, detail].filter(Boolean))].join(', ');
			continue;
		}
		byKey.set(key, { key, media, title: describeTape(media), detail, loaded: key === loadedKey });
	}
	const options = [...byKey.values()];
	if (!options.length) {
		for (const m of MEDIA) options.push({ key: mediaKey(m), media: { id: m.id }, title: m.name });
	}
	const currentKey = mediaKey(current);
	if (!options.some((o) => o.key === currentKey)) {
		options.unshift({
			key: currentKey,
			media: current,
			title: describeTape(current),
			detail: 'not in your tapes'
		});
	}
	return options;
}
