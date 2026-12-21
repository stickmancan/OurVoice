import type { TrimarcAxis, TrimarcConsent, TrimarcLetter } from './model.mjs';
export type TrimarcDraft = { force: TrimarcLetter | null; scale: TrimarcLetter | null; enforcement: TrimarcLetter | null; consent: TrimarcConsent | null };
export function emptyTrimarcDraft(): TrimarcDraft;
export function updateTrimarcDraft(draft: TrimarcDraft, axis: TrimarcAxis, value: TrimarcLetter | null): TrimarcDraft;
export function updateTrimarcDraft(draft: TrimarcDraft, axis: 'consent', value: TrimarcConsent | null): TrimarcDraft;
export function completeTrimarcCode(draft: TrimarcDraft): string | null;
