'use client';

import { Fragment, useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, ArrowUpRight, Copy, Info, RotateCcw } from 'lucide-react';
import { CONSENT_OPTIONS, TRIMARC_AXES, decodeTrimarc, describeTrimarc, type TrimarcAxis, type TrimarcConsent, type TrimarcLetter } from '../lib/trimarc/model.mjs';
import { completeTrimarcCode, emptyTrimarcDraft, updateTrimarcDraft, type TrimarcDraft } from '../lib/trimarc/draft.mjs';

const FRAMEWORK_PDF = 'https://stickmancan.github.io/OurVoice/assets/TriMarc-of-Political-and-Social-Discourse.pdf';
const AXES: { key: TrimarcAxis; number: string; title: string; question: string; help: string }[] = [
  { key: 'force', number: '01', title: 'Force · certainty', question: 'How firmly do you hold it?', help: 'Force means strength of conviction. Physical compulsion belongs to the enforcement axis.' },
  { key: 'scale', number: '02', title: 'Scale · scope', question: 'Who does your claim apply to?', help: 'Choose the unit concerned: from yourself to a whole political community.' },
  { key: 'enforcement', number: '03', title: 'Enforcement · action', question: 'How far would you go for it?', help: 'Choose the action you would support, independently of how certain you feel.' },
];
const EXAMPLES = [
  { code: 'DAB', title: '“I’m vegetarian.”', description: 'Convinced; self; advocate, at most.' },
  { code: 'EEE0', title: '“Meat should be banned.”', description: 'Certain; polity; compel by force; any support at all.' },
  { code: 'EED0', title: 'An institutional mandate', description: 'Certain; polity; mandate; any support at all.' },
  { code: 'EED5', title: 'The same mandate, another condition', description: 'Certain; polity; mandate; more than 95% support.' },
  { code: 'DEB', title: '“Reception is good.”', description: 'Convinced; polity; advocate, at most.' },
];

function TriMarcControls({ draft, change, compact = false, required = false }: { draft: TrimarcDraft; change: (value: TrimarcDraft) => void; compact?: boolean; required?: boolean }) {
  const id = useId();
  const needsConsent = draft.enforcement === 'D' || draft.enforcement === 'E';
  function choose(axis: TrimarcAxis, value: TrimarcLetter | null) { change(updateTrimarcDraft(draft, axis, value)); }
  function chooseConsent(value: TrimarcConsent | null) { change(updateTrimarcDraft(draft, 'consent', value)); }
  return <div className={`tri-controls ${compact ? 'tri-controls-compact' : ''}`}>
    <div className="tri-axis-grid">
      {AXES.map(axis => <fieldset className="tri-axis" key={axis.key}>
        <legend><span className="eyebrow">{axis.number} · {axis.title}</span><span className="tri-axis-question">{axis.question}</span></legend>
        <p className="tri-help" id={`${id}-${axis.key}-help`}>{axis.help}</p>
        {compact ? <>
          <label className="sr-only" htmlFor={`${id}-${axis.key}`}>{axis.title}</label>
          <select id={`${id}-${axis.key}`} value={draft[axis.key] ?? ''} required={required} aria-describedby={`${id}-${axis.key}-help`} onChange={event => choose(axis.key, event.target.value ? event.target.value as TrimarcLetter : null)}>
            <option value="">Choose your setting</option>
            {TRIMARC_AXES[axis.key].map(option => <option value={option.value} key={option.value}>{option.value} · {option.label}</option>)}
          </select>
          {draft[axis.key] && <p className="tri-help tri-chosen-help">{TRIMARC_AXES[axis.key].find(option => option.value === draft[axis.key])?.description}</p>}
        </> : <div className="tri-axis-options">
          {TRIMARC_AXES[axis.key].map(option => <Fragment key={option.value}>
            {axis.key === 'enforcement' && option.value === 'C' && <p className="tri-coercion-line">The framework’s coercion line</p>}
            <label className={`tri-option ${draft[axis.key] === option.value ? 'selected' : ''}`}>
              <input type="radio" name={`${id}-${axis.key}`} value={option.value} required={required} checked={draft[axis.key] === option.value} onChange={() => choose(axis.key, option.value)} aria-describedby={`${id}-${axis.key}-help`} />
              <span className="tri-letter">{option.value}</span><span><strong>{option.label}</strong><small>{option.description}</small></span>
            </label>
          </Fragment>)}
        </div>}
      </fieldset>)}
    </div>
    {compact && <p className="tri-help tri-coercion-note">The framework’s coercion line is between B (advocacy) and C (social pressure). C still uses a three-letter code; only D or E requires a consent digit.</p>}
    {needsConsent && <fieldset className="tri-consent">
      <legend><span className="eyebrow">04 · Your condition for action</span><span className="tri-axis-question">What support would you require?</span></legend>
      <p className="tri-body">At enforcement D or E, explicitly choose the support you believe should be needed before your claim binds people.</p>
      {compact ? <><label className="field-label" htmlFor={`${id}-consent`}>Your consent qualifier</label><select id={`${id}-consent`} value={draft.consent === null ? '' : String(draft.consent)} required={required} onChange={event => chooseConsent(event.target.value === '' ? null : Number(event.target.value) as TrimarcConsent)}><option value="">Choose a digit from 0 to 5</option>{CONSENT_OPTIONS.map(option => <option key={option.value} value={option.value}>{option.value} · {option.label}</option>)}</select></> : <div className="tri-consent-options">{CONSENT_OPTIONS.map(option => <label className={`tri-consent-option ${draft.consent === option.value ? 'selected' : ''}`} key={option.value}><input type="radio" name={`${id}-consent`} value={option.value} required={required} checked={draft.consent === option.value} onChange={() => chooseConsent(option.value)} /><strong>{option.value}</strong><span>{option.label}</span></label>)}</div>}
      <p className="tri-help">This is your preferred condition for action. It is not a measured vote, public consent or legal authorisation. The thresholds say “more than”, not “at least”.</p>
    </fieldset>}
  </div>;
}

