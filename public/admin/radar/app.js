import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
import * as CFG from './config.js';
import { tfcvHtml, ACCENTS } from './tfcv.js';
const { SUPABASE_URL, SUPABASE_ANON_KEY } = CFG;
// Si LOGIN_URL est défini (site TalentFlux), la connexion se fait sur l'admin, pas ici.
const LOGIN_URL = CFG.LOGIN_URL || null;
// Adresses (slugs) des fonctions Supabase : elles peuvent différer du nom affiché dans le tableau de bord.
const FN_AI = CFG.FN_AI || 'ai';
const FN_SEARCH = CFG.FN_SEARCH || 'search-now';

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okUrl = (u) => (/^https:\/\//.test(u || '') ? u : '');
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => fmt(new Date());
const toD = (s) => { const [a, b, c] = String(s).slice(0, 10).split('-').map(Number); return new Date(a, b - 1, c); };
const age = (s) => (s ? Math.round((toD(today()) - toD(s)) / 864e5) : null);
const addDays = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return fmt(d); };
const frD = (s) => (s ? toD(s).toLocaleDateString('fr-CH', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const ckeyOf = (n) => norm(n).replace(/\b(sa|ag|sarl|gmbh|ltd|inc)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'inconnu';
const hash = (s) => { let h = 5381; for (const c of String(s)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };

const VERT = [['IT', /develop|developp|logiciel|software|devops|\bdata\b|cloud|informati|cyber|java|python|full.?stack|\bai\b|\bia\b|dynamics|php|symfony|c\+\+/], ['Ingénierie', /ingenieur|engineer|methodes|\bcvc\b|electri|mecani|automati/], ['Finance', /comptab|financ|fiduci|controll|audit|tresor|accountant|fiscal|structured product/], ['Paysagisme', /paysag|jardin|horticul|arbor/], ['Juridique', /jurid|juriste|avocat|legal|notai|compliance/], ['BTP', /chantier|construction|batiment|macon|charpent|sanitaire|chauffage|facade|genie civil|conducteur de travaux|site manager/], ['Immobilier', /immobil|gerance|gerant|regie|courtier|property/], ['Commercial', /commercial|vente|sales|business develop|representant/], ['Pharma & Life Sciences', /pharma|regulator|reglementaire|\bgmp\b|13485|medical device|dispositif|life science|biotech|clinical|clinique|pharmacovigil|\bqa\b|assurance qualite|quality assurance/], ['Télécom', /telecom|reseau|network|\brf\b|\bran\b|fibre|voip|5g|4g/], ['Jeunes diplômés', /stagiaire|\bstage\b|junior|apprenti|graduate|trainee|jeune diplome/]];
const verts = (t) => { const n = norm(t); return VERT.filter((v) => v[1].test(n)).map((v) => v[0]); };
// Le Radar couvre uniquement ces 5 cantons romands.
const ROMAND = ['VD', 'GE', 'FR', 'NE', 'VS'];
const inZone = (j) => { const c = canton(j); return !c || ROMAND.includes(c); };
const canton = (j) => j.canton || (String(j.location || '').match(/,\s*([A-Z]{2})\s*$/) || [])[1] || '';
const DEF_AG = ['adecco', 'manpower', 'randstad', 'flexsis', 'proman', 'academic work', 'kelly services', 'interiman', 'hays', 'michael page', 'page personnel', 'robert walters', 'robert half', 'spring professional', 'das team', 'selected', 'carbon60', 'gi group', 'synergie', 'experis', 'careerplus', 'valjob', 'people search', 'proemploi', 'ok job', 'unique', 'persona service'];
const ST = { '': 'Nouveau', contacte: 'Contacté', cold: 'Cold · pas intéressé', warm: 'Warm · ça dépend', hot: 'Hot · partenaire' };
const SIG = 'Noura Schärer\nTalentFlux · recrutement et chasse de têtes en Suisse romande\n078 637 25 53 · talentflux.ch';
// Suivi des candidats (voir plus bas).
const MST = { ouvert: 'Ouvert', en_cours: 'En cours', pause: 'En pause', pourvu: 'Pourvu', perdu: 'Perdu', annule: 'Annulé' };
const mActive = (m) => ['ouvert', 'en_cours', 'pause'].includes(m.status);
const feeTxt = (m) => (m.fee_type === 'forfait' ? `CHF ${Number(m.fee_value || 5000).toLocaleString('fr-CH')} forfait` : `${m.fee_value ?? 10} % du salaire annuel`);
const VERT_NAMES = ['IT', 'Ingénierie', 'Finance', 'Paysagisme', 'Juridique', 'BTP', 'Immobilier', 'Commercial', 'Pharma & Life Sciences', 'Télécom', 'Industrie', 'Jeunes diplômés', 'Autre'];
const CST = { actif: 'Actif', soumis: 'Soumis', entretien: 'En entretien', place: 'Placé', pause: 'En pause', archive: 'Archivé' };
const SUBST = { shortlist: 'Short-list', envoye: 'CV envoyé', entretien: 'Entretien', offre: 'Offre', place: 'Placé', refuse: 'Refusé', sans: 'Sans réponse' };
const trk = (c) => c?.profile?.track || {};
const subOf = (c) => trk(c).subs || [];
const realName = (c) => trk(c).real_name || c?.name || 'Sans nom';
const vertOf = (c) => trk(c).vertical || c?.profile?.vertical || verts(c?.profile?.title || '')[0] || '';
const titleOf = (c) => trk(c).title || c?.profile?.title || '';
const refCode = (n) => { let s = ''; n++; while (n > 0) { const r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; };
const usedRefs = () => new Set([...S.cvs.values()].map((c) => trk(c).ref).filter(Boolean));
const lastAct = (c) => { const d = subOf(c).map((x) => x.date || '').sort().pop(); return d || (trk(c).updated || c.created_at || '').slice(0, 10); };

const S = { jobs: new Map(), cos: new Map(), searches: new Map(), cvs: new Map(), pros: new Map(), mands: new Map(), settings: null, run: null };
const F = { q: '', src: '', can: '', vert: '', age: '', st: '', ag: true, limit: 120 };
let cvSel = null;

/* ---------- navigation ---------- */
const VIEWS = ['annonces', 'entreprises', 'candidats', 'suivi', 'mandats', 'sourcing', 'recherches'];
function route() {
  const v = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'annonces';
  VIEWS.forEach((x) => $('#v-' + x).classList.toggle('hide', x !== v));
  document.querySelectorAll('nav a').forEach((a) => { if (a.getAttribute('href') === '#' + v) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
}
addEventListener('hashchange', route); route();

/* ---------- helpers ---------- */
const agencies = () => (S.settings?.agencies || DEF_AG).map(norm).filter(Boolean);
const isAg = (n) => { const k = norm(n); return agencies().some((a) => k === a || k.startsWith(a) || k.includes(' ' + a)); };
const co = (k) => S.cos.get(k) || {};
function groups() {
  const m = new Map();
  for (const j of S.jobs.values()) {
    if (!inZone(j)) continue;
    const k = norm(j.title).replace(/[^a-z0-9]+/g, ' ').trim() + '|' + j.company_key;
    let g = m.get(k);
    if (!g) { g = { ...j, srcs: new Set(), urls: [] }; m.set(k, g); }
    g.srcs.add(j.source); g.urls.push([j.source, j.url]);
    if (j.posted_at && (!g.posted_at || j.posted_at < g.posted_at)) g.posted_at = j.posted_at;
    if (j.first_seen && (!g.first_seen || j.first_seen < g.first_seen)) g.first_seen = j.first_seen;
    if (j.hidden) g.hidden = true;
  }
  return [...m.values()];
}
// Règle cold : une entreprise cold reste masquée, sauf pour une annonce ouverte depuis 3 semaines ou plus.
function visible(g) { if (g.hidden) return false; if (co(g.company_key).status === 'cold' && !(age(g.posted_at) >= 21)) return false; return true; }
const isNew = (g) => age(g.first_seen) != null && age(g.first_seen) <= 7;
const isOld = (g) => age(g.posted_at) != null && age(g.posted_at) >= 21;

/* ---------- annonces ---------- */
function filtered() {
  const q = norm(F.q);
  return groups().filter((g) => {
    if (!visible(g)) return false;
    if (F.ag && isAg(g.company)) return false;
    if (F.src && !g.srcs.has(F.src)) return false;
    if (F.can && canton(g) !== F.can) return false;
    if (F.vert && !verts(g.title).includes(F.vert)) return false;
    if (F.age === 'new' && !isNew(g)) return false;
    if (F.age === 'old' && !isOld(g)) return false;
    const st = co(g.company_key).status || '';
    if (F.st === 'none' && st) return false;
    if (F.st === 'relance' && st !== 'cold') return false;
    if (F.st && !['none', 'relance'].includes(F.st) && st !== F.st) return false;
    if (q && !norm(g.title + ' ' + g.company + ' ' + g.location).includes(q)) return false;
    return true;
  }).sort((a, b) => (b.first_seen || '').localeCompare(a.first_seen || '') || (b.posted_at || '').localeCompare(a.posted_at || ''));
}
const stSel = (k) => { const s = co(k).status || ''; return `<select data-st="${esc(k)}" aria-label="Statut de l'entreprise">${Object.entries(ST).map(([v, l]) => `<option value="${v}"${v === s ? ' selected' : ''}>${l}</option>`).join('')}</select>`; };
function jobRow(g) {
  const a = age(g.posted_at), st = co(g.company_key).status || '';
  const links = g.urls.map(([s, u]) => (okUrl(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(s)}</a>` : esc(s))).join(' · ');
  const u0 = okUrl(g.urls[0][1]);
  return `<article class="job"><div><h3>${u0 ? `<a href="${esc(u0)}" target="_blank" rel="noopener">${esc(g.title)}</a>` : esc(g.title)}</h3>
<div class="meta"><button class="co" data-co="${esc(g.company_key)}">${esc(g.company)}</button><span>${esc(g.location || '')}</span><span>${g.posted_at ? 'publiée le ' + frD(g.posted_at) + (a != null ? ' · ' + a + ' j' : '') : ''}</span><span>${links}</span></div>
<div style="margin-top:5px">${ctcLine(g.company_key, g)}</div>
<div class="chips">${isNew(g) ? '<span class="chip new">Nouvelle</span>' : ''}${isOld(g) ? `<span class="chip old">Ouverte depuis ${Math.floor(a / 7)} sem.</span>` : ''}${st === 'cold' ? '<span class="chip relance">Cold à relancer : poste toujours ouvert</span>' : ''}${st && st !== 'cold' ? `<span class="chip st st-${st}">${esc(ST[st])}</span>` : ''}${verts(g.title).map((v) => `<span class="chip">${esc(v)}</span>`).join('')}${g.job_type && g.job_type !== 'N/A' ? `<span class="chip">${esc(g.job_type)}</span>` : ''}${isAg(g.company) ? '<span class="chip">Agence</span>' : ''}</div></div>
<div class="acts">${stSel(g.company_key)}<button data-pitch="${esc(g.company_key)}">E-mail</button><button data-source="${esc(g.id)}" title="Chercher des candidats LinkedIn pour ce poste">Sourcer</button><button data-hide="${esc(g.id)}" aria-label="Masquer cette annonce">Masquer</button></div></article>`;
}
function renderJobs() {
  const list = filtered();
  $('#fcount').textContent = list.length + ' annonce' + (list.length > 1 ? 's' : '');
  $('#jobs').innerHTML = list.length ? list.slice(0, F.limit).map(jobRow).join('') : '<p class="empty">Aucune annonce ne correspond. Lancez une recherche par titre ci-dessus.</p>';
  $('#moreB').classList.toggle('hide', list.length <= F.limit);
}
function fillSelects() {
  const cans = ROMAND, cur = $('#fcan').value;
  $('#fcan').innerHTML = '<option value="">VD · GE · FR · NE · VS</option>' + cans.map((c) => `<option${c === cur ? ' selected' : ''}>${c}</option>`).join('');
  const cv = $('#fvert').value;
  $('#fvert').innerHTML = '<option value="">Toutes verticales</option>' + VERT.map((v) => `<option${v[0] === cv ? ' selected' : ''}>${v[0]}</option>`).join('');
}

/* ---------- entreprises ---------- */
function coStats() {
  const m = new Map();
  for (const g of groups()) {
    if (g.hidden) continue;
    let s = m.get(g.company_key);
    if (!s) { s = { key: g.company_key, name: g.company, n: 0, old: 0, newN: 0, offers: [] }; m.set(g.company_key, s); }
    s.n++; s.offers.push(g);
    if ((age(g.posted_at) || 0) >= 21) s.old++;
    if (isNew(g)) s.newN++;
  }
  for (const [k, c] of S.cos) if (!m.has(k)) m.set(k, { key: k, name: c.name || k, n: 0, old: 0, newN: 0, offers: [] });
  return [...m.values()].map((s) => { const st = co(s.key).status || ''; s.st = st; s.score = Math.min(100, s.n * 14 + s.old * 16 + s.newN * 8 + (st === 'hot' ? 30 : st === 'warm' ? 15 : 0)); return s; });
}
// Contacts RH écrits dans les annonces (jobs.ch / jobup.ch) d'une entreprise.
function adContacts(k) {
  const seen = new Set(), out = [];
  for (const j of S.jobs.values()) {
    if (j.company_key !== k || !(j.contact_name || j.contact_email || j.contact_phone)) continue;
    const key = (j.contact_name || '') + (j.contact_email || '') + (j.contact_phone || '');
    if (seen.has(key)) continue; seen.add(key);
    out.push({ name: j.contact_name, email: j.contact_email, phone: j.contact_phone, job: j.title });
  }
  return out;
}
const NONE_RE = /^Contacts RH : aucun contact trouvé sur /;
const NOSITE_RE = /^Contacts RH : site web introuvable/;
const hrNone = (k) => (co(k).hist || []).some((h) => NONE_RE.test(h.t));
const FORM_RE = /^Contacts RH : formulaire de contact (https?:\/\/\S+)/;
const hrForm = (k) => { for (const h of co(k).hist || []) { const m = FORM_RE.exec(h.t); if (m) return m[1]; } return null; };
const hrNoSite = (k) => !co(k).website && (co(k).hist || []).some((h) => NOSITE_RE.test(h.t));
const hasHr = (k) => { const c = co(k), a = adContacts(k)[0]; return !!(c.contact || c.email || c.phone || (c.hr_emails || []).length || a || hrForm(k)); };
// Barre de progression : avance selon la durée estimée, se termine à la fin réelle.
function progress(host, secs, label) {
  host.innerHTML = `<span class="pw"><span class="prog"><i></i></span><span class="small muted">${esc(label || 'Recherche…')}</span></span>`;
  const bar = host.querySelector('i'), t0 = Date.now();
  const tick = setInterval(() => { const x = (Date.now() - t0) / 1000 / secs; bar.style.width = Math.min(95, 100 * (1 - Math.exp(-2.2 * x))) + '%'; }, 400);
  return { set(p, l) { if (p != null) bar.style.width = p + '%'; if (l) host.querySelector('.muted').textContent = l; }, done() { clearInterval(tick); bar.style.width = '100%'; } };
}
function hrCell(k) {
  const c = co(k), a = adContacts(k)[0];
  const name = c.contact || a?.name, mail = c.email || a?.email || (c.hr_emails || [])[0];
  if (!name && !mail && hrForm(k) && okUrl(hrForm(k))) return `<a href="${esc(hrForm(k))}" target="_blank" rel="noopener">Formulaire</a>`;
  if (!name && !mail && hrNoSite(k)) return `<button class="co small" data-co="${esc(k)}">Site à saisir</button>`;
  if (!name && !mail) return hrNone(k) ? `<span class="muted">Pas de contact</span>` : `<span data-hrbox="${esc(k)}"><button data-hrcontact="${esc(k)}" data-quick="1" class="small">Chercher</button></span>`;
  return `${name ? esc(name) : ''}${name && mail ? '<br>' : ''}${mail ? `<a href="mailto:${esc(mail)}">${esc(mail)}</a>` : ''}`;
}
// Téléphone et e-mail de l'entreprise, sur une ligne : contact de l'annonce d'abord, puis fiche entreprise, puis autres annonces et site web.
function ctcInfo(k, j) {
  const c = co(k), a = adContacts(k)[0];
  return { name: j?.contact_name || c.contact || a?.name, mail: j?.contact_email || c.email || a?.email || (c.hr_emails || [])[0], tel: j?.contact_phone || c.phone || a?.phone };
}
function ctcLine(k, j) {
  const i = ctcInfo(k, j);
  if (!i.name && !i.mail && !i.tel) return hrLine(k);
  const bits = [i.name ? `<b>${esc(i.name)}</b>` : '', i.tel ? `Tél. <a class="tel" href="${esc(telHref(i.tel))}">${esc(i.tel)}</a>` : '', i.mail ? `E-mail <a href="mailto:${esc(i.mail)}">${esc(i.mail)}</a>` : ''].filter(Boolean);
  const miss = !i.tel ? `<button class="co small" data-findphone="${esc(k)}">trouver le téléphone</button>` : !i.mail ? `<span data-hrbox="${esc(k)}"><button class="co small" data-hrcontact="${esc(k)}" data-quick="1">trouver l'e-mail</button></span>` : '';
  return `<span class="small">${bits.join(' · ')}${miss ? ' · ' + miss : ''}</span>`;
}
// Ligne « contact RH » quand rien n'est encore connu (boutons de recherche et états).
function hrLine(k) {
  const c = co(k), a = adContacts(k)[0];
  const name = c.contact || a?.name, mail = c.email || a?.email || (c.hr_emails || [])[0], tel = c.phone || a?.phone;
  if (!name && !mail && !tel && hrForm(k) && okUrl(hrForm(k))) return `<span class="small"><b>Contact RH :</b> pas d'e-mail publié · <a href="${esc(hrForm(k))}" target="_blank" rel="noopener">formulaire de contact</a></span>`;
  if (!name && !mail && !tel && hrNoSite(k)) return `<span class="small muted">Contact RH : site web de l'entreprise introuvable</span> <button class="co small" data-co="${esc(k)}">Ajouter le site</button>`;
  if (!name && !mail && !tel) return hrNone(k)
    ? `<span class="small muted">Contact RH : pas de contact trouvé</span> <button class="co small" data-hrcontact="${esc(k)}" data-quick="1">Réessayer</button>`
    : `<span data-hrbox="${esc(k)}"><button data-hrcontact="${esc(k)}" data-quick="1">Chercher le contact RH</button></span>`;
  return `<span class="small"><b>Contact RH :</b> ${[name ? esc(name) : '', mail ? `<a href="mailto:${esc(mail)}">${esc(mail)}</a>` : '', tel ? `<a href="${esc(telHref(tel))}">${esc(tel)}</a>` : ''].filter(Boolean).join(' · ')}</span>`;
}
async function findHr(k, silent) {
  const c = co(k), s = coStats().find((x) => x.key === k);
  let website = c.website || '', phone0 = null;
  // 1. Site officiel (et standard) trouvés par Claude sur le web, si le site n'est pas encore connu.
  if (!website) {
    try { const e = await ai({ action: 'enrich', company: c.name || s?.name || k, location: s?.offers?.[0]?.location || '' }); website = e.website || ''; phone0 = e.phone || null; } catch { /* on laisse la fonction essayer jobs.ch */ }
  }
  // 2. Contacts publiés sur le site (Apify).
  const { data, error } = await sb.functions.invoke(FN_SEARCH, { body: { action: 'contact', company: c.name || s?.name || k, website } });
  let res = data;
  if (error || data?.error) {
    const msg = data?.error || (await error.context?.json?.().catch(() => null))?.error || error.message;
    if (!/Site web introuvable/i.test(msg)) throw new Error(msg);
    res = { website: null, emails: [], phones: [], people: [], noSite: true };
  }
  if (phone0 && !(res.phones || []).length) res.phones = [phone0];
  const p = res.people?.[0];
  const found = (res.emails || []).length || (res.phones || []).length || (res.people || []).length;
  if (!found && res.contactPage) { await saveCo(k, { website: res.website || website || null }, `Contacts RH : formulaire de contact ${res.contactPage}`, silent); return { ...res, form: true }; }
  if (res.noSite) { await saveCo(k, {}, 'Contacts RH : site web introuvable, à saisir dans la fiche', silent); return { ...res, none: true }; }
  if (!found) { await saveCo(k, { website: res.website }, `Contacts RH : aucun contact trouvé sur ${res.website}`, silent); return { ...res, none: true }; }
  const patch = { website: res.website || c.website || null, hr_emails: res.emails || [] };
  if (!c.email && res.emails?.[0]) patch.email = res.emails[0];
  if (!c.phone && res.phones?.[0]) patch.phone = res.phones[0];
  if (!c.contact && p) patch.contact = p.title ? `${p.name}, ${p.title}` : p.name;
  // une recherche réussie efface l'ancienne mention « aucun contact trouvé »
  patch.hist = [{ d: today(), t: `Contacts RH (site ${res.website}) : ${(res.emails || []).length} e-mail(s), ${(res.people || []).length} personne(s) RH` }, ...(c.hist || []).filter((h) => !NONE_RE.test(h.t))].slice(0, 60);
  await saveCo(k, patch, undefined, silent);
  return res;
}
const telHref = (p) => 'tel:' + String(p).replace(/[^\d+]/g, '');
function phoneCell(k) {
  const p = co(k).phone;
  if (p) return `<a href="${esc(telHref(p))}">${esc(p)}</a>`;
  return `<button data-findphone="${esc(k)}" class="small">Trouver</button>`;
}
// Cherche le numéro public de l'entreprise (Claude + recherche web) et l'enregistre dans sa fiche.
async function findPhone(k) {
  const s = coStats().find((x) => x.key === k), loc = s?.offers?.[0]?.location || '';
  const r = await ai({ action: 'enrich', company: co(k).name || s?.name || k, location: loc });
  if (!r.phone) { await saveCo(k, {}, 'Téléphone : introuvable automatiquement'); return false; }
  await saveCo(k, { phone: r.phone }, 'Téléphone trouvé' + (r.source ? ' : ' + r.source : ''));
  return true;
}
function renderCos() {
  const q = norm($('#cq').value), f = $('#cst').value, all = coStats().filter((s) => !isAg(s.name)), t = today();
  const due = all.filter((s) => { const c = co(s.key); return c.next_follow && c.next_follow <= t && s.st !== 'cold'; }).sort((a, b) => co(a.key).next_follow.localeCompare(co(b.key).next_follow));
  $('#todo').innerHTML = `<h2>À relancer aujourd'hui</h2>` + (due.length ? `<ul>${due.map((s) => `<li><button class="co" data-co="${esc(s.key)}">${esc(s.name)}</button> <span class="small muted">prévu le ${frD(co(s.key).next_follow)}${co(s.key).contact ? ' · ' + esc(co(s.key).contact) : ''}</span></li>`).join('')}</ul>` : '<p class="muted" style="margin:0">Rien de prévu. Fixez une date de relance dans la fiche d\'une entreprise.</p>');
  const rows = all.filter((s) => s.st !== 'cold' && (!f || (f === 'none' ? !s.st : s.st === f)) && (!q || norm(s.name).includes(q))).sort((a, b) => b.score - a.score).slice(0, 300);
  $('#ctab tbody').innerHTML = rows.map((s) => `<tr><td><button class="co" data-co="${esc(s.key)}">${esc(s.name)}</button></td><td><div class="score"><i style="width:${Math.max(4, s.score * 0.8)}px"></i><span class="small">${s.score}</span></div></td><td>${s.n}${s.old ? ` <span class="small st-warm">(${s.old} de 3 sem.+)</span>` : ''}</td><td><span class="st st-${s.st}">${esc(ST[s.st])}</span></td><td class="tel">${phoneCell(s.key)}</td><td class="small">${hrCell(s.key)}</td><td>${co(s.key).next_follow ? frD(co(s.key).next_follow) : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">Aucune entreprise.</td></tr>';
  const cold = all.filter((s) => s.st === 'cold');
  $('#coldS').textContent = 'Entreprises cold (' + cold.length + ')';
  $('#coldList').innerHTML = cold.map((s) => `<div class="srow"><button class="co" data-co="${esc(s.key)}">${esc(s.name)}</button><span class="small muted">${s.old ? s.old + ' annonce(s) de 3 sem.+ : visible dans les annonces' : 'masquée'}</span></div>`).join('');
}

function kpis() {
  const gs = groups().filter((g) => visible(g) && !isAg(g.company));
  $('#k1').textContent = gs.length; $('#k2').textContent = gs.filter(isNew).length; $('#k3').textContent = gs.filter(isOld).length;
  const t = today(); $('#k4').textContent = [...S.cos.values()].filter((c) => c.next_follow && c.next_follow <= t && c.status !== 'cold').length;
  const r = S.run;
  $('#runline').textContent = r ? `Dernière mise à jour automatique : ${frD(r.ran_at.slice(0, 10))}${r.added != null ? ' · ' + r.added + ' nouvelles annonces' : ''}` : `${S.jobs.size} annonces enregistrées · mise à jour automatique chaque matin`;
}
function renderAll() { fillSelects(); renderJobs(); renderCos(); kpis(); renderSearches(); renderCvList(); renderSuivi(); renderMands(); fillSrcJobs(); renderPros(); }

/* ---------- écritures ---------- */
function toast(m) { $('#lmsg').textContent = m; }
async function saveCo(k, patch, histTxt, silent) {
  const cur = { ...co(k) }, g = groups().find((x) => x.company_key === k);
  const data = { key: k, name: cur.name || g?.company || k, status: cur.status || '', contact: cur.contact || null, email: cur.email || null, phone: cur.phone || null, kind: cur.kind || 'etablie', next_follow: cur.next_follow || null, notes: cur.notes || null, hist: cur.hist || [], website: cur.website || null, hr_emails: cur.hr_emails || [], ...patch, updated_at: new Date().toISOString() };
  if (data.next_follow === '') data.next_follow = null;
  if (data.website === '') data.website = null;
  if (data.website && !/^https?:\/\//.test(data.website)) data.website = 'https://' + data.website;
  if (histTxt) data.hist = [{ d: today(), t: histTxt }, ...(cur.hist || [])].slice(0, 60);
  S.cos.set(k, data); if (!silent) renderAll();
  const { error } = await sb.from('radar_companies').upsert(data);
  if (error) toast('Enregistrement impossible : ' + error.message);
}
async function setStatus(k, st) {
  const patch = { status: st };
  if (st === 'contacte' && !co(k).next_follow) patch.next_follow = addDays(today(), 7);
  if (st === 'cold') patch.next_follow = null;
  await saveCo(k, patch, 'Statut : ' + ST[st]);
}

/* ---------- fiche entreprise ---------- */
function openDr(html) { delete $('#dr').dataset.cand; delete $('#dr').dataset.mand; $('#dr').innerHTML = html; $('#ov').classList.remove('hide'); $('#dr').querySelector('button,input,select')?.focus(); }
function closeDr() { $('#ov').classList.add('hide'); $('#dr').innerHTML = ''; }
function openCo(k) {
  const c = co(k), s = coStats().find((x) => x.key === k) || { name: c.name || k, offers: [] }, st = c.status || '';
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">${esc(c.name || s.name)}</h2>
<p class="muted small">${s.offers.length} annonce(s) suivie(s)${isAg(s.name) ? ' · agence de placement' : ''}</p>
<p style="margin:4px 0 10px">${ctcLine(k, null)}</p>
<div class="stb">${Object.entries(ST).map(([v, l]) => `<button data-setst="${v}" aria-pressed="${v === st}" class="${v ? 'st-' + v : ''}">${esc(l.split(' · ')[0])}</button>`).join('')}</div>
<form id="coF"><label>Contact (nom, fonction)<input name="contact" value="${esc(c.contact || '')}"></label>
<label>E-mail<input name="email" type="email" value="${esc(c.email || '')}"></label>
<label>Téléphone<input name="phone" value="${esc(c.phone || '')}"></label>
<label>Site web<input name="website" value="${esc(c.website || '')}" placeholder="https://…"></label>
<label>Type d'entreprise (pour le tarif)<select name="kind"><option value="etablie"${c.kind !== 'startup' ? ' selected' : ''}>Établie · 10 % du salaire annuel brut</option><option value="startup"${c.kind === 'startup' ? ' selected' : ''}>Start-up · forfait CHF 5'000</option></select></label>
<label>Prochaine relance<input name="next_follow" type="date" value="${esc(c.next_follow || '')}"></label>
<label>Notes<textarea name="notes">${esc(c.notes || '')}</textarea></label>
<button class="pri" style="margin-top:10px">Enregistrer</button> <button type="button" data-pitch="${esc(k)}">Rédiger un e-mail de prospection</button></form>
<h3 style="margin-top:22px;font-size:19px">Contacts RH</h3>
${adContacts(k).map((a) => `<p style="margin:6px 0">${a.name ? `<b>${esc(a.name)}</b>` : 'Contact'}${a.phone ? ` · <a href="${esc(telHref(a.phone))}">${esc(a.phone)}</a>` : ''}${a.email ? ` · <a href="mailto:${esc(a.email)}">${esc(a.email)}</a>` : ''}<br><span class="small muted">indiqué dans l'annonce « ${esc(a.job)} »</span></p>`).join('') || '<p class="small muted" style="margin:6px 0">Aucun contact indiqué dans les annonces jobs.ch / jobup.ch.</p>'}
${(c.hr_emails || []).length ? `<p style="margin:6px 0"><span class="small muted">Sur le site${c.website && okUrl(c.website) ? ` <a href="${esc(c.website)}" target="_blank" rel="noopener">${esc(c.website.replace(/^https?:\/\//, ''))}</a>` : ''} :</span><br>${c.hr_emails.map((e) => `<a href="mailto:${esc(e)}">${esc(e)}</a>`).join(' · ')}</p>` : ''}
<p><button data-hrcontact="${esc(k)}">Chercher le contact RH sur le site de l'entreprise</button> <span class="small muted" id="hrm"></span></p>
<h3 style="margin-top:22px;font-size:19px">Annonces</h3>${s.offers.map((g) => `<p style="margin:8px 0">${okUrl(g.url) ? `<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.title)}</a>` : esc(g.title)}<br><span class="small muted">${esc(g.location || '')} · ${esc(g.source)} · ${frD(g.posted_at)}${isOld(g) ? ' · ouverte depuis ' + age(g.posted_at) + ' j' : ''}</span></p>`).join('') || '<p class="muted">Aucune annonce en cours.</p>'}
<h3 style="margin-top:18px;font-size:19px">Historique</h3><ul class="hist">${(c.hist || []).map((h) => `<li><span class="muted">${frD(h.d)}</span> · ${esc(h.t)}</li>`).join('') || '<li class="muted">Aucun échange noté.</li>'}</ul>
<form id="hF" class="bar" style="margin-top:8px"><input name="t" placeholder="Noter un échange (appel, e-mail…)" aria-label="Noter un échange"><button>Ajouter</button></form>`);
  $('#coF').onsubmit = async (e) => { e.preventDefault(); await saveCo(k, Object.fromEntries(new FormData(e.target))); $('#coF button.pri').textContent = 'Enregistré'; };
  $('#hF').onsubmit = async (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (t) { await saveCo(k, {}, t); openCo(k); } };
  $('#dr').dataset.k = k;
}

/* ---------- IA ---------- */
async function ai(body) {
  const { data, error } = await sb.functions.invoke(FN_AI, { body });
  if (error) throw new Error((await error.context?.json?.().catch(() => null))?.error || error.message);
  if (data?.error) throw new Error(data.error);
  return data;
}
const SIG_EN = 'Noura Schärer\nTalentFlux · Recruitment & executive search, French-speaking Switzerland\n+41 78 637 25 53 · talentflux.ch';
const getLang = () => { try { return localStorage.getItem('tf_lang') || 'fr'; } catch { return 'fr'; } };
async function pitch(k, cand) {
  const c = co(k), s = coStats().find((x) => x.key === k) || { name: c.name || k, offers: [] };
  const lang0 = getLang();
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">E-mail pour ${esc(c.name || s.name)}</h2>
<div class="bar" style="margin:10px 0 4px"><label class="small" for="plang">Langue</label><select id="plang"><option value="fr"${lang0 === 'fr' ? ' selected' : ''}>Français</option><option value="en"${lang0 === 'en' ? ' selected' : ''}>English</option></select><button id="pregen">Régénérer</button></div>
<p class="muted small" id="pm"></p><textarea id="pt" style="min-height:340px"></textarea><div class="bar" style="margin-top:8px"><button id="pc" class="pri">Copier</button>${(() => { const i = ctcInfo(k, s.offers?.[0]); return (i.mail ? `<a href="mailto:${esc(i.mail)}">Ouvrir dans la messagerie</a> <span class="small muted">${esc(i.mail)}</span>` : '') + (i.tel ? ` <span class="small">Tél. <a href="${esc(telHref(i.tel))}">${esc(i.tel)}</a></span>` : ''); })()}</div>`);
  $('#pc').onclick = async () => { try { await navigator.clipboard.writeText($('#pt').value); $('#pc').textContent = 'Copié'; } catch { $('#pt').select(); } };
  const offersFr = s.offers.slice(0, 6).map((g) => `- ${g.title} (${g.location || ''}, publiée le ${g.posted_at || '?'}, ouverte depuis ${age(g.posted_at) ?? '?'} jours)`).join('\n') || '- aucune annonce précise';
  const offersEn = s.offers.slice(0, 6).map((g) => `- ${g.title} (${g.location || ''}, posted ${g.posted_at || '?'}, open for ${age(g.posted_at) ?? '?'} days)`).join('\n') || '- no specific opening';
  let run = 0;
  const generate = async (lang) => {
    const my = ++run; try { localStorage.setItem('tf_lang', lang); } catch {}
    $('#pm').textContent = lang === 'en' ? 'Claude is writing…' : 'Claude rédige…'; $('#pt').value = '';
    const en = lang === 'en';
    const tarif = en
      ? (c.kind === 'startup' ? 'a fixed fee of CHF 5,000 per successful hire, no percentage of salary' : '10% of the annual gross salary, success-based only')
      : (c.kind === 'startup' ? "forfait fixe de CHF 5'000 par recrutement abouti, sans pourcentage sur le salaire" : '10 % du salaire annuel brut, uniquement en cas de succès');
    const prompt = en
      ? `Write a B2B prospecting email in English for a Swiss company (professional, direct and warm, no clichés, 120 to 160 words, no emoji).
Sender: Noura Schärer, TalentFlux, recruitment and executive search firm in French-speaking Switzerland, direct and targeted approach (no job ads). Mention the fee in one sentence: ${tarif}.
Company: ${c.name || s.name}. ${c.contact ? 'Contact: ' + c.contact + '.' : 'Contact unknown: open with "Dear Sir or Madam,".'}
Open positions:\n${offersEn}
${cand ? `Angle: present an anonymised candidate who fits, with no name or employer, and gender-neutral wording ("this candidate", "they") unless the profile states otherwise: ${cand}` : 'Angle: if a position has been open for more than 3 weeks, mention it tactfully (hard-to-fill role, passive talent). Otherwise, suggest a 15-minute call.'}
Start with a line "Subject: …", then the body, then this exact signature:\n${SIG_EN}\nReply with the email only.`
      : `Tu écris un e-mail de prospection B2B en français de Suisse romande (vouvoiement, ton direct et chaleureux, pas de formules creuses, 120 à 160 mots, aucun emoji).
Expéditrice : Noura Schärer, TalentFlux, cabinet de recrutement et chasse de têtes en Suisse romande, approche directe et ciblée (pas d'annonces). Tarif à mentionner en une phrase : ${tarif}.
Entreprise : ${c.name || s.name}. ${c.contact ? 'Contact : ' + c.contact + '.' : 'Contact inconnu : formule « Madame, Monsieur ».'}
Annonces ouvertes :\n${offersFr}
${cand ? `Angle : présenter un candidat anonymisé qui correspond, sans nom ni employeur, et sans lui attribuer de genre (formulations neutres : « ce profil », « cette personne ») sauf si le profil l'indique : ${cand}` : 'Angle : si une annonce est ouverte depuis plus de 3 semaines, le mentionner avec tact (poste difficile à pourvoir, réseau passif). Sinon, proposer un échange de 15 minutes.'}
Commence par une ligne « Objet : … », puis le corps, puis cette signature exacte :\n${SIG}\nRéponds uniquement avec l'e-mail.`;
    try {
      const r = await ai({ action: 'pitch', prompt }); if (my !== run) return;
      if (!r.text?.trim()) throw new Error(en ? 'empty reply' : 'réponse vide');
      $('#pt').value = r.text; $('#pm').textContent = en ? 'Review and adjust before sending.' : 'Relisez et ajustez avant envoi.';
    } catch (e) {
      if (my !== run) return;
      $('#pm').textContent = (en ? 'Claude is unavailable (' : 'Rédaction par Claude indisponible (') + e.message + (en ? '). Basic template below.' : '). Modèle de base ci-dessous.');
      $('#pt').value = en
        ? `Subject: Your hiring at ${c.name || s.name}\n\nDear Sir or Madam,\n\nI noticed you are currently hiring for:\n${offersEn}\n\nTalentFlux helps companies in French-speaking Switzerland through direct search, reaching candidates who do not answer job ads. Our fee: ${tarif}.\n\nWould you have 15 minutes this week to discuss it?\n\nBest regards\n\n${SIG_EN}`
        : `Objet : Vos recrutements chez ${c.name || s.name}\n\nMadame, Monsieur,\n\nJ'ai vu que vous recrutez actuellement :\n${offersFr}\n\nTalentFlux accompagne les entreprises de Suisse romande par approche directe, auprès de candidats qui ne répondent pas aux annonces. Notre tarif : ${tarif}.\n\nSeriez-vous disponible 15 minutes cette semaine pour en parler ?\n\nMeilleures salutations\n\n${SIG}`;
    }
  };
  $('#plang').onchange = (e) => generate(e.target.value);
  $('#pregen').onclick = () => generate($('#plang').value);
  generate(lang0);
}

/* ---------- recherche immédiate ---------- */
$('#liveF').onsubmit = async (e) => {
  e.preventDefault();
  const q = $('#lq').value.trim(), l = $('#ll').value.trim() || 'Suisse romande';
  if (!q) return;
  $('#lgo').disabled = true; toast('Recherche en cours, cela peut prendre une minute…');
  try {
    const { data, error } = await sb.functions.invoke(FN_SEARCH, { body: { q, loc: l } });
    if (error || data?.error) throw new Error(data?.error || (await error.context?.json?.().catch(() => null))?.error || error.message);
    await loadJobs(); F.q = q; $('#fq').value = q; renderAll();
    toast((data.found ? `${data.found} annonces trouvées (Indeed + jobs.ch/jobup), dont ${data.added} nouvelles. La liste est filtrée sur « ${q} ».` : 'Aucun résultat. Essayez un titre plus court ou un autre lieu.') + (data.errors?.length ? ' Une source a échoué : ' + data.errors[0].slice(0, 120) : ''));
  } catch (err) { toast('Recherche impossible : ' + err.message); }
  finally { $('#lgo').disabled = false; }
};
$('#lsave').onclick = () => { const q = $('#lq').value.trim(); if (!q) { $('#lq').focus(); return; } addSearch(q, $('#ll').value.trim()); toast(`« ${q} » sera recherché chaque matin.`); };

/* ---------- recherches & réglages ---------- */
async function addSearch(q, l) {
  const d = { q, loc: l || 'Suisse romande', active: true };
  const { data, error } = await sb.from('radar_searches').upsert(d, { onConflict: 'q,loc' }).select().single();
  if (error) { toast('Enregistrement impossible : ' + error.message); return; }
  S.searches.set(data.id, data); renderSearches();
}
function renderSearches() {
  $('#slist').innerHTML = [...S.searches.values()].sort((a, b) => a.q.localeCompare(b.q)).map((s) => `<div class="srow"><span><b>${esc(s.q)}</b> <span class="muted small">· ${esc(s.loc)}</span></span><button data-dels="${esc(s.id)}">Retirer</button></div>`).join('') || '<p class="muted">Aucune recherche enregistrée.</p>';
  const src = S.run?.sources || {};
  $('#srcs').innerHTML = [['Indeed', 'Apify'], ['LinkedIn', 'Apify, annonces publiques sans connexion'], ['jobs.ch', 'Apify, avec jobup.ch']].map(([n, d]) => `<li><b>${n}</b> <span class="small muted">· ${d} · ${src[n] ? esc(src[n]) : 'pas encore lancée'}</span></li>`).join('');
  if (document.activeElement !== $('#agT')) $('#agT').value = (S.settings?.agencies || DEF_AG).join('\n');
}
$('#sF').onsubmit = (e) => { e.preventDefault(); addSearch($('#sq').value.trim(), $('#sl').value.trim()); $('#sq').value = ''; };
$('#agS').onclick = async () => {
  const list = $('#agT').value.split('\n').map((s) => s.trim()).filter(Boolean);
  S.settings = { id: 1, agencies: list };
  const { error } = await sb.from('radar_settings').upsert(S.settings);
  $('#agM').textContent = error ? 'Échec : ' + error.message : 'Enregistré.'; renderAll();
};

/* ---------- export CSV ---------- */
$('#expB').onclick = () => {
  const rows = [['Entreprise', 'Statut', 'Annonces', 'Annonces 3 sem.+', 'Contact', 'E-mail', 'Téléphone', 'Contact RH (annonce)', 'E-mails RH (site)', 'Site web', 'Prochaine relance', 'Notes']];
  for (const s of coStats().filter((s) => !isAg(s.name)).sort((a, b) => b.score - a.score)) { const c = co(s.key); const a = adContacts(s.key)[0]; rows.push([s.name, ST[s.st], s.n, s.old, c.contact || '', c.email || '', c.phone || '', a ? [a.name, a.email, a.phone].filter(Boolean).join(' / ') : '', (c.hr_emails || []).join(' '), c.website || '', c.next_follow || '', (c.notes || '').replace(/\n/g, ' ')]); }
  const csv = '﻿' + rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `talentflux-entreprises-${today()}.csv`; a.click();
};

/* ---------- CV ---------- */
const LIB = { pdf: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js', pdfw: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js', docx: 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js' };
const loadJs = (src) => new Promise((ok, ko) => { if (document.querySelector(`script[src="${src}"]`)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error('Bibliothèque non chargée')); document.head.appendChild(s); });
async function fileText(f) {
  const ext = f.name.split('.').pop().toLowerCase();
  if (ext === 'pdf') {
    await loadJs(LIB.pdf); window.pdfjsLib.GlobalWorkerOptions.workerSrc = LIB.pdfw;
    const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
    let t = ''; for (let i = 1; i <= Math.min(pdf.numPages, 8); i++) { const c = await (await pdf.getPage(i)).getTextContent(); t += c.items.map((x) => x.str).join(' ') + '\n'; }
    return t;
  }
  if (ext === 'docx') { await loadJs(LIB.docx); return (await window.mammoth.extractRawText({ arrayBuffer: await f.arrayBuffer() })).value; }
  if (ext === 'txt') return f.text();
  throw new Error('Format non pris en charge. Utilisez PDF ou .docx (un ancien .doc doit être réenregistré en .docx).');
}
const STOP = new Set('avec pour dans des les une sur par aux est son ses plus vous nous chez sans tout tous leur mais comme ainsi entre the and for with from that this ans experience annee annees mois'.split(' '));
// Mots trop généraux pour décider d'un rapprochement (niveau, forme, taux…).
const GENERIC = new Set('senior junior confirme confirmee experimente manager responsable chef cheffe head lead director directeur directrice specialist specialiste expert experte assistant assistante collaborateur collaboratrice employe employee officer consultant consultante developer developpeur developpeuse charge chargee adjoint adjointe stagiaire 100 80 90 60 50 cdi cdd temps plein partiel tous genres suisse romande lausanne geneve region europe emea switzerland ingenieur technique technicien technicienne projet projets project produit product methodes research recherche allemand francais anglais italien german french english italian international interne externe'.split(' '));
const SYN = { regulatory: 'reglementaire', reglementaires: 'reglementaire', affairs: 'affaires', quality: 'qualite', compliance: 'conformite', engineer: 'ingenieur', accountant: 'comptable', lawyer: 'avocat', legal: 'juridique', developer: 'developpeur', sales: 'vente', medical: 'medical', devices: 'device', dispositifs: 'device', dispositif: 'device' };
const toks = (s) => norm(s).split(/[^a-z0-9+#]+/).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => SYN[w] || w);
// Classement de secours (sans Claude) : il faut au moins la moitié des mots distinctifs de l'intitulé dans le CV.
function localRank(text, prof) {
  // Profil lu par Claude si disponible, sinon le haut du CV (titre, résumé, domaines d'expertise) : le reste du CV crée trop de faux rapprochements.
  const src = prof ? [prof.title, ...(prof.skills || []), ...(prof.searches || [])].join(' ') : text.slice(0, 1500);
  const bag = new Set(toks(src));
  return groups().filter((g) => !g.hidden && !isAg(g.company) && co(g.company_key).status !== 'cold').map((g) => {
    const tt = [...new Set(toks(g.title))].filter((w) => !GENERIC.has(w));
    const hit = tt.filter((w) => bag.has(w)).length;
    const ok = hit >= 2 || (hit === 1 && tt.length === 1 && tt[0].length >= 6);
    return { g, s: ok ? hit / tt.length : 0 };
  }).filter((x) => x.s >= 0.5).sort((a, b) => b.s - a.s).slice(0, 40);
}
async function matchCv(text, name, id, file) {
  const msg = $('#cvmsg'); let prof = null, aiErr = null;
  msg.textContent = 'Claude lit le CV…';
  try { prof = (await ai({ action: 'profile', text })).profile; } catch (e) { aiErr = e.message; }
  let cands = localRank(text, prof), matches = [];
  if (prof) {
    // Claude juge sur un panier plus large que les mots-clés : toutes les annonces de la même verticale + les candidates locales.
    const pv = prof.vertical, seen = new Set(cands.map((x) => x.g.id));
    for (const g of groups()) if (!seen.has(g.id) && pv && verts(g.title).includes(pv) && !g.hidden && !isAg(g.company) && co(g.company_key).status !== 'cold') { cands.push({ g, s: 0 }); seen.add(g.id); }
    cands = cands.slice(0, 60);
    if (cands.length) {
      msg.textContent = 'Claude compare le profil aux annonces…';
      try { const r = await ai({ action: 'rank', profile: prof, candidates: cands.map((x) => ({ id: x.g.id, title: x.g.title, company: x.g.company, location: x.g.location })) }); if (Array.isArray(r.matches)) matches = r.matches.filter((m) => S.jobs.has(m.id) && Number(m.score) >= 50).slice(0, 15); }
      catch (e) { aiErr = e.message; }
    }
  }
  if (!prof || aiErr) matches = cands.slice(0, 15).map((x) => ({ id: x.g.id, score: Math.round(x.s * 100), why: 'Rapprochement par mots-clés (approximatif).' }));
  const searches = (prof?.searches?.length ? prof.searches : prof?.title ? [prof.title] : []).slice(0, 6);
  const doc = { name: prof?.name || name.replace(/\.[^.]+$/, ''), file: name, profile: prof ? { ...prof, searches } : (aiErr ? { error: aiErr } : null), matches, text: text.slice(0, 6000), matched_at: new Date().toISOString() };
  // Garde le CV TalentFlux, ses traductions et le suivi lors d'un nouveau matching.
  const prev = id ? (S.cvs.get(id)?.profile || {}) : {};
  const keep = Object.fromEntries(Object.entries(prev).filter(([k]) => /^tfcv|^tfaccent$|^track$/.test(k)));
  doc.profile = { ...(doc.profile || {}), ...keep };
  if (!doc.profile.track) doc.profile.track = newTrack(prof, text, name);
  const q = id ? sb.from('radar_cvs').update(doc).eq('id', id).select().single() : sb.from('radar_cvs').insert(doc).select().single();
  const { data, error } = await q;
  if (error) { msg.textContent = 'Enregistrement impossible : ' + error.message; return; }
  S.cvs.set(data.id, data); cvSel = data.id; renderCvList();
  if (file) await storeCv(data.id, file);
  msg.textContent = aiErr ? 'Claude n\'a pas pu analyser ce CV (' + aiErr + '). Résultat approximatif par mots-clés.' : matches.length ? `${matches.length} annonces correspondantes.` : 'Aucune annonce pertinente dans la base pour ce profil. Lancez les recherches suggérées ci-dessous.';
}
// Lance les recherches suggérées pour un candidat, les ajoute à la mise à jour quotidienne, puis relance le matching.
async function searchForCv(id) {
  const c = S.cvs.get(id); const list = c?.profile?.searches || []; if (!list.length) return;
  const msg = $('#cvmsg'); let found = 0, added = 0, fails = 0;
  for (const [i, q] of list.entries()) {
    msg.textContent = `Recherche ${i + 1}/${list.length} : « ${q} »…`;
    try {
      const { data, error } = await sb.functions.invoke(FN_SEARCH, { body: { q, loc: 'Suisse romande' } });
      if (error || data?.error) throw new Error(data?.error || error.message);
      found += data.found; added += data.added;
    } catch { fails++; }
    await addSearch(q, 'Suisse romande');
  }
  await loadJobs(); renderAll();
  msg.textContent = `${added} nouvelles annonces (${found} trouvées)${fails ? `, ${fails} recherche(s) en échec` : ''}. Recherches ajoutées à la mise à jour quotidienne. Nouveau matching…`;
  await matchCv(c.text || '', c.file || c.name, id);
}
async function onCv(f) {
  if (!f) return; $('#cvmsg').textContent = 'Lecture du fichier…';
  try { const t = await fileText(f); if (t.trim().length < 80) throw new Error('Texte illisible : le PDF est peut-être une image scannée.'); await matchCv(t, f.name, null, f); }
  catch (e) { $('#cvmsg').textContent = e.message || String(e); }
}
$('#cvin').onchange = async (e) => { await onCv(e.target.files[0]); e.target.value = ''; };
const dz = $('#drop'); dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('over'); onCv(e.dataTransfer.files[0]); };
function renderCvList() {
  $('#cvlist').innerHTML = [...S.cvs.values()].sort((a, b) => (b.created_at || '').localeCompare(a.created_at || '')).map((c) => `<button data-cv="${esc(c.id)}" aria-pressed="${c.id === cvSel}"><b>${esc(c.name)}</b><br><span class="small muted">${esc(c.profile?.title || c.file)} · ${(c.matches || []).length} annonces</span></button>`).join('') || '<p class="muted small">Aucun CV importé.</p>';
  renderCv();
}
function renderCv() {
  const c = S.cvs.get(cvSel);
  if (!c) { $('#cvdetail').innerHTML = '<p class="muted">Choisissez un candidat ou déposez un CV.</p>'; return; }
  const p = c.profile || {}, ms = (c.matches || []).map((m) => ({ ...m, j: S.jobs.get(m.id) })).filter((m) => m.j);
  $('#cvdetail').innerHTML = `<div class="prof"><h3><span class="cref">${esc(refOf(c))}</span> ${esc(realName(c))} <button data-cand="${esc(c.id)}" data-openCand="1" style="font-size:13px">Fiche de suivi</button></h3><p style="margin:4px 0">${esc(p.title || '')}${p.seniority ? ' · ' + esc(p.seniority) : ''}${p.years ? ' · ' + esc(p.years) + ' ans' : ''}${p.location ? ' · ' + esc(p.location) : ''}</p>${p.summary ? `<p class="small" style="margin:6px 0">${esc(p.summary)}</p>` : ''}<div class="chips">${(p.skills || []).map((s) => `<span class="chip">${esc(s)}</span>`).join('')}${(p.languages || []).map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
<div class="bar" style="margin:10px 0 0"><button class="pri" data-tfcv="${esc(c.id)}">${p.tfcv ? 'Ouvrir le CV TalentFlux' : 'Créer le CV TalentFlux'}</button>${p.tfcv ? `<button data-tfcvnew="${esc(c.id)}">Régénérer</button>` : ''}${p.tfcv ? cvLangs(c).map((l) => `<button data-tflang="${l}" data-cvid="${esc(c.id)}">${p['tfcv_' + l] ? 'CV en ' : 'Traduire en '}${LANG_NAMES[l]}</button>`).join('') : ''}<select id="tfacc" aria-label="Couleur du CV">${Object.keys(ACCENTS).map((k) => `<option${k === (p.tfaccent || 'bleu') ? ' selected' : ''}>${k}</option>`).join('')}</select><button data-rematch="${esc(c.id)}">Relancer le matching</button><button data-delcv="${esc(c.id)}">Supprimer ce CV</button><span class="small muted">Matching du ${frD((c.matched_at || '').slice(0, 10))}</span></div></div>
${p.error ? `<p class="small" style="color:var(--hot)">Claude n'a pas pu lire ce CV (${esc(p.error)}). Vérifiez que la fonction « ai » est déployée dans Supabase, puis relancez le matching.</p>` : ''}
${(p.searches || []).length ? `<div class="prof"><b>Recherches suggérées pour ce profil</b><div class="chips">${p.searches.map((q) => `<span class="chip">${esc(q)}</span>`).join('')}</div><div class="bar" style="margin:10px 0 0"><button class="pri" data-cvsearch="${esc(c.id)}">Chercher ces postes maintenant</button><span class="small muted">Ajoutées aussi à la mise à jour quotidienne.</span></div></div>` : ''}
${(() => { const keys = [...new Set(ms.filter((m) => Number(m.score) >= 70).map((m) => m.j.company_key))]; const todo = keys.filter((k) => !hasHr(k) && !hrNone(k) && !hrNoSite(k)); return keys.length ? `<div class="bar" id="bulkhr" style="margin:0 0 10px"><button data-bulkhr="${esc(c.id)}"${todo.length ? '' : ' disabled'}>${todo.length ? `Chercher les contacts RH des annonces ≥ 70 % (${todo.length} entreprise${todo.length > 1 ? 's' : ''})` : 'Contacts RH déjà recherchés pour les annonces ≥ 70 %'}</button></div>` : ''; })()}
<h3 style="font-size:20px">Annonces correspondantes</h3>${ms.map((m) => `<div class="m"><div class="pc">${esc(m.score)}</div><div><b>${okUrl(m.j.url) ? `<a href="${esc(m.j.url)}" target="_blank" rel="noopener">${esc(m.j.title)}</a>` : esc(m.j.title)}</b><div class="meta"><button class="co" data-co="${esc(m.j.company_key)}">${esc(m.j.company)}</button><span>${esc(m.j.location || '')}</span><span>${frD(m.j.posted_at)}</span>${co(m.j.company_key).status ? `<span class="st st-${co(m.j.company_key).status}">${esc(ST[co(m.j.company_key).status])}</span>` : ''}</div><p class="small" style="margin:4px 0">${esc(m.why)}</p><div class="bar" style="margin:6px 0 0">${ctcLine(m.j.company_key, m.j)}</div><button data-pitchc="${esc(m.j.company_key)}">E-mail : présenter ce candidat</button>${subOf(c).some((x) => x.job_id === m.j.id) ? ' <span class="cst cst-envoye">Déjà soumis</span>' : ` <button data-markSub="${esc(m.j.id)}" data-cand="${esc(c.id)}">Marquer comme soumis</button>`}</div></div>`).join('') || '<p class="muted">Aucune annonce pertinente pour l\'instant.</p>'}`;
}

/* ---------- CV au format TalentFlux ---------- */
// Affiche le CV comme un vrai document (adresse blob:), et non écrit dans un onglet vide :
// Safari imprime une page blanche pour un document écrit avec document.write.
function showHtml(w, html, label) {
  const u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
  setTimeout(() => URL.revokeObjectURL(u), 10 * 60 * 1000);
  if (w && !w.closed) { w.location.replace(u); return true; }
  $('#cvmsg').innerHTML = `Fenêtre bloquée par le navigateur : <a href="${u}" target="_blank" rel="noopener">ouvrir ${esc(label)}</a>`;
  return false;
}
const LANG_NAMES = { en: 'anglais', de: 'allemand', it: 'italien' };
// Langues (hors français) que le candidat parle, d'après son profil ou son CV TalentFlux.
function cvLangs(c) {
  const p = c?.profile || {};
  const txt = norm([...(p.languages || []), ...((p.tfcv?.languages || []).map((l) => l.lang))].join(' | '));
  const out = [];
  if (/angl|english|englisch|inglese/.test(txt)) out.push('en');
  if (/allem|german|deutsch|tedesco/.test(txt)) out.push('de');
  if (/ital/.test(txt)) out.push('it');
  return out;
}
async function openTfcvLang(id, lang, force) {
  const c = S.cvs.get(id); if (!c?.profile?.tfcv) return;
  const key = 'tfcv_' + lang, accent = $('#tfacc')?.value || c.profile.tfaccent || 'bleu';
  const w = window.open('', '_blank');
  if (w) w.document.write(`<p style="font:16px system-ui;padding:40px">Claude traduit le CV en ${LANG_NAMES[lang]}… (30 à 60 secondes)</p>`);
  try {
    let cv = c.profile[key];
    if (!cv || force) {
      $('#cvmsg').textContent = `Traduction du CV en ${LANG_NAMES[lang]}…`;
      cv = (await ai({ action: 'tfcv_tr', cv: c.profile.tfcv, lang })).cv;
      const profile = { ...c.profile, [key]: cv };
      await sb.from('radar_cvs').update({ profile }).eq('id', id);
      S.cvs.set(id, { ...c, profile }); renderCv();
    }
    if (!showHtml(w, tfcvHtml(cv, { letter: cvLetter(id), accent, lang }), `le CV (${LANG_NAMES[lang]})`)) return;
    $('#cvmsg').textContent = `CV en ${LANG_NAMES[lang]} ouvert dans un nouvel onglet. Relisez-le avant envoi.`;
  } catch (e) { if (w) w.close(); $('#cvmsg').textContent = 'Traduction impossible : ' + e.message; }
}

// Lettre du candidat : ordre d'import (le premier CV = A).
// Lettre du candidat : code fixe enregistré dans sa fiche de suivi (A, B, C…, puis AA, AB…).
const cvLetter = (id) => refOf(S.cvs.get(id));
async function openTfcv(id, force) {
  const c = S.cvs.get(id); if (!c) return;
  const accent = $('#tfacc')?.value || c.profile?.tfaccent || 'bleu';
  const w = window.open('', '_blank'); // ouvert tout de suite pour ne pas être bloqué par le navigateur
  if (w) w.document.write('<p style="font:16px system-ui;padding:40px">Claude prépare le CV au format TalentFlux… (30 à 60 secondes)</p>');
  let cv = c.profile?.tfcv;
  try {
    if (!cv || force) {
      $('#cvmsg').textContent = 'Claude prépare le CV au format TalentFlux…';
      if (!c.text) throw new Error('texte du CV introuvable : réimportez le fichier');
      cv = (await ai({ action: 'tfcv', text: c.text })).cv;
    }
    const profile = { ...(c.profile || {}), tfcv: cv, tfaccent: accent };
    if (force) for (const l of Object.keys(LANG_NAMES)) delete profile['tfcv_' + l]; // traductions à refaire après une nouvelle version
    await sb.from('radar_cvs').update({ profile }).eq('id', id);
    S.cvs.set(id, { ...c, profile }); renderCv();
    if (!showHtml(w, tfcvHtml(cv, { letter: cvLetter(id), accent }), 'le CV TalentFlux')) return;
    $('#cvmsg').textContent = 'CV TalentFlux ouvert dans un nouvel onglet. Relisez-le avant envoi.';
  } catch (e) {
    if (w) w.close();
    $('#cvmsg').textContent = 'Création du CV impossible : ' + e.message;
  }
}

/* ---------- Sourcing LinkedIn (X-ray Google via Apify) ---------- */
const PST = { nouveau: 'Nouveau', contacte: 'Contacté·e', interesse: 'Intéressé·e', presente: 'Présenté·e au client', pas_interesse: 'Pas intéressé·e' };
let srcJob = null;
const jobBrief = (j) => ({ title: j.title, company: j.company, location: j.location, description: j.description || '' });
function fillSrcJobs() {
  const q = norm($('#sjq').value);
  const list = groups().filter((g) => !g.hidden && !isAg(g.company) && (!q || norm(g.title + ' ' + g.company + ' ' + (g.location || '')).includes(q)))
    .sort((a, b) => (b.first_seen || '').localeCompare(a.first_seen || '')).slice(0, 300);
  if (srcJob && !list.some((g) => g.id === srcJob) && S.jobs.get(srcJob)) list.unshift(S.jobs.get(srcJob));
  $('#sjob').innerHTML = '<option value="">Choisir une annonce…</option>' + list.map((g) => `<option value="${esc(g.id)}"${g.id === srcJob ? ' selected' : ''}>${esc(g.title)} — ${esc(g.company)}${g.location ? ' (' + esc(g.location) + ')' : ''}</option>`).join('');
}
function renderPros() {
  const f = $('#sfst').value, all = $('#sall').checked;
  const list = [...S.pros.values()].filter((p) => (all || !srcJob || p.job_id === srcJob) && (!f || p.status === f)).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  $('#scount').textContent = S.prosErr ? 'Table des profils absente : exécutez radar-sourcing.sql dans Supabase.' : `${list.length} profil${list.length > 1 ? 's' : ''}`;
  $('#plist').innerHTML = list.map((p) => `<div class="pro"><div class="pc">${p.score ?? '–'}</div><div>
<b>${okUrl(p.url) ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name || 'Profil LinkedIn')}</a>` : esc(p.name)}</b>
<div class="small">${esc(p.headline || '')}</div>
${p.snippet ? `<div class="small muted" style="margin-top:2px">${esc(p.snippet)}</div>` : ''}
${p.why ? `<div class="small" style="margin-top:4px">${esc(p.why)}</div>` : ''}
${all || !srcJob ? `<div class="small muted">Pour : ${esc(p.job_title || '')} — ${esc(p.company || '')}</div>` : ''}
</div><div class="acts"><select data-pst="${esc(p.id)}" aria-label="Statut du profil">${Object.entries(PST).map(([v, l]) => `<option value="${v}"${v === p.status ? ' selected' : ''}>${l}</option>`).join('')}</select><button data-papp="${esc(p.id)}">Message d'approche</button><button data-pdel="${esc(p.id)}" aria-label="Retirer ce profil">Retirer</button></div></div>`).join('') || `<p class="empty">${srcJob ? 'Aucun profil pour ce poste. Préparez puis lancez la recherche ci-dessus.' : 'Choisissez une annonce pour commencer.'}</p>`;
}
function openSourcing(jobId) { srcJob = jobId; $('#sjq').value = ''; $('#sqbox').classList.add('hide'); $('#smsg').textContent = ''; location.hash = '#sourcing'; fillSrcJobs(); renderPros(); }
// Offre collée ou déposée (PDF / Word) : Claude en tire poste, entreprise et lieu, puis elle est enregistrée comme « Mandat ».
$('#sjf').onchange = async (e) => {
  const f = e.target.files[0]; if (!f) return;
  $('#sumsg').textContent = 'Lecture du fichier…';
  try { $('#sjt').value = (await fileText(f)).trim(); $('#sumsg').textContent = `Texte extrait de ${f.name}. Vérifiez-le, puis cliquez sur « Utiliser cette offre ».`; }
  catch (err) { $('#sumsg').textContent = err.message; }
  e.target.value = '';
};
$('#suse').onclick = async () => {
  const text = $('#sjt').value.trim();
  if (text.length < 60) { $('#sumsg').textContent = 'Collez le texte de l\'offre (au moins quelques lignes) ou déposez son fichier.'; return; }
  const b = $('#suse'); b.disabled = true; $('#sumsg').textContent = 'Claude lit l\'offre…';
  try {
    const r = await ai({ action: 'pitch', prompt: `Lis cette offre d'emploi ou ce mandat de recrutement et réponds uniquement en JSON strict, sans texte autour : {"title":"intitulé du poste","company":"entreprise qui recrute, ou « Client confidentiel » si elle n'est pas nommée","location":"ville, canton (ex. Lausanne, VD) ou null"}\n\n${text.slice(0, 8000)}` });
    const m = String(r.text || '').match(/\{[\s\S]*\}/); const x = m ? JSON.parse(m[0]) : {};
    if (!x.title) throw new Error('intitulé du poste introuvable dans le texte');
    const company = x.company || 'Client confidentiel';
    const job = { id: 'm' + hash(text.slice(0, 3000)), title: String(x.title).slice(0, 200), company, company_key: ckeyOf(company), location: x.location || null, canton: (String(x.location || '').match(/\b(VD|GE|FR|VS|NE|JU|BE|ZH|BS|TI)\b/) || [])[1] || null, source: 'Mandat', url: null, posted_at: today(), first_seen: today(), last_seen: today(), description: text.slice(0, 4000), queries: ['mandat'] };
    const { error } = await sb.from('radar_jobs').upsert(job, { onConflict: 'id' });
    if (error) throw new Error(error.message);
    S.jobs.set(job.id, { hidden: false, ...(S.jobs.get(job.id) || {}), ...job });
    $('#sumsg').textContent = `Offre enregistrée : ${job.title} — ${company}. Préparation de la recherche…`;
    $('#sman').open = false; srcJob = job.id; fillSrcJobs(); renderPros(); renderJobs();
    $('#sprep').click();
  } catch (err) { $('#sumsg').textContent = 'Lecture impossible : ' + err.message; }
  b.disabled = false;
};
$('#sjq').oninput = fillSrcJobs;
$('#sjob').onchange = (e) => { srcJob = e.target.value || null; $('#sqbox').classList.add('hide'); $('#smsg').textContent = ''; renderPros(); };
$('#sfst').onchange = renderPros; $('#sall').onchange = renderPros;
$('#sprep').onclick = async () => {
  const j = S.jobs.get(srcJob); if (!j) { $('#smsg').textContent = 'Choisissez d\'abord une annonce.'; return; }
  const b = $('#sprep'); b.disabled = true; $('#smsg').textContent = 'Claude prépare les requêtes…';
  try {
    const r = await ai({ action: 'xray', job: jobBrief(j) });
    $('#sqt').value = (r.queries || []).join('\n'); $('#sqbox').classList.remove('hide');
    $('#smsg').textContent = [(r.titles || []).length ? 'Intitulés visés : ' + r.titles.join(', ') : '', (r.skills || []).length ? 'Compétences : ' + r.skills.join(', ') : ''].filter(Boolean).join(' · ');
  } catch (e) { $('#smsg').textContent = 'Préparation impossible : ' + e.message; }
  b.disabled = false;
};
$('#sgo').onclick = async () => {
  const j = S.jobs.get(srcJob); if (!j) return;
  const queries = $('#sqt').value.split('\n').map((x) => x.trim()).filter(Boolean);
  if (!queries.length) { $('#smsg').textContent = 'Ajoutez au moins une requête.'; return; }
  const b = $('#sgo'); b.disabled = true;
  const nP = Number($('#spages').value);
  const pg = progress($('#sprog'), 60 * nP + 20, 'Recherche Google des profils (environ 1 min par page)…');
  const call = async (body) => {
    const { data, error } = await sb.functions.invoke(FN_SEARCH, { body });
    if (error || data?.error) throw new Error(data?.error || (await error.context?.json?.().catch(() => null))?.error || error.message);
    return data;
  };
  try {
    const { runId } = await call({ action: 'sourcing', queries, pages: nP });
    const t0 = Date.now(); let data;
    for (;;) {
      await new Promise((r) => setTimeout(r, 6000));
      const late = Date.now() - t0 > 9 * 60000; // au-delà de 9 min, on prend ce qui est déjà trouvé
      data = await call({ action: 'sourcing_poll', runId, partial: late });
      if (data.done || late) break;
      const m = Math.round((Date.now() - t0) / 1000);
      pg.set(null, `Recherche Google des profils… ${Math.floor(m / 60)} min ${String(m % 60).padStart(2, '0')} s`);
    }
    const people = (data.people || []).map((p) => ({ ...p, id: 'p' + hash(p.slug.toLowerCase() + '|' + srcJob) }));
    if (!people.length) { pg.done(); $('#sprog').innerHTML = ''; $('#smsg').textContent = 'Aucun profil trouvé. Élargissez les requêtes (moins de mots-clés, zone plus large).'; b.disabled = false; return; }
    pg.set(80, `${people.length} profils trouvés, Claude les note…`);
    let ranks = [];
    try { ranks = (await ai({ action: 'rank_people', job: jobBrief(j), people: people.map(({ id, name, headline, snippet }) => ({ id, name, headline, snippet })) })).ranks || []; } catch { /* profils gardés sans note */ }
    const rk = new Map(ranks.map((r) => [r.id, r]));
    const rows = people.map((p) => ({ id: p.id, job_id: srcJob, job_title: j.title, company: j.company, name: p.name || null, headline: p.headline || null, url: p.url, snippet: p.snippet || null, score: rk.has(p.id) ? Math.round(Number(rk.get(p.id).score)) : null, why: rk.get(p.id)?.why || null, updated_at: new Date().toISOString() }));
    const { error: e2 } = await sb.from('radar_prospects').upsert(rows, { onConflict: 'id' });
    if (e2) throw new Error(/radar_prospects/.test(e2.message) ? 'table des profils absente : exécutez radar-sourcing.sql dans Supabase' : e2.message);
    for (const r of rows) S.pros.set(r.id, { status: 'nouveau', ...(S.pros.get(r.id) || {}), ...r });
    S.prosErr = false; pg.done(); $('#sprog').innerHTML = '';
    const good = rows.filter((r) => (r.score ?? 0) >= 70).length;
    $('#smsg').textContent = `${rows.length} profils enregistrés, dont ${good} à 70 et plus.`;
    renderPros();
  } catch (e) { pg.done(); $('#sprog').innerHTML = ''; $('#smsg').textContent = 'Recherche impossible : ' + e.message; }
  b.disabled = false;
};
// Message d'approche LinkedIn (FR/EN), sans nommer le client.
function approach(id) {
  const p = S.pros.get(id); if (!p) return;
  const j = S.jobs.get(p.job_id) || { title: p.job_title, company: p.company, location: '' };
  const first = String(p.name || '').split(/\s+/)[0] || '';
  const lang0 = getLang();
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">Message pour ${esc(p.name || 'ce profil')}</h2>
<div class="bar" style="margin:10px 0 4px"><label class="small" for="alang">Langue</label><select id="alang"><option value="fr"${lang0 === 'fr' ? ' selected' : ''}>Français</option><option value="en"${lang0 === 'en' ? ' selected' : ''}>English</option></select><button id="aregen">Régénérer</button></div>
<p class="muted small" id="am"></p><textarea id="at" style="min-height:240px"></textarea>
<div class="bar" style="margin-top:8px"><button id="ac" class="pri">Copier</button>${okUrl(p.url) ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">Ouvrir le profil LinkedIn</a>` : ''}<span class="small muted" id="alen"></span></div>`);
  $('#ac').onclick = async () => { try { await navigator.clipboard.writeText($('#at').value); $('#ac').textContent = 'Copié'; } catch { $('#at').select(); } };
  $('#at').oninput = () => { $('#alen').textContent = $('#at').value.length + ' caractères'; };
  let run = 0;
  const gen = async (lang) => {
    const my = ++run; try { localStorage.setItem('tf_lang', lang); } catch {}
    const en = lang === 'en'; $('#am').textContent = en ? 'Claude is writing…' : 'Claude rédige…'; $('#at').value = '';
    const prompt = en
      ? `Write a LinkedIn approach message in English (max 600 characters, professional and warm, no emoji) to ${first || 'this person'}, whose current headline is: "${p.headline || ''}". Present a confidential opportunity: ${j.title}${j.location ? ', ' + j.location : ''}. Do NOT name the hiring company (${j.company}); describe it only by sector and size. Refer briefly to their background, suggest a short call. Sign: Noura Schärer, TalentFlux (recruitment & executive search, French-speaking Switzerland). Reply with the message only.`
      : `Écris un message d'approche LinkedIn en français (600 caractères maximum, vouvoiement, ton professionnel et chaleureux, aucun emoji) à ${first || 'cette personne'}, dont le titre actuel est : « ${p.headline || ''} ». Présente une opportunité confidentielle : ${j.title}${j.location ? ', ' + j.location : ''}. Ne nomme PAS l'entreprise qui recrute (${j.company}) ; décris-la seulement par son secteur et sa taille. Fais un lien bref avec son parcours et propose un court échange. Signature : Noura Schärer, TalentFlux (recrutement et chasse de têtes en Suisse romande). Réponds uniquement avec le message.`;
    try { const r = await ai({ action: 'pitch', prompt }); if (my !== run) return; if (!r.text?.trim()) throw new Error('réponse vide'); $('#at').value = r.text; $('#alen').textContent = r.text.length + ' caractères'; $('#am').textContent = en ? 'Review before sending.' : 'Relisez avant envoi.'; }
    catch (e) { if (my === run) $('#am').textContent = 'Rédaction impossible : ' + e.message; }
  };
  $('#alang').onchange = (e) => gen(e.target.value); $('#aregen').onclick = () => gen($('#alang').value);
  gen(lang0);
}

/* ---------- événements ---------- */
document.addEventListener('click', async (e) => {
  const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (d.co) openCo(d.co);
  else if (d.close !== undefined) closeDr();
  else if (d.pitch) pitch(d.pitch);
  else if (d.pitchc) { const p = S.cvs.get(cvSel)?.profile || {}; pitch(d.pitchc, `${p.title || ''}, ${p.seniority || ''}, ${p.years || '?'} ans d'expérience, ${p.location || ''}. ${p.summary || ''} Compétences : ${(p.skills || []).slice(0, 8).join(', ')}.`); }
  else if (d.setst !== undefined) { const k = $('#dr').dataset.k; await setStatus(k, d.setst); openCo(k); }
  else if (d.hide) { const j = S.jobs.get(d.hide); if (j) { j.hidden = true; renderAll(); await sb.from('radar_jobs').update({ hidden: true }).eq('id', d.hide); } }
  else if (d.dels) { S.searches.delete(d.dels); renderSearches(); await sb.from('radar_searches').delete().eq('id', d.dels); }
  else if (d.cv) { cvSel = d.cv; renderCvList(); if (d.gocv) { closeDr(); location.hash = '#candidats'; } }
  else if (d.viewcv) viewCv(d.viewcv);
  else if (d.mand) openMand(d.mand);
  else if (d.mkmand) newMand({ job_id: d.mkmand });
  else if (d.msrc) { const m = S.mands.get(d.msrc); if (m?.job_id) { closeDr(); openSourcing(m.job_id); } }
  else if (d.mlink) { await addSub(d.mlink, { mandate_id: d.mandid, status: 'shortlist' }, false); }
  else if (d.opencand !== undefined) openCand(d.cand);
  else if (d.marksub) await addSub(d.cand, { job_id: d.marksub }, true);
  else if (d.delsub) { const c = S.cvs.get(d.cand); await saveTrack(d.cand, { subs: subOf(c).filter((x) => x.id !== d.delsub) }); reopen(d.cand); }
  else if (d.hrcontact) {
    const k = d.hrcontact, host = d.quick ? (t.closest('[data-hrbox]') || t.parentElement) : $('#hrm');
    t.disabled = true; const pg = progress(host, 100, 'Recherche du contact RH… (1 à 2 min)');
    try { const r = await findHr(k); pg.done(); if (!d.quick) openCo(k); else { renderCos(); if (location.hash === '#candidats') renderCv(); } if (r.none && !d.quick) $('#hrm').textContent = 'Pas de contact trouvé.'; }
    catch (err) { pg.done(); host.innerHTML = `<span class="small" style="color:var(--hot)">Contact RH : ${esc(/401|token/i.test(err.message) ? 'clé Apify refusée, mettez à jour APIFY_TOKEN dans Supabase' : err.message)}</span>`; }
  }
  else if (d.bulkhr) {
    const cv = S.cvs.get(d.bulkhr), ms = (cv?.matches || []).filter((m) => Number(m.score) >= 70 && S.jobs.has(m.id));
    const todo = [...new Set(ms.map((m) => S.jobs.get(m.id).company_key))].filter((k) => !hasHr(k) && !hrNone(k) && !hrNoSite(k));
    if (!todo.length) return;
    const host = $('#bulkhr'); let done = 0, found = 0, fails = 0;
    const pg = progress(host, 100 * Math.ceil(todo.length / 3), `Contacts RH : 0/${todo.length} entreprises…`);
    const queue = [...todo];
    const worker = async () => { while (queue.length) { const k = queue.shift(); try { const r = await findHr(k, true); if (!r.none) found++; } catch (e) { fails++; if (/40[13]|token/i.test(e.message)) { queue.length = 0; $('#cvmsg').textContent = 'Arrêt : clé Apify refusée. Mettez à jour APIFY_TOKEN dans Supabase.'; } } done++; pg.set(Math.max(5, (100 * done) / todo.length), `Contacts RH : ${done}/${todo.length} entreprises · ${found} trouvé(s)`); } };
    await Promise.all([worker(), worker(), worker()]); // 3 recherches en parallèle
    pg.done(); renderAll();
    $('#cvmsg').textContent = `Contacts RH : ${found} trouvé(s) sur ${todo.length} entreprise(s)${fails ? `, ${fails} en erreur` : ''}. Les autres sont marquées « pas de contact trouvé ».`;
  }
  else if (d.findphone) { t.disabled = true; t.textContent = 'recherche…'; try { if (!(await findPhone(d.findphone))) { t.textContent = 'Introuvable'; } } catch (err) { t.disabled = false; t.textContent = 'Réessayer'; $('#phM').textContent = 'Recherche impossible : ' + err.message; } }
  else if (d.tfcv) openTfcv(d.tfcv, false);
  else if (d.tfcvnew) openTfcv(d.tfcvnew, true);
  else if (d.source) openSourcing(d.source);
  else if (d.papp) approach(d.papp);
  else if (d.pdel) { S.pros.delete(d.pdel); renderPros(); await sb.from('radar_prospects').delete().eq('id', d.pdel); }
  else if (d.tflang) openTfcvLang(d.cvid, d.tflang, false);
  else if (d.cvsearch) { t.disabled = true; await searchForCv(d.cvsearch); }
  else if (d.rematch) { const c = S.cvs.get(d.rematch); if (c) matchCv(c.text || '', c.file || c.name, c.id); }
  else if (d.delcv) { $('#cvmsg').textContent = ''; S.cvs.delete(d.delcv); cvSel = null; renderCvList(); await sb.from('radar_cvs').delete().eq('id', d.delcv); }
});
document.addEventListener('change', async (e) => {
  const k = e.target.dataset?.st; if (k !== undefined) setStatus(k, e.target.value);
  const sid = e.target.dataset?.substat;
  if (sid) { const id = e.target.dataset.cand, c = S.cvs.get(id); const v = e.target.value; await saveTrack(id, { subs: subOf(c).map((x) => (x.id === sid ? { ...x, status: v } : x)), ...(v === 'place' ? { status: 'place' } : ['entretien', 'offre'].includes(v) && ['actif', 'soumis'].includes(trk(c).status || 'actif') ? { status: 'entretien' } : {}) }); reopen(id); }
  const pid = e.target.dataset?.pst;
  if (pid) { const p = S.pros.get(pid); if (p) { p.status = e.target.value; renderPros(); await sb.from('radar_prospects').update({ status: p.status, updated_at: new Date().toISOString() }).eq('id', pid); } }
});
$('#ov').addEventListener('click', (e) => { if (e.target.id === 'ov') closeDr(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDr(); });
const bindF = (id, key, ev = 'input') => $(id).addEventListener(ev, (e) => { F[key] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; F.limit = 120; renderJobs(); });
bindF('#fq', 'q'); bindF('#fsrc', 'src', 'change'); bindF('#fcan', 'can', 'change'); bindF('#fvert', 'vert', 'change'); bindF('#fage', 'age', 'change'); bindF('#fst', 'st', 'change'); bindF('#fag', 'ag', 'change');
$('#moreB').onclick = () => { F.limit += 120; renderJobs(); };
$('#phB').onclick = async () => {
  const b = $('#phB'), todo = coStats().filter((x) => !isAg(x.name) && x.st !== 'cold' && !co(x.key).phone && !(co(x.key).hist || []).some((h) => /introuvable/.test(h.t))).sort((a, b2) => b2.score - a.score).slice(0, 15);
  if (!todo.length) { $('#phM').textContent = 'Toutes les entreprises prioritaires ont déjà un numéro (ou aucun n\'a été trouvé).'; return; }
  b.disabled = true; let ok = 0;
  for (const [i, x] of todo.entries()) {
    $('#phM').textContent = `Recherche ${i + 1}/${todo.length} : ${x.name}…`;
    try { if (await findPhone(x.key)) ok++; } catch (err) { $('#phM').textContent = 'Arrêt : ' + err.message; b.disabled = false; return; }
  }
  $('#phM').textContent = `${ok} numéro(s) trouvé(s) sur ${todo.length}. Vérifiez-les avant d'appeler.`; b.disabled = false;
};
$('#cq').oninput = renderCos; $('#cst').onchange = renderCos;
$('#outB').onclick = async () => { try { sessionStorage.removeItem('tf_admin'); } catch {} await sb.auth.signOut(); if (LOGIN_URL) location.href = '/admin'; else location.reload(); };

/* ---------- données & connexion ---------- */
async function all(table, order) {
  const out = []; let from = 0;
  for (;;) {
    let q = sb.from(table).select('*').range(from, from + 999);
    if (order) q = q.order(order, { ascending: false });
    const { data, error } = await q; if (error) throw error;
    out.push(...data); if (data.length < 1000) return out; from += 1000;
  }
}
async function loadJobs() { S.jobs = new Map((await all('radar_jobs', 'first_seen')).map((j) => [j.id, j])); }
async function load() {
  $('#runline').textContent = 'Chargement des annonces…';
  try {
    const [, cos, searches, cvs, settings, runs] = await Promise.all([
      loadJobs(), all('radar_companies'), all('radar_searches'), all('radar_cvs'),
      sb.from('radar_settings').select('*').eq('id', 1).maybeSingle(),
      sb.from('radar_runs').select('*').order('ran_at', { ascending: false }).limit(1),
    ]);
    S.cos = new Map(cos.map((c) => [c.key, c])); S.searches = new Map(searches.map((s) => [s.id, s])); S.cvs = new Map(cvs.map((c) => [c.id, c]));
    S.settings = settings.data || null; S.run = runs.data?.[0] || null;
    const { data: m } = await sb.from('radar_members').select('email').maybeSingle();
    if (!m) $('#runline').textContent = 'Ce compte n\'a pas accès aux données. Seul le compte propriétaire peut les voir.';
    try { S.pros = new Map((await all('radar_prospects')).map((p) => [p.id, p])); S.prosErr = false; } catch { S.prosErr = true; }
    try { S.mands = new Map((await all('radar_mandates')).map((m) => [m.id, m])); S.mandErr = false; } catch { S.mandErr = true; }
    renderAll(); if (!m) return;
    fixRefs();
  } catch (e) { $('#runline').textContent = 'Lecture impossible : ' + (e.message || e); }
}
$('#loginF').onsubmit = async (e) => {
  e.preventDefault();
  $('#lmsg2').textContent = 'Connexion…';
  const { error } = await sb.auth.signInWithPassword({ email: $('#lemail').value.trim(), password: $('#lpwd').value });
  $('#lmsg2').textContent = error ? (/invalid/i.test(error.message) ? 'E-mail ou mot de passe incorrect.' : 'Connexion impossible : ' + error.message) : '';
};
$('#forgot').onclick = async () => {
  const email = $('#lemail').value.trim();
  if (!email) { $('#lmsg2').textContent = 'Indiquez d\'abord votre e-mail.'; $('#lemail').focus(); return; }
  const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
  $('#lmsg2').textContent = error ? 'Envoi impossible : ' + error.message : 'Un lien pour choisir un nouveau mot de passe vous a été envoyé.';
};
$('#newPwdF').onsubmit = async (e) => {
  e.preventDefault();
  const { error } = await sb.auth.updateUser({ password: $('#npwd').value });
  if (error) { $('#nmsg').textContent = 'Échec : ' + error.message; return; }
  history.replaceState(null, '', location.pathname);
  $('#login').classList.add('hide'); if (!S.loaded) { S.loaded = true; load(); }
};
renderAll();
let recovery = /type=recovery/.test(location.hash);
sb.auth.onAuthStateChange((ev, session) => {
  if (!session && LOGIN_URL && ev === 'SIGNED_OUT') return;
  if (ev === 'PASSWORD_RECOVERY') recovery = true;
  if (session && recovery) { $('#login').classList.remove('hide'); $('#loginF').classList.add('hide'); $('#newPwdF').classList.remove('hide'); $('#npwd').focus(); return; }
  if (!session && LOGIN_URL && ev === 'INITIAL_SESSION') { location.replace(LOGIN_URL); return; }
  $('#login').classList.toggle('hide', !!session || !!LOGIN_URL);
  if (session && !S.loaded) { S.loaded = true; load(); }
});


/* ---------- suivi des candidats ---------- */
// Le suivi est rangé dans la fiche du CV (profile.track) : code fixe, nom réel, coordonnées, verticale, statut, notes et soumissions.
function nextRef(extra = new Set()) { const u = usedRefs(); for (let i = 0; ; i++) { const r = refCode(i); if (!u.has(r) && !extra.has(r)) return r; } }
function refOf(c) {
  if (!c) return 'A';
  if (trk(c).ref) return trk(c).ref;
  // Pas encore de code : même lettre qu'avant (ordre d'import), si elle est libre.
  const i = [...S.cvs.values()].sort((a, b) => (a.created_at || '').localeCompare(b.created_at || '')).findIndex((x) => x.id === c.id);
  const r = refCode(Math.max(0, i)); return usedRefs().has(r) ? nextRef() : r;
}
function newTrack(prof, text, file) {
  const t = String(text || '');
  const email = (t.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [])[0] || '';
  const phone = (t.match(/(?:\+41|0041|0)\s?\(?\d{2}\)?[\s.]?\d{3}[\s.]?\d{2}[\s.]?\d{2}/) || [])[0] || '';
  return { ref: nextRef(), real_name: prof?.name || String(file || '').replace(/\.[^.]+$/, ''), email, phone, vertical: prof?.vertical || verts(prof?.title || '')[0] || '', status: 'actif', subs: [], created: today() };
}
// Donne un code fixe aux CV importés avant le suivi (même lettre qu'avant quand c'est possible).
async function fixRefs() {
  const todo = [...S.cvs.values()].filter((c) => !trk(c).ref).sort((a, b) => (a.created_at || '').localeCompare(b.created_at || ''));
  for (const c of todo) {
    const track = { ...newTrack(c.profile, c.text, c.file || c.name), ...trk(c), ref: refOf(c), real_name: trk(c).real_name || c.profile?.name || c.name };
    const profile = { ...(c.profile || {}), track };
    const { error } = await sb.from('radar_cvs').update({ profile }).eq('id', c.id);
    if (!error) S.cvs.set(c.id, { ...c, profile });
  }
  if (todo.length) { renderSuivi(); renderCvList(); }
}
async function saveTrack(id, patch) {
  const c = S.cvs.get(id); if (!c) return false;
  const profile = { ...(c.profile || {}), track: { ...trk(c), ref: refOf(c), ...patch, updated: new Date().toISOString() } };
  const { error } = await sb.from('radar_cvs').update({ profile }).eq('id', id);
  if (error) { alert('Enregistrement impossible : ' + error.message); return false; }
  S.cvs.set(id, { ...c, profile }); renderSuivi(); renderMands(); if (cvSel === id) renderCv();
  return true;
}
function subLabel(x) { const j = x.job_id ? S.jobs.get(x.job_id) : null; return { title: x.title || j?.title || 'Poste', company: x.company || j?.company || '', key: x.company_key || j?.company_key || '', url: x.url || j?.url || '' }; }
function renderSuivi() {
  if (!$('#stab')) return;
  const sv = $('#svert'), ss = $('#sst');
  if (sv.options.length < 2) sv.innerHTML = '<option value="">Toutes les verticales</option>' + VERT_NAMES.map((v) => `<option>${esc(v)}</option>`).join('');
  if (ss.options.length < 2) ss.innerHTML = '<option value="">Tous (hors archivés)</option>' + Object.entries(CST).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  const all = [...S.cvs.values()], q = norm($('#sq').value), fv = sv.value, fs = ss.value;
  const subsAll = all.flatMap(subOf);
  $('#skpi').innerHTML = `<div><b>${all.filter((c) => (trk(c).status || 'actif') !== 'archive').length}</b><span>candidats suivis</span></div><div><b>${subsAll.filter((x) => x.status !== 'shortlist').length}</b><span>soumissions</span></div><div><b>${subsAll.filter((x) => ['entretien', 'offre'].includes(x.status)).length}</b><span>entretiens et offres en cours</span></div><div><b>${subsAll.filter((x) => x.status === 'place').length}</b><span>placements</span></div>`;
  const rows = all.filter((c) => {
    const st = trk(c).status || 'actif';
    if (fs ? st !== fs : st === 'archive') return false;
    if (fv && vertOf(c) !== fv) return false;
    if (q && !norm([refOf(c), realName(c), titleOf(c), vertOf(c), trk(c).email, ...subOf(c).map((x) => { const l = subLabel(x); return l.title + ' ' + l.company; })].join(' ')).includes(q)) return false;
    return true;
  }).sort((a, b) => lastAct(b).localeCompare(lastAct(a)));
  $('#stab tbody').innerHTML = rows.map((c) => {
    const subs = subOf(c), st = trk(c).status || 'actif', last = [...subs].sort((a, b) => (b.date || '').localeCompare(a.date || ''))[0];
    const ll = last ? subLabel(last) : null;
    return `<tr><td><span class="cref">${esc(refOf(c))}</span></td><td><button class="co" data-cand="${esc(c.id)}" data-opencand="1">${esc(realName(c))}</button> ${cvBtn(c)}${trk(c).phone ? `<br><span class="small muted tel">${esc(trk(c).phone)}</span>` : ''}</td><td>${esc(vertOf(c))}</td><td class="small">${esc(titleOf(c))}</td><td><span class="cst cst-${st}">${esc(CST[st] || st)}</span></td><td>${subs.length}${ll ? `<br><span class="small muted">${esc(ll.company)} · <span class="cst cst-${last.status}">${esc(SUBST[last.status] || '')}</span></span>` : ''}</td><td class="small">${frD(lastAct(c))}</td></tr>`;
  }).join('') || '<tr><td colspan="7" class="muted">Aucun candidat. Importez un CV dans « Candidats (CV) » ou cliquez sur « Ajouter un candidat ».</td></tr>';
}
function jobOptions(c) {
  const ms = new Map((c?.matches || []).map((m) => [m.id, m.score]));
  const mj = new Set([...S.mands.values()].filter((m) => !['pourvu', 'perdu', 'annule'].includes(m.status)).map((m) => m.job_id));
  const list = groups().filter((g) => !g.hidden).sort((a, b) => (mj.has(b.id) - mj.has(a.id)) || (ms.get(b.id) || 0) - (ms.get(a.id) || 0) || (b.first_seen || '').localeCompare(a.first_seen || '')).slice(0, 400);
  return '<option value="">Choisir un mandat ou une annonce du Radar…</option>' + list.map((g) => `<option value="${esc(g.id)}">${mj.has(g.id) ? 'MANDAT · ' : ''}${ms.has(g.id) ? ms.get(g.id) + ' % · ' : ''}${esc(g.title)} — ${esc(g.company)}</option>`).join('');
}
function openCand(id) {
  const c = S.cvs.get(id); if (!c) return;
  const t = trk(c), st = t.status || 'actif', subs = [...subOf(c)].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT"><span class="cref">${esc(refOf(c))}</span> ${esc(realName(c))}</h2>
<p class="muted small">Sur le CV anonymisé : « Candidat ${esc(refOf(c))}${vertOf(c) ? ' — ' + esc(vertOf(c)) : ''} »${c.file ? ' · fichier : ' + esc(c.file) : ''}</p>
<div class="bar" style="margin:8px 0 6px">${trk(c).file_path || c.text ? `<button class="pri" data-viewcv="${esc(c.id)}">Voir le CV${trk(c).file_path ? '' : ' (texte)'}</button>` : ''}${c.text ? `<button data-tfcv="${esc(c.id)}">${c.profile?.tfcv ? 'CV anonymisé' : 'Créer le CV anonymisé'}</button><button data-cv="${esc(c.id)}" data-gocv="1">Profil et matching</button>` : ''}<label class="btn" style="cursor:pointer">${trk(c).file_path ? 'Remplacer le CV' : 'Joindre le CV'}<input type="file" id="cvAttach" accept=".pdf,.docx,.txt" class="hide"></label></div>
<p class="small muted" id="cvAttM" style="margin:0 0 10px">${trk(c).file_path ? 'Fichier : ' + esc(trk(c).file_name || '') : c.text ? 'Seul le texte du CV a été gardé à l\'import : joignez le fichier original pour le revoir tel quel.' : 'Aucun CV : joignez-le pour l\'analyse, le matching et le CV anonymisé.'}</p>
${c.profile?.summary || c.profile?.skills?.length ? `<div class="small" style="background:light-dark(#f4f5fa,#171a2b);border-radius:8px;padding:10px 12px;margin:0 0 12px">${c.profile.summary ? `<p style="margin:0 0 6px">${esc(c.profile.summary)}</p>` : ''}<p class="muted" style="margin:0">${[c.profile.seniority, c.profile.years ? c.profile.years + ' ans d\'expérience' : '', c.profile.location, (c.profile.languages || []).join(', ')].filter(Boolean).map(esc).join(' · ')}</p>${c.profile.skills?.length ? `<p style="margin:6px 0 0">${c.profile.skills.slice(0, 12).map(esc).join(' · ')}</p>` : ''}</div>` : ''}
<form id="candF"><div class="fgrid">
<label>Code<input name="ref" value="${esc(refOf(c))}" maxlength="4" required></label>
<label>Statut<select name="status">${Object.entries(CST).map(([k, l]) => `<option value="${k}"${k === st ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
<label>Nom réel<input name="real_name" value="${esc(realName(c))}" required></label>
<label>Verticale<select name="vertical"><option value="">—</option>${VERT_NAMES.map((v) => `<option${v === vertOf(c) ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select></label>
<label>E-mail<input name="email" type="email" value="${esc(t.email || '')}"></label>
<label>Téléphone<input name="phone" value="${esc(t.phone || '')}"></label>
<label>Poste / intitulé<input name="title" value="${esc(titleOf(c))}"></label>
<label>Disponibilité, préavis<input name="avail" value="${esc(t.avail || '')}"></label>
<label>Salaire souhaité<input name="salary" value="${esc(t.salary || '')}"></label>
<label>Lieu, mobilité<input name="mobility" value="${esc(t.mobility || c.profile?.location || '')}"></label>
<label class="full">Notes<textarea name="notes" style="min-height:80px">${esc(t.notes || '')}</textarea></label>
</div><div class="bar" style="margin:10px 0 0"><button class="pri">Enregistrer</button><span class="small muted" id="candM"></span></div></form>
<h3 style="font-size:19px;margin-top:22px">Offres auxquelles le candidat a été soumis (${subs.length})</h3>
<div class="subs">${subs.map((x) => { const l = subLabel(x); return `<div class="sub"><div><b>${okUrl(l.url) ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.title)}</a>` : esc(l.title)}</b><div class="meta">${l.key ? `<button class="co" data-co="${esc(l.key)}">${esc(l.company)}</button>` : `<span>${esc(l.company)}</span>`}<span>${x.status === 'shortlist' ? 'ajouté le' : 'soumis le'} ${frD(x.date)}</span>${x.mandate_id && S.mands.get(x.mandate_id) ? `<button class="co" data-mand="${esc(x.mandate_id)}">Mandat</button>` : ''}</div>${x.notes ? `<p class="small" style="margin:3px 0 0">${esc(x.notes)}</p>` : ''}</div><select data-substat="${esc(x.id)}" data-cand="${esc(c.id)}" aria-label="Statut de la soumission">${Object.entries(SUBST).map(([k, v]) => `<option value="${k}"${k === x.status ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select><button data-delsub="${esc(x.id)}" data-cand="${esc(c.id)}" aria-label="Retirer">Retirer</button></div>`; }).join('') || '<p class="muted small">Aucune soumission pour l\'instant.</p>'}</div>
<form id="subF" style="margin-top:12px"><div class="fgrid">
<label class="full">Annonce du Radar<select name="job_id">${jobOptions(c)}</select></label>
<label>…ou entreprise (hors Radar)<input name="company" placeholder="Entreprise"></label>
<label>Poste<input name="title" placeholder="Intitulé du poste"></label>
<label>Date<input name="date" type="date" value="${today()}"></label>
<label>Statut<select name="status">${Object.entries(SUBST).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select></label>
<label class="full">Note (contact, retour du client…)<input name="notes"></label>
</div><div class="bar" style="margin:10px 0 0"><button class="pri">Ajouter la soumission</button><span class="small muted" id="subM"></span></div></form>`);
  $('#dr').dataset.cand = id;
  $('#cvAttach').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return; const m = $('#cvAttM');
    m.textContent = 'Envoi du CV…';
    if (!(await storeCv(id, f))) { m.textContent = 'Envoi impossible : ' + (S.cvStoreErr || '') + (/bucket|not found/i.test(S.cvStoreErr || '') ? ' — lancez radar-cv-files.sql dans Supabase.' : ''); return; }
    const c2 = S.cvs.get(id);
    if (!c2.text) {
      m.textContent = 'CV enregistré. Claude l\'analyse et cherche les annonces correspondantes…';
      try { const t = await fileText(f); if (t.trim().length >= 80) { cvSel = id; await matchCv(t, f.name, id); await sb.from('radar_cvs').update({ file: f.name }).eq('id', id); } } catch {}
    }
    openCand(id);
  };
  $('#candF').onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); f.ref = f.ref.trim().toUpperCase();
    if ([...S.cvs.values()].some((x) => x.id !== id && trk(x).ref === f.ref)) { $('#candM').textContent = `Le code ${f.ref} est déjà pris.`; return; }
    if (await saveTrack(id, f)) { if (f.real_name) { await sb.from('radar_cvs').update({ name: f.real_name }).eq('id', id); S.cvs.get(id).name = f.real_name; } openCand(id); renderCvList(); $('#candM').textContent = 'Enregistré.'; }
  };
  $('#subF').onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
    if (!f.job_id && !f.company.trim()) { $('#subM').textContent = 'Choisissez une annonce ou indiquez une entreprise.'; return; }
    await addSub(id, f, false);
  };
}
async function addSub(id, f, fromMatch) {
  const c = S.cvs.get(id); if (!c) return;
  const j = f.job_id ? S.jobs.get(f.job_id) : null;
  const mand = f.mandate_id ? S.mands.get(f.mandate_id) : [...S.mands.values()].find((m) => j && m.job_id === j.id);
  const x = { id: 's' + Date.now().toString(36), mandate_id: mand?.id || null, job_id: j?.id || mand?.job_id || null, title: (f.title || '').trim() || j?.title || mand?.title || '', company: (f.company || '').trim() || j?.company || mand?.company || '', company_key: j?.company_key || mand?.company_key || (f.company ? ckeyOf(f.company) : ''), url: j?.url || '', date: f.date || today(), status: f.status || 'envoye', notes: (f.notes || '').trim() };
  const st = trk(c).status || 'actif';
  const ok = await saveTrack(id, { subs: [...subOf(c), x], status: ['actif', 'pause'].includes(st) && x.status !== 'shortlist' ? 'soumis' : st });
  if (!ok) return;
  if (fromMatch) { renderCv(); $('#cvmsg').textContent = `Soumission enregistrée : ${x.title} — ${x.company}.`; } else reopen(id);
}
$('#sq').oninput = renderSuivi; $('#svert').onchange = renderSuivi; $('#sst').onchange = renderSuivi;
$('#addCand').onclick = () => {
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">Ajouter un candidat</h2><p class="muted small">Pour un candidat anonymisé hors du Radar. Pour le matching et le CV anonymisé automatique, importez plutôt son CV dans « Candidats (CV) ».</p>
<form id="newCandF"><div class="fgrid"><label>Code<input name="ref" value="${esc(nextRef())}" maxlength="4" required></label><label>Nom réel<input name="real_name" required></label>
<label>Verticale<select name="vertical"><option value="">—</option>${VERT_NAMES.map((v) => `<option>${esc(v)}</option>`).join('')}</select></label><label>Poste / intitulé<input name="title"></label>
<label>E-mail<input name="email" type="email"></label><label>Téléphone<input name="phone"></label></div>
<div class="bar" style="margin:10px 0 0"><button class="pri">Créer la fiche</button><span class="small muted" id="ncM"></span></div></form>`);
  $('#newCandF').onsubmit = async (e) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); f.ref = f.ref.trim().toUpperCase();
    if (usedRefs().has(f.ref)) { $('#ncM').textContent = `Le code ${f.ref} est déjà pris.`; return; }
    const doc = { name: f.real_name, file: null, matches: [], text: null, profile: { title: f.title || '', vertical: f.vertical || '', track: { ...f, status: 'actif', subs: [], created: today() } } };
    const { data, error } = await sb.from('radar_cvs').insert(doc).select().single();
    if (error) { $('#ncM').textContent = 'Enregistrement impossible : ' + error.message; return; }
    S.cvs.set(data.id, data); renderSuivi(); renderCvList(); openCand(data.id);
  };
};
$('#csvCand').onclick = () => {
  const c2 = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const lines = [['Code', 'Nom réel', 'E-mail', 'Téléphone', 'Verticale', 'Poste', 'Statut', 'Soumission : date', 'Soumission : entreprise', 'Soumission : poste', 'Soumission : statut', 'Notes'].map(c2).join(';')];
  for (const c of [...S.cvs.values()].sort((a, b) => refOf(a).localeCompare(refOf(b)))) {
    const base = [refOf(c), realName(c), trk(c).email, trk(c).phone, vertOf(c), titleOf(c), CST[trk(c).status || 'actif']];
    const subs = subOf(c);
    if (!subs.length) lines.push([...base, '', '', '', '', trk(c).notes].map(c2).join(';'));
    for (const x of subs) { const l = subLabel(x); lines.push([...base, x.date, l.company, l.title, SUBST[x.status], x.notes].map(c2).join(';')); }
  }
  const u = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = u; a.download = `TalentFlux-suivi-candidats-${today()}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000);
};


/* ---------- mandats ---------- */
// Candidats liés à un mandat : soumissions de leur fiche de suivi qui pointent vers ce mandat (ou son annonce).
function mandCands(m) {
  const out = [];
  for (const c of S.cvs.values()) for (const x of subOf(c)) if (x.mandate_id === m.id || (!x.mandate_id && m.job_id && x.job_id === m.job_id)) out.push({ c, x });
  return out;
}
function reopen(candId) { const mid = $('#dr').dataset.mand; if (mid && S.mands.has(mid)) openMand(mid); else openCand(candId); }
function renderMands() {
  if (!$('#mtab')) return;
  $('#mwarn').textContent = S.mandErr ? 'La table des mandats n\'existe pas encore : lancez radar-mandats.sql dans Supabase (SQL Editor), puis rechargez la page.' : '';
  const all = [...S.mands.values()], q = norm($('#mq').value), f = $('#mst').value;
  if ($('#mst').options.length < 3) $('#mst').innerHTML = '<option value="">Mandats actifs</option><option value="all">Tous</option>' + Object.entries(MST).map(([k, l]) => `<option value="${k}">${esc(l)}</option>`).join('');
  const links = all.flatMap(mandCands);
  $('#mkpi').innerHTML = `<div><b>${all.filter(mActive).length}</b><span>mandats actifs</span></div><div><b>${links.filter((l) => !['refuse', 'sans'].includes(l.x.status)).length}</b><span>candidats en process</span></div><div><b>${links.filter((l) => l.x.status !== 'shortlist').length}</b><span>candidats présentés</span></div><div><b>${all.filter((m) => m.status === 'pourvu').length}</b><span>mandats pourvus</span></div>`;
  const rows = all.filter((m) => (f === 'all' ? true : f ? m.status === f : mActive(m)) && (!q || norm([m.title, m.company, m.location, ...mandCands(m).map((l) => refOf(l.c) + ' ' + realName(l.c))].join(' ')).includes(q)))
    .sort((a, b) => (mActive(b) - mActive(a)) || (b.opened_on || '').localeCompare(a.opened_on || ''));
  $('#mtab tbody').innerHTML = rows.map((m) => {
    const ls = mandCands(m), by = {};
    for (const l of ls) by[l.x.status] = (by[l.x.status] || 0) + 1;
    return `<tr><td><button class="co" data-mand="${esc(m.id)}">${esc(m.title)}</button>${m.location ? `<br><span class="small muted">${esc(m.location)}</span>` : ''}</td><td><button class="co" data-co="${esc(m.company_key)}">${esc(m.company)}</button></td><td><span class="cst mst-${m.status}">${esc(MST[m.status] || m.status)}</span></td><td>${ls.length}<div class="pipe">${Object.entries(by).map(([k, n]) => `<span>${n} ${esc(SUBST[k] || k)}</span>`).join(' · ')}</div></td><td class="small">${esc(feeTxt(m))}</td><td class="small">${frD(m.opened_on)}</td></tr>`;
  }).join('') || `<tr><td colspan="6" class="muted">${S.mandErr ? 'Table des mandats à créer (voir ci-dessus).' : 'Aucun mandat. Cliquez sur « Nouveau mandat ».'}</td></tr>`;
  const linked = new Set(all.map((m) => m.job_id));
  const orph = [...S.jobs.values()].filter((j) => j.source === 'Mandat' && !linked.has(j.id) && !j.hidden);
  $('#morph').innerHTML = !S.mandErr && orph.length ? `<h3 style="font-size:18px;margin-top:24px">Offres collées dans le Sourcing, sans fiche mandat</h3>${orph.map((j) => `<div class="srow"><span><b>${esc(j.title)}</b> <span class="small muted">— ${esc(j.company)}${j.location ? ' · ' + esc(j.location) : ''}</span></span><button data-mkmand="${esc(j.id)}">Créer la fiche mandat</button></div>`).join('')}` : '';
}
function mandForm(m) {
  const kind = co(m.company_key || '').kind;
  const ft = m.fee_type || (kind === 'startup' ? 'forfait' : 'pct');
  return `<div class="fgrid">
<label>Poste<input name="title" value="${esc(m.title || '')}" required></label>
<label>Client<input name="company" value="${esc(m.company || '')}" list="mcos" required><datalist id="mcos">${[...new Set(coStats().map((x) => x.name))].slice(0, 400).map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
<label>Lieu<input name="location" value="${esc(m.location || '')}" placeholder="ex. Lausanne, VD"></label>
<label>Statut<select name="status">${Object.entries(MST).map(([k, l]) => `<option value="${k}"${k === (m.status || 'ouvert') ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
<label>Honoraires<select name="fee_type"><option value="pct"${ft === 'pct' ? ' selected' : ''}>% du salaire annuel brut</option><option value="forfait"${ft === 'forfait' ? ' selected' : ''}>Forfait (CHF)</option></select></label>
<label>Montant (% ou CHF)<input name="fee_value" type="number" step="any" value="${esc(m.fee_value ?? (ft === 'forfait' ? 5000 : 10))}"></label>
<label>Salaire du poste<input name="salary" value="${esc(m.salary || '')}" placeholder="ex. 110–125k"></label>
<label>Contact client<input name="contact" value="${esc(m.contact || '')}" placeholder="Nom, fonction, téléphone"></label>
<label>Ouvert le<input name="opened_on" type="date" value="${esc(m.opened_on || today())}"></label>
<label>Échéance<input name="deadline" type="date" value="${esc(m.deadline || '')}"></label>
<label class="full">Texte de l'offre<textarea name="description" style="min-height:90px" placeholder="Collez l'offre ou le cahier des charges : il sert au sourcing LinkedIn.">${esc(m.description || '')}</textarea></label>
<label class="full">Notes<textarea name="notes" style="min-height:70px">${esc(m.notes || '')}</textarea></label></div>`;
}
async function saveMand(id, f) {
  const company = f.company.trim(), m0 = id ? S.mands.get(id) : null;
  const row = { title: f.title.trim(), company, company_key: ckeyOf(company), location: f.location.trim() || null, status: f.status, fee_type: f.fee_type, fee_value: f.fee_value === '' ? null : Number(f.fee_value), salary: f.salary.trim() || null, contact: f.contact.trim() || null, opened_on: f.opened_on || today(), deadline: f.deadline || null, description: f.description.trim() || null, notes: f.notes.trim() || null, updated_at: new Date().toISOString() };
  // Annonce « Mandat » liée : elle sert au sourcing LinkedIn et au matching des CV.
  const jid = m0?.job_id || f.job_id || ('m' + hash(row.title + '|' + company + '|' + row.opened_on));
  const old = S.jobs.get(jid) || {};
  const job = { id: jid, title: row.title, company, company_key: row.company_key, location: row.location, canton: (String(row.location || '').match(/\b(VD|GE|FR|VS|NE)\b/) || [])[1] || null, source: old.source || 'Mandat', url: old.url || null, posted_at: old.posted_at || row.opened_on, first_seen: old.first_seen || today(), last_seen: today(), description: (row.description || old.description || '').slice(0, 4000) || null, queries: old.queries || ['mandat'], hidden: !mActive(row) && (old.source || 'Mandat') === 'Mandat' };
  const { error: je } = await sb.from('radar_jobs').upsert(job, { onConflict: 'id' });
  if (je) throw new Error(je.message);
  S.jobs.set(jid, { ...old, ...job });
  row.job_id = jid;
  const q = id ? sb.from('radar_mandates').update(row).eq('id', id).select().single() : sb.from('radar_mandates').insert(row).select().single();
  const { data, error } = await q; if (error) throw new Error(error.message);
  S.mands.set(data.id, data); renderMands(); renderJobs(); fillSrcJobs();
  return data.id;
}
function newMand(pre = {}) {
  if (S.mandErr) { alert('Lancez d\'abord radar-mandats.sql dans Supabase (SQL Editor), puis rechargez la page.'); return; }
  const j = pre.job_id ? S.jobs.get(pre.job_id) : null;
  const m = j ? { title: j.title, company: j.company, company_key: j.company_key, location: j.location, description: j.description, opened_on: j.posted_at || today() } : {};
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">Nouveau mandat</h2><form id="mandF">${mandForm(m)}<div class="bar" style="margin:10px 0 0"><button class="pri">Créer le mandat</button><span class="small muted" id="mandM"></span></div></form>`);
  $('#mandF').onsubmit = async (e) => {
    e.preventDefault(); $('#mandM').textContent = 'Enregistrement…';
    try { const id = await saveMand(null, { ...Object.fromEntries(new FormData(e.target)), job_id: pre.job_id }); openMand(id); }
    catch (err) { $('#mandM').textContent = 'Enregistrement impossible : ' + err.message; }
  };
}
function openMand(id) {
  const m = S.mands.get(id); if (!m) return;
  const ls = mandCands(m).sort((a, b) => Object.keys(SUBST).indexOf(b.x.status) - Object.keys(SUBST).indexOf(a.x.status));
  const linkedIds = new Set(ls.map((l) => l.c.id)), mv = verts(m.title)[0];
  const others = [...S.cvs.values()].filter((c) => !linkedIds.has(c.id) && (trk(c).status || 'actif') !== 'archive').sort((a, b) => ((vertOf(b) === mv) - (vertOf(a) === mv)) || refOf(a).localeCompare(refOf(b)));
  const sugg = others.filter((c) => mv && vertOf(c) === mv).slice(0, 6);
  openDr(`<button class="x" data-close>Fermer</button><h2 id="drT">${esc(m.title)}</h2>
<p style="margin:2px 0 6px"><button class="co" data-co="${esc(m.company_key)}">${esc(m.company)}</button> <span class="cst mst-${m.status}">${esc(MST[m.status])}</span> <span class="small muted">· ${esc(feeTxt(m))}${m.salary ? ' · salaire ' + esc(m.salary) : ''} · ouvert le ${frD(m.opened_on)}${m.deadline ? ' · échéance ' + frD(m.deadline) : ''}</span></p>
<div class="bar" style="margin:8px 0 14px">${m.job_id ? `<button class="pri" data-msrc="${esc(m.id)}">Sourcer sur LinkedIn</button>` : ''}</div>
<h3 style="font-size:19px">Candidats liés (${ls.length})</h3>
<div class="subs">${ls.map(({ c, x }) => `<div class="sub"><div><span class="cref">${esc(refOf(c))}</span> <button class="co" data-cand="${esc(c.id)}" data-opencand="1">${esc(realName(c))}</button> ${cvBtn(c)}<div class="meta"><span>${esc(vertOf(c))}</span><span>${esc(titleOf(c))}</span><span>depuis le ${frD(x.date)}</span></div>${x.notes ? `<p class="small" style="margin:3px 0 0">${esc(x.notes)}</p>` : ''}</div><select data-substat="${esc(x.id)}" data-cand="${esc(c.id)}" aria-label="Étape">${Object.entries(SUBST).map(([k, v]) => `<option value="${k}"${k === x.status ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select><button data-delsub="${esc(x.id)}" data-cand="${esc(c.id)}">Retirer</button></div>`).join('') || '<p class="muted small">Aucun candidat lié pour l\'instant.</p>'}</div>
<form id="mlinkF" class="bar" style="margin:12px 0 0"><select name="cand" aria-label="Candidat à lier" style="flex:1;min-width:200px"><option value="">Lier un candidat…</option>${others.map((c) => `<option value="${esc(c.id)}">${esc(refOf(c))} · ${esc(realName(c))}${vertOf(c) ? ' · ' + esc(vertOf(c)) : ''}</option>`).join('')}</select><select name="status" aria-label="Étape">${Object.entries(SUBST).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select><button class="pri">Lier</button></form>
${sugg.length ? `<p class="small muted" style="margin:10px 0 4px">Candidats de la même verticale (${esc(mv)}) :</p><div class="chips">${sugg.map((c) => `<button data-mlink="${esc(c.id)}" data-mandid="${esc(m.id)}">+ ${esc(refOf(c))} · ${esc(realName(c))}</button>`).join('')}</div>` : ''}
<details style="margin-top:22px"><summary style="cursor:pointer;font-weight:600;min-height:44px;display:flex;align-items:center">Modifier le mandat</summary><form id="mandF">${mandForm(m)}<div class="bar" style="margin:10px 0 0"><button class="pri">Enregistrer</button><button type="button" id="mandDel">Supprimer le mandat</button><span class="small muted" id="mandM"></span></div></form></details>`);
  $('#dr').dataset.mand = id;
  $('#mlinkF').onsubmit = async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); if (!f.cand) return; await addSub(f.cand, { mandate_id: id, status: f.status }, false); };
  $('#mandF').onsubmit = async (e) => {
    e.preventDefault(); $('#mandM').textContent = 'Enregistrement…';
    try { await saveMand(id, Object.fromEntries(new FormData(e.target))); openMand(id); } catch (err) { $('#mandM').textContent = 'Enregistrement impossible : ' + err.message; }
  };
  $('#mandDel').onclick = async () => {
    if (!confirm(`Supprimer le mandat « ${m.title} » ? Les candidats gardent leur historique de soumission.`)) return;
    const { error } = await sb.from('radar_mandates').delete().eq('id', id);
    if (error) { $('#mandM').textContent = error.message; return; }
    S.mands.delete(id); closeDr(); renderMands();
  };
}
$('#mq').oninput = renderMands; $('#mst').onchange = renderMands; $('#addMand').onclick = () => newMand();


/* ---------- CV original (stockage privé Supabase) ---------- */
const CV_BUCKET = 'radar-cvs';
const safeName = (n) => String(n || 'cv').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '_').slice(-80);
async function storeCv(id, f) {
  const path = `${id}/${Date.now()}-${safeName(f.name)}`;
  const { error } = await sb.storage.from(CV_BUCKET).upload(path, f, { contentType: f.type || undefined, upsert: true });
  if (error) { S.cvStoreErr = error.message; return false; }
  const old = trk(S.cvs.get(id)).file_path;
  await saveTrack(id, { file_path: path, file_name: f.name });
  if (old && old !== path) sb.storage.from(CV_BUCKET).remove([old]);
  return true;
}
// Page simple pour un CV dont on n'a que le texte (importé avant le stockage des fichiers).
function cvTextPage(c) {
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>CV — ${esc(realName(c))}</title><style>body{font:15px/1.55 system-ui,sans-serif;max-width:820px;margin:32px auto;padding:0 20px;color:#222}h1{font-size:22px;margin:0 0 4px}p.m{color:#777;margin:0 0 20px;font-size:13px}pre{white-space:pre-wrap;font:inherit}</style></head><body><h1>${esc(refOf(c))} · ${esc(realName(c))}</h1><p class="m">Texte du CV tel qu'il a été importé${c.file ? ' (' + esc(c.file) + ')' : ''}. Le fichier original n'a pas été conservé : joignez-le depuis la fiche du candidat.</p><pre>${esc(c.text || '')}</pre></body></html>`;
}
async function viewCv(id) {
  const c = S.cvs.get(id); if (!c) return;
  const path = trk(c).file_path;
  if (!path && !c.text) { if (c.profile?.tfcv) return openTfcv(id); openCand(id); return; }
  const w = window.open('', '_blank');
  if (path) {
    if (w) w.document.write('<p style="font:16px system-ui;padding:40px">Ouverture du CV…</p>');
    const { data, error } = await sb.storage.from(CV_BUCKET).createSignedUrl(path, 600);
    if (!error && data?.signedUrl) { if (w && !w.closed) w.location.replace(data.signedUrl); else location.assign(data.signedUrl); return; }
  }
  const u = URL.createObjectURL(new Blob([cvTextPage(c)], { type: 'text/html;charset=utf-8' }));
  setTimeout(() => URL.revokeObjectURL(u), 10 * 60 * 1000);
  if (w && !w.closed) w.location.replace(u); else window.open(u, '_blank');
}
const cvBtn = (c) => (trk(c).file_path || c.text ? `<button data-viewcv="${esc(c.id)}" title="Voir le CV">CV</button>` : '');
