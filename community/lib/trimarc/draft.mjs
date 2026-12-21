import { encodeTrimarc } from './model.mjs';

/** Unchosen fields stay null. This draft is never a saved or inferred position. */
export function emptyTrimarcDraft() {
  return { force: null, scale: null, enforcement: null, consent: null };
}

/** Moving back to A/B/C must discard an earlier consent digit. Zero remains valid. */
export function updateTrimarcDraft(draft, axis, value) {
  const next = { force: draft.force, scale: draft.scale, enforcement: draft.enforcement, consent: draft.consent };
  if (axis === 'consent') {
    if (!['D', 'E'].includes(next.enforcement)) throw new TypeError('A consent digit is only used at enforcement D or E.');
    if (value !== null && (!Number.isInteger(value) || value < 0 || value > 5)) throw new TypeError('Choose a consent digit from 0 to 5.');
  } else {
    if (!['force', 'scale', 'enforcement'].includes(axis)) throw new TypeError('Choose a TriMarc axis.');
    if (value !== null && (typeof value !== 'string' || !/^[A-E]$/.test(value))) throw new TypeError('Choose a letter from A to E.');
  }
  next[axis] = value;
  if (!['D', 'E'].includes(next.enforcement)) next.consent = null;
  return next;
}

export function completeTrimarcCode(draft) {
  try { return encodeTrimarc(draft); }
  catch { return null; }
}