function TriMarcResult({ draft, actions = false }: { draft: TrimarcDraft; actions?: boolean }) {
  const code = completeTrimarcCode(draft);
  const [copyStatus, setCopyStatus] = useState('');
  useEffect(() => setCopyStatus(''), [code]);
  const placeholder = `${draft.force ?? '·'}${draft.scale ?? '·'}${draft.enforcement ?? '·'}${['D', 'E'].includes(draft.enforcement ?? '') ? draft.consent ?? '?' : ''}`;
  async function copy() {
    if (!code) return;
    try { await navigator.clipboard.writeText(`${code} — ${describeTrimarc(draft)}`); setCopyStatus('Code and meaning copied.'); }
    catch { setCopyStatus('Automatic copying is unavailable. You can select and copy the code and meaning below.'); }
  }
  return <div className="tri-result">
    <div className="tri-result-code"><p className="eyebrow">Your TriMarc</p><output className="tri-code" aria-label={code ? `Your code is ${code}` : 'Your code is not complete'}>{code ?? placeholder}</output><p className="tri-help">Force · scale · enforcement{draft.enforcement === 'D' || draft.enforcement === 'E' ? ' · consent' : ''}</p></div>
    <div className="tri-result-reading"><p className="tri-body" aria-live="polite">{code ? describeTrimarc(draft) : 'Choose each of the three settings to see your code and its meaning. No position has been selected for you.'}</p>{!code && (draft.enforcement === 'D' || draft.enforcement === 'E') && <p className="tri-help">Enforcement {draft.enforcement} also needs a consent digit. Zero is a valid choice; leaving it blank is not a choice.</p>}{code && draft.enforcement === 'C' && <p className="tri-help">C crosses the framework’s coercion line and keeps a three-letter code.</p>}{actions && <div className="form-actions"><button className="btn btn-secondary" type="button" disabled={!code} onClick={copy}><Copy aria-hidden="true" />Copy code & meaning</button></div>}{copyStatus && <p className="tri-help" role="status">{copyStatus}</p>}</div>
  </div>;
}

export function TriMarcHomeIntro() {
  return <section className="tri-home" aria-labelledby="trimarc-home-heading">
    <div className="tri-home-copy"><p className="eyebrow">At the heart of OurVoice</p><h2 id="trimarc-home-heading">TriMarc. Say what you mean.</h2><p>Give your position three clear markers: how certain you are, who your claim applies to and how far you would go to support it.</p><a className="btn" href="#/trimarc">Explore TriMarc <ArrowRight aria-hidden="true" /></a></div>
    <div className="tri-home-markers" aria-label="The three independent TriMarc markers"><div><span>01</span><strong>Force</strong><p>Your certainty</p></div><div><span>02</span><strong>Scale</strong><p>Your claim’s scope</p></div><div><span>03</span><strong>Enforcement</strong><p>Your proposed action</p></div><p className="tri-home-caption">Choose your own markers. Your reception of someone else’s idea stays separate.</p></div>
  </section>;
}

