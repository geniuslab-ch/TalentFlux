// CV au format TalentFlux (anonymisé), d'après les modèles Candidat A / Candidat B.
// tfcvHtml(cv, { letter, accent }) renvoie une page HTML complète, prête à imprimer en PDF (A4).

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const list = (a) => (Array.isArray(a) ? a.filter(Boolean) : []);

export const ACCENTS = {
  bleu: { main: '#4f5bd5', soft: '#eef0fd', line: '#c9cdf6' },
  orange: { main: '#f2742b', soft: '#fff3ea', line: '#fbd3b8' },
  vert: { main: '#1f9d6b', soft: '#e9f7f1', line: '#bfe6d5' },
  violet: { main: '#8a4fd3', soft: '#f4edfc', line: '#dccaf4' },
};

// Libellés fixes du modèle, par langue.
export const LABELS = {
  fr: { region: 'Suisse romande', conf: 'DOCUMENT CONFIDENTIEL — USAGE INTERNE', cand: 'CANDIDAT', expertise: "Domaines d'expertise", exp: 'Expérience professionnelle', edu: 'Formation', eduCert: 'Formation & certifications', skills: 'Langues & systèmes', foot: 'Document produit par TalentFlux — confidentiel, usage interne uniquement. Ne pas diffuser sans accord préalable.', footR: 'TalentFlux · Cabinet de recrutement · Suisse romande', bar: 'Retouchez le texte directement sur la page, puis', pdf: 'Enregistrer en PDF', hint: '(dans la fenêtre d\'impression, choisissez « Enregistrer au format PDF »)' },
  en: { region: 'French-speaking Switzerland', conf: 'CONFIDENTIAL DOCUMENT — INTERNAL USE', cand: 'CANDIDATE', expertise: 'Areas of expertise', exp: 'Professional experience', edu: 'Education', eduCert: 'Education & certifications', skills: 'Languages & systems', foot: 'Document produced by TalentFlux — confidential, internal use only. Do not distribute without prior consent.', footR: 'TalentFlux · Recruitment firm · French-speaking Switzerland', bar: 'Edit the text directly on the page, then', pdf: 'Save as PDF', hint: '(in the print dialog, choose "Save as PDF")' },
  de: { region: 'Westschweiz', conf: 'VERTRAULICHES DOKUMENT — NUR FÜR INTERNEN GEBRAUCH', cand: 'KANDIDAT·IN', expertise: 'Fachgebiete', exp: 'Berufserfahrung', edu: 'Ausbildung', eduCert: 'Ausbildung & Zertifizierungen', skills: 'Sprachen & Systeme', foot: 'Von TalentFlux erstelltes Dokument — vertraulich, nur für den internen Gebrauch. Weitergabe nur mit vorheriger Zustimmung.', footR: 'TalentFlux · Personalberatung · Westschweiz', bar: 'Text direkt auf der Seite bearbeiten, dann', pdf: 'Als PDF speichern', hint: '(im Druckdialog « Als PDF speichern » wählen)' },
  it: { region: 'Svizzera romanda', conf: 'DOCUMENTO CONFIDENZIALE — USO INTERNO', cand: 'CANDIDATO/A', expertise: 'Ambiti di competenza', exp: 'Esperienza professionale', edu: 'Formazione', eduCert: 'Formazione & certificazioni', skills: 'Lingue & sistemi', foot: 'Documento prodotto da TalentFlux — riservato, solo per uso interno. Non diffondere senza previo consenso.', footR: 'TalentFlux · Società di reclutamento · Svizzera romanda', bar: 'Modificate il testo direttamente sulla pagina, poi', pdf: 'Salva in PDF', hint: '(nella finestra di stampa, scegliete « Salva come PDF »)' },
};

