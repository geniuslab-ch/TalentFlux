// Sources Apify et normalisation des annonces.
// Chaque source = un Actor Apify. Les noms et champs d'entrée peuvent être changés ici
// sans toucher au reste du code (les sorties sont lues de façon tolérante).

// « Suisse romande » n'est pas un lieu reconnu par les sites : on cherche alors dans toute la Suisse
// et on ne garde que les cantons romands (voir keepJob).
const BROAD = /^(suisse romande|romandie|suisse|switzerland|schweiz|)$/i;
export const isBroad = (loc) => BROAD.test(String(loc || '').trim());
const where = (loc) => (isBroad(loc) ? '' : loc);

export const SOURCES = {
  Indeed: {
    actor: 'harshmaur~indeed-scraper',
    input: (q, loc) => ({ position: q, location: where(loc), country: 'ch', maxItems: isBroad(loc) ? 60 : 30, scrapeDescription: false }),
  },
  LinkedIn: {
    actor: 'datasiphon~linkedin-jobs-scraper',
    input: (q, loc) => ({ keywords: q, location: isBroad(loc) ? 'Switzerland' : `${loc}, Switzerland`, maxResults: isBroad(loc) ? 60 : 30, expandSearch: false, scrapeDetails: false, runTimeLimitSecs: 150 }),
  },
  'jobs.ch': {
    // jobs.ch + jobup.ch : donne aussi la personne de contact RH écrite dans l'annonce, et exclut les agences.
    actor: 'topapi~jobs-ch-scraper',
    input: (q, loc) => ({
      searchQueries: [q],
      ...(isBroad(loc) ? { cantons: ['VD', 'GE', 'FR', 'VS', 'NE'] } : { locations: [loc] }),
      sites: ['jobup.ch', 'jobs.ch'], companyFilter: 'exclude-hr', includeDetails: true, extractContacts: true,
      descriptionFormat: 'text', descriptionMaxLength: 1500, language: 'fr', sortBy: 'date', maxItems: isBroad(loc) ? 60 : 30,
    }),
  },
};

// Le Radar couvre uniquement ces 5 cantons romands : toute annonce située ailleurs est écartée.
const ROMAND = new Set(['VD', 'GE', 'FR', 'VS', 'NE']);
export const keepJob = (job, _loc) => !job.canton || ROMAND.has(job.canton);

