import { POSITIONS } from './model.js';
import { TRIMARC_AXES, CONSENT_OPTIONS } from './trimarc.js';

// One source for site-wide short definitions, the full guides and downloadable PDFs.
// Reception deliberately precedes TriMarc: receiving an idea is not encoding a belief.
export const GUIDES = {
  reception: {
    name: 'Reception',
    order: 1,
    title: 'Reception: how you receive an idea',
    strap: 'Respond to somebody else’s proposition without confusing your response with your own belief.',
    short: 'Reception records your response to another person’s idea, from Object (-1) to Celebrate (+3). A deliberate Tolerate (0) is different from leaving a question unanswered.',
    sections: [
      { heading: '1. What Reception means', text: [
        'Reception is a five-position response to a specific statement. It records how you receive the idea as presented. It does not, by itself, say how firmly you hold any belief or how far you would go to enforce it.',
        'You may agree with an idea in one respect and question its evidence or consequences in another. Reception is a starting point for reasoned conversation, not a claim that all disagreements can be reduced to a number.'
      ]},
      { heading: '2. The five responses', text: [
        '-1 Object: I disagree with this idea and would challenge it.',
        '0 Tolerate: I can live alongside this idea without supporting it.',
        '1 Accept: I recognise this as a reasonable position.',
        '2 Endorse: I support this idea and its direction.',
        '3 Celebrate: I strongly support this idea and want to see it flourish.'
      ]},
      { heading: '3. Zero is not silence', text: [
        'Tolerate (0) is a meaningful response. If you have not answered, your reception is unset: the platform must never quietly count an unanswered question as zero.',
        'You may add reasons, revisit the evidence and change your reception. A considered disagreement is valuable even where the number does not change.'
      ]},
      { heading: '4. Privacy and participation', text: [
        'Reception in the personal notebook is stored on the device where you made the entry. It is not posted to the community, uploaded or synchronised merely because you recorded it.',
        'The separate community pilot can report aggregate Reception only when a member explicitly opts in to sharing their response. The community pilot remains restricted; the public guide is not proof of an approved account or a public vote.'
      ]},
      { heading: '5. How Reception differs from TriMarc', text: [
        'Reception answers: how do I respond to this particular proposition?',
        'TriMarc answers: what do I believe, how widely do I think the claim applies, and how far would I go in its service? They are separate records and neither implies the other.',
        'The recommended learning sequence is Reception first, then TriMarc. You may hold a belief without recording a Reception, or record a Reception without describing your own belief.'
      ]}
    ]
  },
  trimarc: {
    name: 'TriMarc',
    order: 2,
    title: 'TriMarc: describe your own belief',
    strap: 'A structured language for certainty, scope and the action you would take.',
    short: 'TriMarc describes your own belief across three axes: how firmly you hold it (Force), who it applies to (Scale), and how you would act on it (Enforcement). Stronger enforcement may require a consent digit.',
    sections: [
      { heading: '1. What TriMarc means', text: [
        'TriMarc is a framework for describing your own political or social belief. It is not a rating of another person’s statement and is not the same thing as Reception.',
        'Three letters encode Force, Scale and Enforcement. Force refers to strength of conviction, not physical force. The code says what the speaker means, not whether the claim is true, popular, lawful or good.'
      ]},
      { heading: '2. Force: how firmly do you hold it?', text: [
        'A - I entertain it: a possibility I am willing to consider.',
        'B - I think it: my present view, held tentatively.',
        'C - I believe it: a belief I hold.',
        'D - I am convinced: a belief I hold with strong confidence.',
        'E - I am certain: a belief I hold with certainty.'
      ]},
      { heading: '3. Scale: who does the claim apply to?', text: [
        'A - Self: the claim applies to me.',
        'B - Family: the claim applies to my family.',
        'C - Community: the claim applies to a community.',
        'D - Institution: the claim applies to an institution.',
        'E - Polity: the claim applies to a political community, such as a country.'
      ]},
      { heading: '4. Enforcement: how far would you go?', text: [
        'A - Hold privately: I would hold this belief privately.',
        'B - Advocate: I would make the case through persuasion.',
        'C - Pressure socially: I would apply social pressure. In this framework, this crosses the coercion line.',
        'D - Mandate institutionally: I would seek an institutional requirement.',
        'E - Compel by force: I would compel compliance by force.',
        'D and E require an explicit consent qualifier. Describing a willingness to compel is not an endorsement of coercion.'
      ]},
      { heading: '5. Consent qualifier for D or E', text: [
        '0 Any support at all; 1 Largest single block; 2 More than 50%; 3 More than 66%; 4 More than 75%; 5 More than 95%.',
        'This digit states the threshold the speaker would require, not a measured vote, a legal authority or actual public consent.',
        'For enforcement A, B or C, the code has exactly three letters. For D or E, it has three letters followed by a digit from 0 to 5.'
      ]},
      { heading: '6. Examples and interpretation', text: [
        'DAB = convinced (D), applies to self (A), would advocate through persuasion (B).',
        'EED5 = certain (E), applies to a polity (E), would seek an institutional mandate (D), with more than 95% support required (5).',
        'A code can be decoded and discussed, but it does not automatically confer legitimacy, agreement, evidence or moral authority.'
      ]},
      { heading: '7. Reception comes first', text: [
        'Begin by reading a statement and considering its Reception. If it expresses a belief you personally hold, TriMarc can then make your own position clearer.',
        'The two systems are deliberately independent. You may Object to one person’s formulation while holding a related belief with a different scope or enforcement preference.',
        'The original founder-supplied two-page TriMarc framework is also available separately in OurVoice.'
      ]}
    ]
  }
};
const e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const route=id=>'#/explain/'+id;
export function guideMeta(id){return GUIDES[id]||null;}
const safePdfText=text=>String(text).replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...').replace(/[−]/g,'-').replace(/[^ -~]/g,'');
export function renderGuidePage(id='reception'){
 const key=id==='trimarc'?'trimarc':'reception',guide=GUIDES[key],other=key==='reception'?'trimarc':'reception';
 const steps='<nav class="ov-guide-sequence" aria-label="Learning sequence">'
   +['reception','trimarc'].map((k,i)=>'<a class="'+(k===key?'active':'')+'" href="'+route(k)+'" '+(k===key?'aria-current="page"':'')+'><span>STEP '+(i+1)+'</span><strong>'+e(GUIDES[k].name)+'</strong></a>').join('<span class="ov-guide-arrow" aria-hidden="true">→</span>')+'</nav>';
 const entries=guide.sections.map(section=>'<section class="ov-guide-section"><h2>'+e(section.heading)+'</h2>'+section.text.map(p=>'<p>'+e(p)+'</p>').join('')+'</section>').join('');
 const base='<div class="ov-guide-actions"><button class="btn btn-secondary" type="button" data-action="guide-pdf" data-id="'+key+'">↓ Download full '+e(guide.name)+' explanation (PDF)</button>';
 const next='<a class="btn btn-quiet" href="'+route(other)+'">'+(key==='reception'?'Continue to TriMarc':'Return to Reception')+' →</a></div>';
 return '<div class="ov-guide-page" data-no-glossary><nav class="ov-breadcrumb" aria-label="Breadcrumb"><a href="#/pillars">OurVoice</a><span>›</span><a href="#/real">Keeping it real</a><span>›</span><span aria-current="page">'+e(guide.name)+'</span></nav>'
 +'<header class="ov-guide-header"><p class="eyebrow">OURVOICE · READ THE FRAMEWORK</p><h1>'+e(guide.title)+'</h1><p class="page-intro">'+e(guide.strap)+'</p></header>'
 +steps+base+next
 +'<div class="ov-guide-content">'+entries+'</div>'
 +'<section class="ov-guide-connection"><p class="eyebrow">THE TWO TOOLS, USED TOGETHER</p><h2>First Reception. Then TriMarc.</h2><p>Reception tells us how an idea lands with you. TriMarc describes your own belief. Neither should be inferred from the other.</p><div><a href="'+route('reception')+'">Step 1: Understanding Reception →</a><a href="'+route('trimarc')+'">Step 2: Understanding TriMarc →</a></div></section>'
 +(key==='trimarc'?'<p class="ov-guide-original"><a href="./assets/TriMarc-of-Political-and-Social-Discourse.pdf" target="_blank" rel="noopener">View the original founder-supplied TriMarc framework (PDF) ↗</a></p>':'')
 +'<div class="ov-guide-actions"><button class="btn btn-primary" type="button" data-action="guide-pdf" data-id="'+key+'">↓ Download '+e(guide.name)+' guide as PDF</button><a class="btn btn-quiet" href="'+route(other)+'">Read '+e(GUIDES[other].name)+' →</a></div>'
 +'</div>';
}
export function glossarize(root){
 if(!root || typeof document==='undefined' || typeof NodeFilter==='undefined')return;
 const expr=/\b(Reception|TriMarc)\b/gi;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
  acceptNode(node){
   if(!node.nodeValue || !/\b(?:Reception|TriMarc)\b/i.test(node.nodeValue))return NodeFilter.FILTER_REJECT;
   const parent=node.parentElement;
   if(!parent || parent.closest('a,button,summary,label,option,textarea,select,script,style,code,pre,svg,dialog,[contenteditable], [data-no-glossary],.ov-term-inline'))return NodeFilter.FILTER_REJECT;
   return NodeFilter.FILTER_ACCEPT;
  }
 });
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const node of nodes){
  const content=node.nodeValue,parts=document.createDocumentFragment();
  let cursor=0;expr.lastIndex=0;let match;
  while((match=expr.exec(content))){
   if(match.index>cursor)parts.appendChild(document.createTextNode(content.slice(cursor,match.index)));
   const key=match[0].toLowerCase()==='trimarc'?'trimarc':'reception';
   const wrap=document.createElement('span');wrap.className='ov-term-inline';
   const btn=document.createElement('button');btn.type='button';btn.className='ov-term-trigger';btn.dataset.action='glossary';btn.dataset.id=key;
   btn.title='Click for a quick explanation of '+GUIDES[key].name;btn.setAttribute('aria-label','Explain '+GUIDES[key].name+' in a popup');
   const word=document.createElement('span');word.textContent=match[0];
   const info=document.createElement('span');info.className='ov-term-question';info.textContent='?';info.setAttribute('aria-hidden','true');
   btn.append(word,info);wrap.append(btn);parts.append(wrap);
   cursor=expr.lastIndex;
  }
  if(cursor<content.length)parts.appendChild(document.createTextNode(content.slice(cursor)));
  node.replaceWith(parts);
 }
}
let modal=null;
export function openGlossary(id,origin=null){
 const key=id==='trimarc'?'trimarc':'reception',guide=GUIDES[key],other=key==='reception'?'trimarc':'reception';
 if(!modal){
  modal=document.createElement('dialog');modal.id='ov-global-glossary';modal.className='ov-glossary-dialog';
  document.body.appendChild(modal);
  modal.addEventListener('click',event=>{
   if(event.target===modal){modal.close();return;}
   const btn=event.target.closest('button[data-guide]');
   if(btn)downloadGuidePDF(btn.dataset.guide);
   if(event.target.closest('[data-close-glossary]'))modal.close();
   if(event.target.closest('a[href^="#/explain/"]'))modal.close();
  });
 }
 modal.innerHTML='<div class="ov-glossary-card"><div class="ov-glossary-top"><span class="eyebrow">OURVOICE · QUICK EXPLANATION</span><button type="button" class="ov-glossary-close" data-close-glossary aria-label="Close explanation">×</button></div><h2>'+e(guide.name)+'</h2><p>'+e(guide.short)+'</p>'
 +(key==='reception'?'<div class="ov-quick-scale" aria-label="Five Reception positions">'+POSITIONS.map(p=>'<span><b>'+p.value+'</b>'+e(p.label)+'</span>').join('')+'</div>':
   '<div class="ov-quick-axes">'+[['Force','How firmly?'],['Scale','Who applies?'],['Enforcement','How far?']].map(a=>'<span><strong>'+a[0]+'</strong><small>'+a[1]+'</small></span>').join('')+'</div>')
 +'<p class="ov-glossary-difference"><strong>Learning order:</strong> Reception comes first; TriMarc describes your own belief afterwards. They are separate choices.</p>'
 +'<div class="ov-glossary-actions"><a href="'+route(key)+'" class="btn btn-primary">Full '+e(guide.name)+' explanation →</a><button class="btn btn-secondary" type="button" data-guide="'+key+'">↓ Download PDF</button></div>'
 +'<a class="ov-glossary-crosslink" href="'+route(other)+'">Also understand '+e(GUIDES[other].name)+' →</a></div>';
 if(!modal.open)modal.showModal();
}
const wrapWords=(s,width=89)=>{
 const out=[];let line='';
 for(const word of safePdfText(s).split(/\s+/)){
  if(!word)continue;
  if(line && (line+' '+word).length>width){out.push(line);line=word;}else line+=(line?' ':'')+word;
 }
 if(line)out.push(line);return out;
};
const pdfEscape=x=>safePdfText(x).replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
export function buildGuidePDF(key){
 const guide=GUIDES[key];if(!guide)throw new Error('Unknown guide');
 const items=[{kind:'title',text:'OurVoice | '+guide.name+' explained'},{kind:'subtitle',text:'Step '+guide.order+' of 2 | Reception then TriMarc'},{kind:'body',text:guide.strap}];
 for(const section of guide.sections){
  items.push({kind:'heading',text:section.heading});
  for(const p of section.text)items.push({kind:'body',text:p});
 }
 items.push({kind:'heading',text:'Read both guides'});
 items.push({kind:'body',text:'Reception is the response to another person\\'s proposal. TriMarc describes the beliefs you hold yourself. Each has a separate explainer in OurVoice.'});
 items.push({kind:'body',text:'OurVoice - https://stickmancan.github.io/OurVoice/#/explain/'+key});
 let pages=[[]],y=772;
 const nextPage=()=>{pages.push([]);y=772;};
 for(const item of items){
  const size=item.kind==='title'?17:item.kind==='heading'?12:item.kind==='subtitle'?9:10;
  const leading=item.kind==='title'?23:item.kind==='heading'?18:15;
  const spacing=item.kind==='heading'?12:item.kind==='title'?6:item.kind==='body'?7:5;
  const width=item.kind==='title'?46:item.kind==='heading'?70:92;
  if(y-spacing<62)nextPage();y-=spacing;
  for(const line of wrapWords(item.text,width)){
   if(y-leading<62)nextPage();
   pages[pages.length-1].push({kind:item.kind,text:line,y,size});
   y-=leading;
  }
 }
 const objects={};
 const firstPageObj=5;
 objects[1]='<< /Type /Catalog /Pages 2 0 R >>';
 objects[2]='<< /Type /Pages /Kids ['+pages.map((_,i)=>(firstPageObj+i*2)+' 0 R').join(' ')+'] /Count '+pages.length+' >>';
 objects[3]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
 objects[4]='<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';
 for(let i=0;i<pages.length;i++){
  const pageObj=firstPageObj+i*2,contentObj=pageObj+1;
  const lines=pages[i].map(row=>'BT /'+(row.kind==='title'||row.kind==='heading'?'F2':'F1')+' '+row.size+' Tf 1 0 0 1 55 '+row.y+' Tm ('+pdfEscape(row.text)+') Tj ET');
  lines.push('BT /F1 8 Tf 1 0 0 1 55 36 Tm (OurVoice | '+pdfEscape(guide.name)+' | page '+(i+1)+' of '+pages.length+') Tj ET');
  const stream=lines.join('\n')+'\n';
  objects[pageObj]='<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+contentObj+' 0 R >>';
  objects[contentObj]='<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream';
 }
 const count=firstPageObj+pages.length*2-1;
 let pdf='%PDF-1.4\n% OurVoice\n';const offsets=[0];
 for(let i=1;i<=count;i++){offsets[i]=pdf.length;pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n';}
 const xrefOffset=pdf.length;
 pdf+='xref\n0 '+(count+1)+'\n0000000000 65535 f \n';
 for(let i=1;i<=count;i++)pdf+=String(offsets[i]).padStart(10,'0')+' 00000 n \n';
 pdf+='trailer\n<< /Size '+(count+1)+' /Root 1 0 R >>\nstartxref\n'+xrefOffset+'\n%%EOF\n';
 return pdf;
}
export function downloadGuidePDF(id){
 const key=id==='trimarc'?'trimarc':'reception';
 const pdf=buildGuidePDF(key);
 const blob=new Blob([pdf],{type:'application/pdf'});
 const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download='OurVoice-'+(key==='trimarc'?'TriMarc':'Reception')+'-Explanation.pdf';
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),15000);
}