const job = (j) => `<div class="job">
  <div class="jh"><b>${esc(j.role)}</b><span>${esc(j.dates)}</span></div>
  <div class="org">${esc(j.org)}${j.place ? ` — ${esc(j.place)}` : ''}</div>
  ${list(j.bullets).length ? `<ul>${list(j.bullets).map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
</div>`;

export function tfcvHtml(cv, { letter = 'A', accent = 'bleu', editable = true, lang = 'fr' } = {}) {
  const a = ACCENTS[accent] || ACCENTS.bleu;
  const L = LABELS[lang] || LABELS.fr;
  const d = cv || {};
  const sec = (t, body) => (body ? `<section><h2>${esc(t)}</h2>${body}</section>` : '');
  const exp = list(d.experience).map(job).join('');
  const hi = list(d.highlights).map((h) => `<div class="hi"><b>${esc(h.title)}</b><p>${esc(h.text)}</p></div>`).join('');
  const extra = list(d.extra).map(job).join('');
  const edu = list(d.education).map((e) => `<div class="ed"><b>${esc(e.degree)}</b><div>${esc(e.school)}${e.years ? ` · ${esc(e.years)}` : ''}</div>${e.note ? `<div class="mut">${esc(e.note)}</div>` : ''}</div>`).join('');
  const certs = list(d.certifications).map((c) => `<div class="ed"><b>${esc(c.title)}</b>${list(c.items).map((i) => `<div>${esc(i)}</div>`).join('')}</div>`).join('');
  const langs = list(d.languages).map((l) => `<span><b>${esc(l.lang)}</b> — ${esc(l.level)}</span>`).join('');
  const skills = list(d.skills).map((s) => `<div class="sys"><b>${esc(s.label)} :</b> ${esc(s.text)}</div>`).join('');
  const domain = String(d.domain || '').toUpperCase();

  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<title>TalentFlux — ${esc(L.cand)} ${esc(letter)}${d.domain ? ' — ' + esc(d.domain) : ''}</title>
<meta name="robots" content="noindex">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
@page{size:A4;margin:0}
*{box-sizing:border-box}
html{background:#e9e9e6}
body{margin:0;font:400 9.6pt/1.5 Inter,Helvetica,Arial,sans-serif;color:#3d3d3d;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center;padding:10px;background:#1d1d1f;color:#fff;font-size:13px}
.bar button,.bar select,.bar input{font:inherit;padding:7px 12px;border-radius:8px;border:0}
.bar button{background:${a.main};color:#fff;font-weight:600;cursor:pointer}
.page{width:210mm;min-height:297mm;margin:16px auto;padding:13mm 15mm 12mm;background:#fafaf8;box-shadow:0 2px 14px rgba(0,0,0,.12)}
.page:focus{outline:none}
header.top{display:flex;justify-content:space-between;align-items:center;padding-bottom:9px;border-bottom:1.5px solid ${a.main}}
.brand{font-size:11pt;color:#9a9a9a}.brand b{color:${a.main};font-weight:700}
.conf{font-size:6.6pt;letter-spacing:.12em;color:#888;border:1px solid #ddd;border-radius:99px;padding:4px 10px;background:#f1f1ee}
.head{display:flex;justify-content:space-between;gap:16px;margin-top:16px}.head>div:first-child{flex:1}
.pill{display:inline-block;font-size:6.8pt;font-weight:700;letter-spacing:.1em;color:${a.main};background:${a.soft};border:1px solid ${a.line};border-radius:99px;padding:3px 10px}
h1{font-size:16pt;line-height:1.15;color:#1b1b1b;margin:8px 0 4px;font-weight:700}
.tag{font-size:7.6pt;letter-spacing:.11em;color:#555;font-weight:500;text-transform:uppercase;max-width:110mm}
.badge{flex:none;max-width:62mm;font-size:7.6pt;line-height:1.45;color:#444;background:#f0f0ed;border:1px solid #e2e2de;border-radius:6px;padding:7px 9px;align-self:flex-start;margin-top:8px}
.sum{margin-top:12px;background:${a.soft};border-left:2.5px solid ${a.main};border-radius:4px;padding:10px 13px;font-size:9pt;line-height:1.6;color:#444}
section{margin-top:15px}
h2{font-size:6.8pt;letter-spacing:.14em;color:${a.main};font-weight:700;text-transform:uppercase;margin:0 0 8px;padding-bottom:6px;border-bottom:1px solid #e4e4e0}
.chips{display:flex;flex-wrap:wrap;gap:5px}
.chips span{font-size:7.6pt;color:#444;background:#f0f0ed;border:1px solid #e0e0dc;border-radius:4px;padding:3px 7px}
.job{margin-bottom:9px;break-inside:avoid}
.jh{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.jh b{font-size:9.6pt;color:#1b1b1b;font-weight:600}.jh span{flex:none;font-size:7.8pt;color:#888}
.org{font-size:8.4pt;color:#444;font-weight:500;margin:1px 0 3px}
ul{margin:0;padding:0;list-style:none}
li{position:relative;padding-left:10px;font-size:8.5pt;margin:2px 0}
li::before{content:"·";position:absolute;left:1px;color:#888;font-weight:700}
.hi{margin-bottom:8px;break-inside:avoid}.hi b{font-size:9pt;color:#1b1b1b;font-weight:600}.hi p{margin:2px 0 0;font-size:8.5pt}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 22px}
.ed{margin-bottom:8px;font-size:8.2pt;break-inside:avoid}.ed b{display:block;font-size:9pt;color:#1b1b1b;font-weight:600;margin-bottom:1px}.mut{color:#999}
.langs{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:8.6pt}.langs b{color:#1b1b1b;font-weight:600}
.sys{margin-top:8px;background:#f0f0ed;border-radius:6px;padding:8px 11px;font-size:8.5pt}.sys b{color:#1b1b1b;font-weight:600}
footer{display:flex;justify-content:space-between;gap:20px;margin-top:18px;padding-top:9px;border-top:1px solid #e4e4e0;font-size:7pt;color:#999;break-inside:avoid}
footer .r{color:${a.main};font-weight:500;text-align:right;max-width:55mm}
@media print{html,body{background:#fff}.bar{display:none!important}.page{margin:0;box-shadow:none;width:auto;min-height:0;display:block;visibility:visible}}
</style></head><body>
<div class="bar">${esc(L.bar)}
<button onclick="(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => window.print(), 150))">${esc(L.pdf)}</button>
<span style="opacity:.7">${esc(L.hint)}</span></div>
<div class="page"${editable ? ' contenteditable="true" spellcheck="true"' : ''}>
<header class="top"><div class="brand"><b>TalentFlux</b> · ${esc(L.region)}</div><div class="conf">🔒 ${esc(L.conf)}</div></header>
<div class="head"><div>
  <span class="pill">⬡ ${esc(L.cand)} ${esc(letter)}${domain ? ' — ' + esc(domain) : ''}</span>
  <h1>${esc(d.title)}</h1>
  ${d.tagline ? `<div class="tag">${esc(d.tagline)}</div>` : ''}
</div>${d.badge ? `<div class="badge">${esc(d.badge)}</div>` : ''}</div>
${d.summary ? `<div class="sum">${esc(d.summary)}</div>` : ''}
${list(d.expertise).length ? sec(L.expertise, `<div class="chips">${list(d.expertise).map((x) => `<span>${esc(x)}</span>`).join('')}</div>`) : ''}
${sec(d.experienceTitle || L.exp, exp)}
${d.highlightsTitle ? sec(d.highlightsTitle, hi) : ''}
${d.extraTitle ? sec(d.extraTitle, extra) : ''}
${edu || certs ? sec(certs ? L.eduCert : L.edu, `<div class="grid"><div>${edu}</div><div>${certs}</div></div>`) : ''}
${langs || skills ? sec(d.skillsTitle || L.skills, `${langs ? `<div class="langs">${langs}</div>` : ''}${skills}`) : ''}
<footer><div>${esc(L.foot)}</div><div class="r">${esc(L.footR)}</div></footer>
</div></body></html>`;
}