const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
const pick = (o, keys) => {
  for (const k of keys) {
    const v = get(o, k);
    if (v != null && v !== '') return typeof v === 'object' ? (v.name || v.text || v.label || '') : String(v);
  }
  return '';
};

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const companyKey = (n) =>
  norm(n).replace(/\b(sa|ag|sarl|gmbh|ltd|inc)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'inconnu';
export const hash = (s) => {
  let h = 5381;
  for (const c of String(s)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parsePosted(v) {
  if (!v) return null;
  if (typeof v === 'number') return fmt(new Date(v > 1e12 ? v : v * 1000));
  const s = String(v).trim();
  const iso = s.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const rel = norm(s).match(/(\d+)\+?\s*(day|jour|tag|hour|heure|stunde|week|semaine|woche|month|mois|monat)/);
  if (rel) {
    const n = Number(rel[1]);
    const unit = rel[2];
    const days = /day|jour|tag/.test(unit) ? n : /week|semaine|woche/.test(unit) ? n * 7 : /month|mois|monat/.test(unit) ? n * 30 : 0;
    const d = new Date();
    d.setDate(d.getDate() - days);
    return fmt(d);
  }
  if (/today|aujourd|heute|just|instant/.test(norm(s))) return fmt(new Date());
  const d = new Date(s);
  return isNaN(d) ? null : fmt(d);
}

const CITIES = {
  lausanne: 'VD', renens: 'VD', morges: 'VD', nyon: 'VD', vevey: 'VD', montreux: 'VD', yverdon: 'VD', gland: 'VD', aigle: 'VD', payerne: 'VD', echallens: 'VD', crissier: 'VD', ecublens: 'VD', prilly: 'VD', pully: 'VD', rolle: 'VD', bussigny: 'VD',
  geneve: 'GE', geneva: 'GE', genf: 'GE', carouge: 'GE', meyrin: 'GE', vernier: 'GE', lancy: 'GE', 'plan-les-ouates': 'GE',
  fribourg: 'FR', freiburg: 'FR', bulle: 'FR', morat: 'FR', murten: 'FR', 'chatel-saint-denis': 'FR', dudingen: 'FR', guin: 'FR',
  sion: 'VS', sitten: 'VS', martigny: 'VS', monthey: 'VS', sierre: 'VS', brig: 'VS', visp: 'VS',
  neuchatel: 'NE', 'la chaux-de-fonds': 'NE', 'le locle': 'NE', boudry: 'NE', marin: 'NE',
  bienne: 'BE', biel: 'BE', berne: 'BE', bern: 'BE', 'saint-imier': 'BE', moutier: 'BE',
  delemont: 'JU', porrentruy: 'JU', thun: 'BE', thoune: 'BE', zurich: 'ZH', zürich: 'ZH', winterthur: 'ZH', lucerne: 'LU', luzern: 'LU', zug: 'ZG', zoug: 'ZG', lugano: 'TI', 'st. gallen': 'SG', aarau: 'AG', solothurn: 'SO', soleure: 'SO', basel: 'BS', bale: 'BS',
};
export function canton(loc) {
  const s = String(loc || '');
  const m = s.match(/\b(VD|GE|FR|VS|NE|BE|JU|ZH|BS|BL|AG|LU|SO|TI|ZG|SG)\b/);
  if (m) return m[1];
  const n = norm(s);
  for (const [city, c] of Object.entries(CITIES)) if (n.includes(city)) return c;
  if (/vaud/.test(n)) return 'VD';
  if (/valais|wallis/.test(n)) return 'VS';
  return null;
}

// ---- Contacts : lecture tolérante, quel que soit le nom exact des champs renvoyés ----
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const BAD_EMAIL = /noreply|no-reply|example\.|sentry|wixpress|@2x|\.(png|jpe?g|gif|svg|webp)$/i;
function walk(o, out = [], key = '') {
  if (o == null) return out;
  if (typeof o === 'string') out.push([key, o]);
  else if (Array.isArray(o)) o.forEach((v) => walk(v, out, key));
  else if (typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, out, k);
  return out;
}
export function rankEmails(list) {
  const score = (e) => (/^(rh|hr|jobs?|career|careers|carriere|carrieres|recrutement|recruiting|recruitment|emploi|emplois|personal|talent|people|bewerbung|stellen)[._@-]/i.test(e) ? 3 : /^(info|contact|office|admin|hello|bonjour|mail)[._@-]/i.test(e) ? 1 : 2);
  return [...new Set(list.map((e) => e.toLowerCase()).filter((e) => !BAD_EMAIL.test(e)))].sort((a, b) => score(b) - score(a));
}
export function contactsOf(item) {
  const strs = walk(item);
  const emails = rankEmails(strs.filter(([k]) => /mail/i.test(k)).flatMap(([, v]) => v.match(EMAIL_RE) || []));
  const phones = [...new Set(strs.filter(([k, v]) => /phone|tel/i.test(k) && /^[+0(][\d\s().\/-]{8,}$/.test(v.trim())).map(([, v]) => v.trim()))];
  let name = strs.find(([k, v]) => /^(contact_?person|contactName|contact_?name|recruiter|recruiterName|contactFullName)$/i.test(k) && v.length < 70 && !v.includes('@'))?.[1] || '';
  const c = item && typeof item.contact === 'object' ? item.contact : null;
  if (!name && c) name = c.name || c.fullName || [c.firstName, c.lastName].filter(Boolean).join(' ') || '';
  return { name: name.trim(), emails, phones };
}

export function normalize(item, defaultSource, q) {
  const title = pick(item, ['title', 'positionName', 'jobTitle', 'position', 'name']);
  const company = pick(item, ['company', 'companyName', 'company_name', 'employer', 'employerName', 'hiringOrganization', 'company.name']);
  const url = pick(item, ['url', 'jobUrl', 'job_url', 'link', 'jobLink', 'applyUrl', 'externalApplyLink', 'detailUrl']);
  if (!title || !url) return null;
  const location = pick(item, ['location', 'place', 'jobLocation', 'formattedLocation', 'city', 'town', 'workplace']);
  const siteRaw = norm(pick(item, ['site', 'sourcePortal', 'source', 'platform', 'portal']) + ' ' + url);
  const source = /jobup/.test(siteRaw) ? 'jobup.ch' : /jobs\.ch/.test(siteRaw) ? 'jobs.ch' : defaultSource;
  const desc = pick(item, ['description', 'descriptionText', 'snippet', 'summary']);
  return {
    id: 'j' + hash(url),
    title: title.trim(),
    company: (company || 'Entreprise inconnue').trim(),
    company_key: companyKey(company || 'Entreprise inconnue'),
    location: location || null,
    canton: (/^[A-Z]{2}$/.test(String(item.canton || '')) ? item.canton : null) || canton(location),
    source,
    url,
    posted_at: parsePosted(pick(item, ['postedAt', 'postedDate', 'datePosted', 'publicationDate', 'publishedAt', 'pubDate', 'postingDate', 'date', 'postedText', 'posted'])),
    job_type: pick(item, ['jobType', 'employmentType', 'workload', 'contractType', 'job_type']) || null,
    description: desc ? desc.slice(0, 1500) : null,
    queries: [q],
    ...(() => { const c = contactsOf(item); return { contact_name: c.name || null, contact_email: c.emails[0] || null, contact_phone: c.phones[0] || null }; })(),
    apply_url: pick(item, ['applyUrl', 'applicationUrl', 'application.url', 'applyLink', 'applicationLink']) || null,
  };
}
