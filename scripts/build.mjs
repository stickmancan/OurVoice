import { access, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const moduleFiles = ['app.js', 'model.js', 'trimarc.js', 'data.js', 'icons.js', 'money.js', 'natural.js', 'trust.js', 'pillars.js', 'sectors.js', 'sector-extra.js', 'visual-language.js', 'systems.js', 'uk-fiscal.js', 'explainers.js'];
const stylesheets = ['styles.css', 'money.css', 'pillars.css', 'sectors.css', 'visual-language.css', 'systems.css', 'uk-fiscal.css', 'explainers.css'];
const requiredFiles = ['index.html', ...stylesheets, ...moduleFiles, 'assets/mark.svg', 'manifest.webmanifest'];
const optionalFiles = ['assets/TriMarc-of-Political-and-Social-Discourse.pdf', 'service-worker.js', 'responsive-preview.html', 'responsive-preview.css'];

const exists = async filename => {
  try { await access(path.join(root, filename)); return true; }
  catch { return false; }
};

for (const filename of requiredFiles) {
  if (!await exists(filename)) throw new Error(`Cannot build OurVoice: ${filename} is missing.`);
}

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
const files = [...requiredFiles];
for (const filename of optionalFiles) if (await exists(filename)) files.push(filename);
for (const filename of files) {
  const destination = path.join(dist, filename);
  await mkdir(path.dirname(destination), { recursive: true });
  await copyFile(path.join(root, filename), destination);
}
// Every deployed HTML revision uses one coherent set of versioned modules.
// This prevents a cached browser from mixing files from different deployments.
const suppliedRevision = process.env.GITHUB_SHA || '';
const assetVersion = /^[a-f0-9]{7,40}$/i.test(suppliedRevision) ? suppliedRevision.slice(0,12) : `local-${Date.now().toString(36)}`;
for (const filename of moduleFiles) {
  let source = await readFile(path.join(dist, filename), 'utf8');
  source = source.replace(/(\bfrom\s*['"])(\.\/[^'"]+\.js)(['"])/g, (match, before, relative, after) => {
    return moduleFiles.includes(relative.slice(2)) ? `${before}${relative}?v=${assetVersion}${after}` : match;
  });
  await writeFile(path.join(dist, filename), source);
}
let deployedHtml = await readFile(path.join(dist, 'index.html'), 'utf8');
for (const filename of ['app.js', ...stylesheets]) deployedHtml = deployedHtml.replaceAll(`./${filename}"`, `./${filename}?v=${assetVersion}"`);
deployedHtml = deployedHtml.replace('</head>', `<meta name="ourvoice-build" content="${assetVersion}">\n</head>`);
await writeFile(path.join(dist, 'index.html'), deployedHtml);
await copyFile(path.join(dist, 'index.html'), path.join(dist, '404.html'));
await writeFile(path.join(dist, '.nojekyll'), '');

// Build a separate self-contained preview. The deployed site keeps its strict
// external-file CSP; only this portable file permits data modules and inline CSS.
const assetData = new Map();
assetData.set('assets/mark.svg', `data:image/svg+xml;base64,${(await readFile(path.join(root, 'assets/mark.svg'))).toString('base64')}`);
const pdf = 'assets/TriMarc-of-Political-and-Social-Discourse.pdf';
if (files.includes(pdf)) assetData.set(pdf, `data:application/pdf;base64,${(await readFile(path.join(root, pdf))).toString('base64')}`);

function embedAssets(source) {
  for (const [filename, data] of assetData) {
    // These are literal URLs in our own, reviewed source files.
    source = source.replaceAll(`./${filename}`, data);
    source = source.replaceAll(`"${filename}"`, `"${data}"`).replaceAll(`'${filename}'`, `'${data}'`);
  }
  return source;
}

const imports = {};
for (const filename of moduleFiles) {
  let source = await readFile(path.join(root, filename), 'utf8');
  source = source.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(['"])(\.[^'"]*)\2/g, (match, prefix, quote, specifier) => {
    const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(filename), specifier));
    if (!moduleFiles.includes(resolved)) throw new Error(`Unbundled module import in ${filename}: ${specifier}`);
    return `${prefix}${quote}ourvoice/${resolved}${quote}`;
  });
  source = embedAssets(source);
  imports[`ourvoice/${filename}`] = `data:text/javascript;base64,${Buffer.from(source).toString('base64')}`;
}

let html = embedAssets(await readFile(path.join(root, 'index.html'), 'utf8'));
html = html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/i,
  `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src data: 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'">`);
html = html.replace(/\s*<link\s+rel="manifest"[^>]*>/i, '');
for (const filename of stylesheets) {
  const css = embedAssets(await readFile(path.join(root, filename), 'utf8'));
  if (/<\/style/i.test(css)) throw new Error(`${filename} contains an unexpected closing style tag.`);
  const escapedName = filename.replaceAll('.', '\\.');
  const link = new RegExp(`<link\\s+rel="stylesheet"\\s+href="\\./${escapedName}"\\s*\\/?\\s*>`, 'i');
  if (!link.test(html)) throw new Error(`Portable preview could not find the ${filename} stylesheet link.`);
  html = html.replace(link, `<style>${css}</style>`);
}
const bootstrap = `
<script type="importmap">${JSON.stringify({ imports }).replaceAll('<', '\\u003c')}</script>
<script type="module">
window.__OURVOICE_STANDALONE__ = true;
document.addEventListener('click', event => {
  const anchor = event.target.closest?.('a[href^="data:application/pdf"]');
  if (anchor) { anchor.download = 'TriMarc-of-Political-and-Social-Discourse.pdf'; anchor.removeAttribute('target'); }
}, true);
import('ourvoice/app.js');
</script>`;
html = html.replace(/<script\s+type="module"\s+src="\.\/app\.js"\s*>\s*<\/script>/i, bootstrap);
if (html.includes('src="./app.js"') || html.includes('href="./styles.css"')) throw new Error('Portable preview could not replace the app entry point.');
await writeFile(path.join(root, 'OurVoice-preview.html'), html);
console.log(`Built ${files.length + 2} web files in dist/.`);
console.log('Created OurVoice-preview.html as a separate portable preview.');

