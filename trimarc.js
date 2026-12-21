/**
 * TriMarc of Political and Social Discourse.
 * Faithful to the founder-supplied, two-page August 2026 framework.
 * Reception is deliberately separate and never enters this code.
 */

const freezeOptions = (options) => Object.freeze(options.map(Object.freeze));

export const TRIMARC_AXES = Object.freeze({
  force: freezeOptions([
    { value: 'A', label: 'I entertain it', description: 'A possibility I am willing to consider.' },
    { value: 'B', label: 'I think it', description: 'My present view, held tentatively.' },
    { value: 'C', label: 'I believe it', description: 'A belief I hold.' },
    { value: 'D', label: 'I’m convinced', description: 'A belief I hold with strong confidence.' },
    { value: 'E', label: 'I’m certain', description: 'A belief I hold with certainty.' },
  ]),
  scale: freezeOptions([
    { value: 'A', label: 'Self', description: 'The claim applies to me.' },
    { value: 'B', label: 'Family', description: 'The claim applies to my family.' },
    { value: 'C', label: 'Community', description: 'The claim applies to a community.' },
    { value: 'D', label: 'Institution', description: 'The claim applies to an institution.' },
    { value: 'E', label: 'Polity', description: 'The claim applies to a political community, such as a country.' },
  ]),
  enforcement: freezeOptions([
    { value: 'A', label: 'Hold privately', description: 'I would hold this belief privately.' },
    { value: 'B', label: 'Advocate', description: 'I would make the case for it through persuasion.' },
    { value: 'C', label: 'Pressure socially', description: 'I would apply social pressure. This crosses the framework’s coercion line.' },
    { value: 'D', label: 'Mandate institutionally', description: 'I would seek an institutional requirement. A consent qualifier is needed.' },
    { value: 'E', label: 'Compel by force', description: 'I would compel compliance by force. A consent qualifier is needed.' },
  ]),
});

export const CONSENT_OPTIONS = freezeOptions([
  { value: 0, label: 'Any support at all', description: 'I would proceed with any support at all.' },
  { value: 1, label: 'Largest single block', description: 'I would require the largest single block of support.' },
  { value: 2, label: 'More than 50%', description: 'I would require support from more than 50%.' },
  { value: 3, label: 'More than 66%', description: 'I would require support from more than 66%.' },
  { value: 4, label: 'More than 75%', description: 'I would require support from more than 75%.' },
  { value: 5, label: 'More than 95%', description: 'I would require support from more than 95%.' },
]);

const AXES = ['force', 'scale', 'enforcement'];
const LETTER = /^[A-E]$/;
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

/**
 * Validate and return only the four canonical fields.
 * Force means strength of conviction, not physical force.
 * Consent is cleared below D, so a previous digit cannot silently survive a
 * change back to advocacy or social pressure. At D/E it must be explicit.
 */
export function normaliseTrimarc(input) {
  if (!isRecord(input)) throw new TypeError('Choose all three TriMarc settings.');
  const result = {};
  for (const axis of AXES) {
    if (!Object.hasOwn(input, axis) || typeof input[axis] !== 'string' || !LETTER.test(input[axis])) {
      throw new TypeError(`Choose a ${axis} setting from A to E.`);
    }
    result[axis] = input[axis];
  }
  const needsConsent = result.enforcement === 'D' || result.enforcement === 'E';
  if (needsConsent) {
    if (!Object.hasOwn(input, 'consent') || !Number.isInteger(input.consent) || input.consent < 0 || input.consent > 5) {
      throw new TypeError('For enforcement D or E, choose a consent qualifier from 0 to 5.');
    }
    result.consent = input.consent;
  } else {
    result.consent = null;
  }
  return result;
}

/** Return force + scale + enforcement, followed by consent only at D/E. */
export function encodeTrimarc(settings) {
  const { force, scale, enforcement, consent } = normaliseTrimarc(settings);
  return `${force}${scale}${enforcement}${consent === null ? '' : consent}`;
}

/**
 * Decode a complete code. Case and surrounding whitespace are forgiving;
 * missing/extra digits and internal whitespace are not.
 */
export function decodeTrimarc(input) {
  if (typeof input !== 'string') throw new TypeError('Enter a TriMarc code, such as DAB or EED5.');
  const code = input.trim().toUpperCase();
  if (!/^[A-E]{2}(?:[A-C]|[DE][0-5])$/.test(code)) {
    throw new TypeError('Use three A–E letters, adding one digit from 0 to 5 only when the third letter is D or E.');
  }
  return normaliseTrimarc({
    force: code[0],
    scale: code[1],
    enforcement: code[2],
    consent: code.length === 4 ? Number(code[3]) : null,
  });
}

/** Plain text, suitable for textContent or correctly escaped HTML. */
export function describeTrimarc(settings) {
  const value = normaliseTrimarc(settings);
  const force = TRIMARC_AXES.force.find((option) => option.value === value.force).label;
  const scale = TRIMARC_AXES.scale.find((option) => option.value === value.scale).description;
  const enforcement = {
    A: 'I would hold this belief privately.',
    B: 'I would advocate for it through persuasion.',
    C: 'I would apply social pressure.',
    D: 'I would seek an institutional mandate.',
    E: 'I would compel compliance by force.',
  }[value.enforcement];
  const consent = value.consent === null ? '' : ` ${CONSENT_OPTIONS[value.consent].description}`;
  return `${force}. ${scale} ${enforcement}${consent}`;
}