export function TriMarcComposer({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const [enabled, setEnabled] = useState(Boolean(value));
  const [draft, setDraft] = useState<TrimarcDraft>(() => { try { return value ? decodeTrimarc(value) : emptyTrimarcDraft(); } catch { return emptyTrimarcDraft(); } });
  function change(next: TrimarcDraft) { setDraft(next); onChange(completeTrimarcCode(next) ?? ''); }
  return <section className="tri-composer" aria-label="Optional TriMarc for this statement"><p className="eyebrow">Make your position clear</p><h3>Add your TriMarc <span className="text-muted">(optional)</span></h3><p className="tri-body">Choose your certainty, the scope of your claim and the action you would support. Each setting is yours to choose.</p><label className="check-row tri-enable"><input type="checkbox" checked={enabled} onChange={event => { setEnabled(event.target.checked); if (!event.target.checked) { setDraft(emptyTrimarcDraft()); onChange(''); } }} /><span>Include a TriMarc with this statement.</span></label>{enabled && <><TriMarcControls draft={draft} change={change} compact required /><TriMarcResult draft={draft} /><p className="tri-help">This code will accompany the statement only when you submit the form for review and the statement is approved. Changing these settings does not change your reception choices.</p></>}<a className="text-link tri-guide-link" href="#/trimarc" target="_blank" rel="noopener noreferrer">Open the full TriMarc guide <ArrowUpRight aria-hidden="true" /><span className="sr-only">in a new tab</span></a></section>;
}

export function TriMarcMeaning({ code, authorName }: { code: string; authorName?: string }) {
  let settings;
  try { settings = decodeTrimarc(code); }
  catch { return <section className="tri-meaning"><p className="eyebrow">TriMarc</p><p className="tri-body">This code could not be read. <a href="#/trimarc">Open the TriMarc guide</a>.</p></section>; }
  const consent = settings.consent === null ? null : CONSENT_OPTIONS.find(option => option.value === settings.consent);
  return <section className="tri-meaning" aria-label="The author’s TriMarc explained"><div className="tri-meaning-header"><div><p className="eyebrow">The author’s chosen markers</p><h2>{authorName ? `${authorName}’s TriMarc` : 'This statement’s TriMarc'}</h2></div><span className="tri-meaning-code">{code.trim().toUpperCase()}</span></div><p className="tri-body">{describeTrimarc(settings)}</p><dl className="tri-meaning-parts">{AXES.map(axis => <div key={axis.key}><dt>{axis.title}</dt><dd><span>{settings[axis.key]}</span>{TRIMARC_AXES[axis.key].find(option => option.value === settings[axis.key])?.label}</dd></div>)}{consent && <div><dt>Consent · preferred support</dt><dd><span>{consent.value}</span>{consent.label}</dd></div>}</dl>{consent && <p className="tri-help">The consent digit states the author’s preferred support condition, not a measured vote or legal permission.</p>}<a className="text-link tri-guide-link" href="#/trimarc">Understand TriMarc <ArrowRight aria-hidden="true" /></a></section>;
}

export function TriMarcGuide() {
  const [draft, setDraft] = useState<TrimarcDraft>(emptyTrimarcDraft);
  const [decodeInput, setDecodeInput] = useState('');
  const [decoded, setDecoded] = useState<string | null>(null);
  const [decodeError, setDecodeError] = useState<string | null>(null);
  const decoderRef = useRef<HTMLInputElement>(null);
  function decode(event: FormEvent) {
    event.preventDefault();
    try { decodeTrimarc(decodeInput); setDecoded(decodeInput.trim().toUpperCase()); setDecodeError(null); }
    catch (error) { setDecoded(null); setDecodeError(error instanceof Error ? error.message : 'Please enter a complete TriMarc code.'); }
  }
  function showExample(code: string) { setDecodeInput(code); setDecoded(code); setDecodeError(null); decoderRef.current?.focus(); }
  return <div className="tri-guide">
    <div className="page-heading"><div><p className="eyebrow">The TriMarc of political and social discourse</p><h1>Say what you mean.<br />Show how far you’d go.</h1><p className="page-intro">TriMarc gives your own position three independent markers: certainty, scope and enforcement. A compact code makes those choices easier for someone else to understand.</p></div><a className="btn btn-secondary" href={FRAMEWORK_PDF} target="_blank" rel="noopener noreferrer">Read the original TriMarc PDF <ArrowUpRight aria-hidden="true" /></a></div>
    <div className="tri-orientation"><article><span>01 · Force</span><h2>How firmly?</h2><p>From entertaining a possibility to feeling certain. This marker describes conviction.</p></article><article><span>02 · Scale</span><h2>Who for?</h2><p>From yourself to a whole polity. This marker describes the unit your claim applies to.</p></article><article><span>03 · Enforcement</span><h2>What action?</h2><p>From holding a view privately to compelling compliance. This choice is independent of certainty.</p></article></div>
    <section className="tri-builder-section" aria-labelledby="trimarc-builder-heading"><div className="section-head"><div><p className="eyebrow">Choose your own markers</p><h2 id="trimarc-builder-heading">Build your TriMarc</h2><p>Think of one belief you hold, then choose each setting. The app does not infer a position from your words.</p></div><button className="btn btn-secondary" type="button" onClick={() => setDraft(emptyTrimarcDraft())}><RotateCcw aria-hidden="true" />Start again</button></div><TriMarcControls draft={draft} change={setDraft} /><TriMarcResult draft={draft} actions /><p className="tri-help tri-working-note">This working space does not save or submit anything to your account. You can add a TriMarc when writing a statement and choose whether to submit that statement for review.</p></section>
    <section className="tri-separation"><div><p className="eyebrow">Two different questions</p><h2>Your position. Your reception.</h2><p><strong>TriMarc</strong> marks a belief you hold: certainty, scale and enforcement.</p><p><strong>Reception</strong> describes how you respond to another person’s statement. It never supplies a letter or digit in your TriMarc.</p></div><div className="tri-reception-list" aria-label="The separate reception ladder">{[{value:'−1',label:'Object'},{value:'0',label:'Tolerate'},{value:'1',label:'Accept'},{value:'2',label:'Endorse'},{value:'3',label:'Celebrate'}].map(item => <div key={item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div></section>
    <section className="tri-decoder panel" aria-labelledby="trimarc-decoder-heading"><p className="eyebrow">Read someone’s markers</p><h2 id="trimarc-decoder-heading">What does a code mean?</h2><p className="tri-body">Enter three letters. When the third is D or E, also include one consent digit from 0 to 5.</p><form className="tri-decoder-form" onSubmit={decode}><div className="field"><label className="field-label" htmlFor="trimarc-decode">TriMarc code</label><input ref={decoderRef} id="trimarc-decode" required maxLength={12} value={decodeInput} onChange={event => { setDecodeInput(event.target.value.toUpperCase()); setDecoded(null); setDecodeError(null); }} placeholder="For example, DAB or EED0" autoComplete="off" autoCapitalize="characters" spellCheck={false} aria-describedby="trimarc-decode-help" /><span className="tri-help" id="trimarc-decode-help">Letter order: force · scale · enforcement.</span></div><button type="submit" className="btn">Read the code <ArrowRight aria-hidden="true" /></button></form>{decodeError && <p className="error-box" role="alert">{decodeError}</p>}{decoded && <TriMarcMeaning code={decoded} />}</section>
    <section aria-labelledby="trimarc-examples-heading"><div className="section-head"><div><p className="eyebrow">Worked examples from the framework</p><h2 id="trimarc-examples-heading">The same words can hide different choices.</h2><p>These are the framework author’s illustrations. A sentence alone does not uniquely determine its markers.</p></div></div><div className="tri-examples">{EXAMPLES.map(example => <article key={example.code}><span className="tri-example-code">{example.code}</span><h3>{example.title}</h3><p>{example.description}</p><button className="text-link" type="button" onClick={() => showExample(example.code)}>Decode this example <ArrowRight aria-hidden="true" /></button></article>)}</div></section>
    <section className="tri-footnotes"><div><p className="eyebrow">A condition, not a count</p><h2>Keep consent explicit.</h2><p>The extra digit records the support the speaker would require. It does not establish that a vote happened or that an action is lawful. The framework does not define the electorate, turnout or decision procedure.</p><p>Its coercion line is between B and C. Its explicit notation rule adds a consent digit only at D or E, so C remains a three-letter code.</p></div><div><p className="eyebrow">A framework you can consider</p><h2>Using TriMarc is optional.</h2><p>The supplied framework allows people to advocate for TriMarc while declining to enforce it, and to reject the framework itself. OurVoice asks you to choose your own settings; it does not assign a political identity.</p><a className="text-link" href={FRAMEWORK_PDF} target="_blank" rel="noopener noreferrer">Read the founder’s two-page TriMarc framework <ArrowUpRight aria-hidden="true" /></a></div></section>
  </div>;
}
