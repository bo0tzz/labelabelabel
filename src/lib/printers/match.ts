import type { MediaRef } from '#lib/label/types.js';
import type { LoadedMedia } from './types.js';

/** Why a label can't print on the loaded tape. */
export type TapeMismatch = 'no-tape' | 'size' | 'kind' | 'colour';

export function tapeMismatch(
	want: MediaRef,
	loaded: LoadedMedia | null | undefined
): TapeMismatch | null {
	if (!loaded) return 'no-tape';
	if (loaded.id !== want.id) return 'size';
	if (want.kind && want.kind !== loaded.kind) return 'kind';
	if ((want.tape && want.tape !== loaded.tape) || (want.text && want.text !== loaded.text)) {
		return 'colour';
	}
	return null;
}

/** The printer refuses another width, but prints on another kind or colour of tape if told to. */
export function canForce(mismatch: TapeMismatch | null) {
	return mismatch === 'kind' || mismatch === 'colour';
}

/** Laminated tape is half cut unless asked otherwise, so the blank lead stays on the backing. */
export function defaultHalfCut(loaded: LoadedMedia | null | undefined) {
	return loaded?.kind === 'laminated';
}
