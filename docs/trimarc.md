# TriMarc in OurVoice

This implementation follows the two-page **TriMarc of Political and Social Discourse** PDF supplied by the founder, dated August 2026. The PDF is the source of the framework; it is not presented as an established measurement of political identity or a legal test.

## Two different questions

**TriMarc marks your own claim.** It records your certainty, the unit your claim applies to, and how far you would go in its service. The letters always appear in this order: **force · scale · enforcement**.

**Reception marks your response to another person's differing belief.** Its separate ladder is Object → Tolerate → Accept → Endorse → Celebrate. The handwritten OurVoice outline assigns these positions the values −1, 0, 1, 2 and 3. Reception never becomes a letter or digit in a TriMarc code. Selecting a Reception position does not establish the user's own TriMarc settings, and choosing TriMarc settings does not infer a Reception position.

## The three axes

| Letter | Force: certainty | Scale: unit | Enforcement: action |
| --- | --- | --- | --- |
| A | I entertain it | Self | Hold privately |
| B | I think it | Family | Advocate |
| C | I believe it | Community | Pressure socially |
| D | I'm convinced | Institution | Mandate institutionally |
| E | I'm certain | Polity | Compel by force |

The first axis's name, **force**, means strength of conviction. Physical compulsion belongs to the third axis, enforcement E. A person may hold a belief with certainty and choose only to advocate for it; the settings are independent.

The scale is the unit to which the claim applies. The PDF connects this with subsidiarity: handle matters at the lowest competent level. It also asks readers to consider whether people can leave the group concerned. A scale setting does not itself identify the institution that legally has power to act.

## Coercion line and consent digit

The PDF places its dashed coercion line **between enforcement B and C**. In its terms, social pressure at C has crossed that line. The extra consent character is required **only at D or E**.

| Digit | The support the speaker believes should be required |
| --- | --- |
| 0 | Any support at all |
| 1 | Largest single block |
| 2 | More than 50% |
| 3 | More than 66% |
| 4 | More than 75% |
| 5 | More than 95% |

These are the speaker's preferred conditions for action. They are not measured vote counts, a claim of public consent, a legal authorisation, or a statement that any threshold makes a proposal lawful. The percentages are strictly **more than**, not “at least”. The PDF does not define the electorate, denominator, turnout rule or decision procedure. OurVoice does not invent these missing definitions.

A code therefore has three letters for enforcement A, B or C and four characters for enforcement D or E. When the user moves from D/E to A/B/C, the digit is cleared. Moving to D/E requires an explicit choice, including an explicit choice of zero; zero must never be mistaken for a missing choice.

### A small wording ambiguity in the source

The consent paragraph says that below the coercion line codes stay at three characters and also says that notation lengthens when a claim starts asking to bind people. Read alone, the latter phrase might suggest C. Both the enforcement panel and the consent paragraph explicitly specify **D or E**, while the diagram clearly puts C above the line. The app follows the explicit D/E rule and keeps the visual coercion distinction separate: **C is above the line and still has a three-letter code**.

## Examples from the PDF

| Example | Code | Reading |
| --- | --- | --- |
| “I'm vegetarian.” | DAB | Convinced; self; advocate, at most |
| “Meat should be banned.” | EEE0 | Certain; polity; compel by force; any support at all |
| An institutional mandate with any support | EED0 | Certain; polity; mandate institutionally; any support at all |
| An institutional mandate requiring near-consensus | EED5 | Certain; polity; mandate institutionally; more than 95% |
| “Reception is good.” | DEB | Convinced; polity; advocate, at most |

These are illustrations assigned by the framework's author. An unmarked sentence does not uniquely determine a code. The app must ask users to choose their settings and must not automatically classify their beliefs from a sentence or assign moral or political identities to them.

## Applied to itself

The second page applies the framework to belief in the framework. It argues that people may advocate for Reception or TriMarc while declining to enforce it. It explicitly allows rejection of the framework. OurVoice should support exploring or declining TriMarc without requiring agreement with its claims. Rules about participation and the form of contributions should be explained as procedural rules, separate from a demand to hold a particular belief.

## JavaScript API

`trimarc.js` is a dependency-free ES module. It exports:

- `TRIMARC_AXES`: frozen `force`, `scale`, and `enforcement` arrays. Every option has `value`, `label` and `description`.
- `CONSENT_OPTIONS`: frozen options with integer `value` from 0 to 5, `label` and `description`.
- `normaliseTrimarc(settings)`: validates uppercase A–E settings, strips unrelated fields and returns `{ force, scale, enforcement, consent }`. Consent is `null` for A/B/C. D/E requires an explicit integer 0–5.
- `encodeTrimarc(settings)`: validates and returns the three- or four-character code.
- `decodeTrimarc(code)`: accepts upper/lowercase and outer whitespace, rejects incomplete or extraneous notation and returns canonical settings.
- `describeTrimarc(settings)`: returns a plain-language reading as text, with the support preference when relevant.

Callers must render descriptions as text or escape them if placing them in HTML. Stored user claims remain user text; the module never generates executable HTML. None of the functions infers a user's settings, changes their Reception position or sends data to a server.
