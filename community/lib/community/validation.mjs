export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const fail = (status, message) => { throw new ApiError(status, message); };
export const TOPICS = ['water','energy','transport','broadband','ai','democracy','other'];
export const HUMAN_CHECKS = ['written','video','in_person','accessible_alternative'];
export const DAILY_LIMITS = Object.freeze({ membership:3, posts:5, replies:20, reception:200, reports:10, appeals:3, meetups:2, interest:30, review:200 });

export function text(value, label, minimum, maximum, fallback) {
  if (value === undefined && fallback !== undefined) value = fallback;
  if (typeof value !== 'string') fail(400, `${label} must be text.`);
  const result = value.trim();
  if (result.length < minimum || result.length > maximum || /[\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(result)) fail(400, `${label} must contain ${minimum}–${maximum} characters.`);
  return result;
}
export function oneOf(value, choices, label) {
  if (!choices.includes(value)) fail(400, `Choose a valid ${label}.`);
  return value;
}
export function integer(value, minimum, maximum, label) {
  if (!Number.isInteger(value) || value < minimum || value > maximum) fail(400, `${label} must be a whole number from ${minimum} to ${maximum}.`);
  return value;
}
export function boolean(value, label) {
  if (typeof value !== 'boolean') fail(400, `Choose whether ${label}.`);
  return value;
}
export function consent(value, label) {
  if (value !== true) fail(400, `${label} must be explicitly confirmed.`);
}
export function identifier(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,79}$/.test(value)) fail(400, 'Invalid item identifier.');
  return value;
}
export function sourceUrl(value) {
  const raw = text(value, 'Source link', 8, 2048);
  if (/[\u0000-\u0020\u007F]/.test(raw)) fail(400, 'Source links must be complete HTTP(S) URLs.');
  let parsed;
  try { parsed = new URL(raw); } catch { fail(400, 'Source links must be complete HTTP(S) URLs.'); }
  if (!['http:','https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) fail(400, 'Source links must be complete HTTP(S) URLs without credentials.');
  return parsed.href;
}
export function sources(value) {
  if (!Array.isArray(value) || value.length > 5) fail(400, 'Include up to five source links.');
  return value.map(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item)) fail(400, 'Each source needs a title and URL.');
    return { title:text(item.title,'Source title',2,180),url:sourceUrl(item.url) };
  });
}
export function trimarc(value) {
  if (value === undefined || value === null || value === '') return null;
  const code = text(value,'TriMarc code',3,4).toUpperCase();
  if (!/^[A-E]{2}(?:[A-C]|[DE][0-5])$/.test(code)) fail(400, 'TriMarc needs three A–E letters, plus a consent digit 0–5 only for enforcement D or E.');
  return code;
}
export function futureDate(value, now) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/.test(value)) fail(400, 'Use an ISO UTC start time ending in Z.');
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp) || timestamp <= Date.parse(now) || timestamp > Date.parse(now) + 366*86400000) fail(400, 'Choose a future start time within one year.');
  if (new Date(timestamp).toISOString().slice(0,19) !== value.slice(0,19)) fail(400, 'Choose a valid calendar date and time.');
  return new Date(timestamp).toISOString();
}
export async function readMutation(request) {
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) fail(403, 'Changes must be submitted from OurVoice itself.');
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && !['same-origin','none'].includes(fetchSite)) fail(403, 'Cross-site changes are not accepted.');
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) fail(415, 'Send this change as JSON.');
  const declared = request.headers.get('content-length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared) > 50000)) fail(413, 'This submission is too large.');
  const reader = request.body?.getReader();
  if (!reader) fail(400, 'A JSON object is required.');
  let size = 0;
  const chunks = [];
  while (true) {
    const {done,value} = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 50000) { await reader.cancel(); fail(413, 'This submission is too large.'); }
    chunks.push(value);
  }
  const buffer = new Uint8Array(size); let offset = 0;
  for (const chunk of chunks) { buffer.set(chunk,offset); offset += chunk.byteLength; }
  let parsed;
  try { parsed = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer)); }
  catch { fail(400, 'A valid JSON object is required.'); }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) fail(400, 'A JSON object is required.');
  return parsed;
}
