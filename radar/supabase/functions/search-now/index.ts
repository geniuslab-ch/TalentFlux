// À coller dans Supabase > Edge Functions > nouvelle fonction nommée « search-now »
// Recherche immédiate (Indeed + jobs.ch/jobup.ch via Apify) et recherche de contacts RH d'une entreprise.
// Secret : APIFY_TOKEN.

// ---- Sources Apify et normalisation (copie de radar/scripts/sources.mjs) ----
// Sources Apify et normalisation des annonces.
// Chaque source = un Actor Apify. Les noms et champs d'entrée peuvent être changés ici
// sans toucher au reste du code (les sorties sont lues de façon tolérante).

// « Suisse romande » n'est pas un lieu reconnu par les sites : on cherche alors dans toute la Suisse
// et on ne garde que les cantons romands (voir keepJob).
const BROAD = /^(suisse romande|romandie|suisse|switzerland|schweiz|)$/i;
const isBroad = (loc) => BROAD.test(String(loc || '').trim());
const where = (loc) => (isBroad(loc) ? '' : loc);

const SOURCES = {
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
const keepJob = (job, _loc) => !job.canton || ROMAND.has(job.canton);

const get = (o, path) => path.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
const pick = (o, keys) => {
  for (const k of keys) {
    const v = get(o, k);
    if (v != null && v !== '') return typeof v === 'object' ? (v.name || v.text || v.label || '') : String(v);
  }
  return '';
};

const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const companyKey = (n) =>
  norm(n).replace(/\b(sa|ag|sarl|gmbh|ltd|inc)\b/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'inconnu';
const hash = (s) => {
  let h = 5381;
  for (const c of String(s)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0;
  return h.toString(36);
};

const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function parsePosted(v) {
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
function canton(loc) {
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
function rankEmails(list) {
  const score = (e) => (/^(rh|hr|jobs?|career|careers|carriere|carrieres|recrutement|recruiting|recruitment|emploi|emplois|personal|talent|people|bewerbung|stellen)[._@-]/i.test(e) ? 3 : /^(info|contact|office|admin|hello|bonjour|mail)[._@-]/i.test(e) ? 1 : 2);
  return [...new Set(list.map((e) => e.toLowerCase()).filter((e) => !BAD_EMAIL.test(e)))].sort((a, b) => score(b) - score(a));
}
function contactsOf(item) {
  const strs = walk(item);
  const emails = rankEmails(strs.filter(([k]) => /mail/i.test(k)).flatMap(([, v]) => v.match(EMAIL_RE) || []));
  const phones = [...new Set(strs.filter(([k, v]) => /phone|tel/i.test(k) && /^[+0(][\d\s().\/-]{8,}$/.test(v.trim())).map(([, v]) => v.trim()))];
  let name = strs.find(([k, v]) => /^(contact_?person|contactName|contact_?name|recruiter|recruiterName|contactFullName)$/i.test(k) && v.length < 70 && !v.includes('@'))?.[1] || '';
  const c = item && typeof item.contact === 'object' ? item.contact : null;
  if (!name && c) name = c.name || c.fullName || [c.firstName, c.lastName].filter(Boolean).join(' ') || '';
  return { name: name.trim(), emails, phones };
}

function normalize(item, defaultSource, q) {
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

// ---- Fonction ----
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

async function runActor(actor: string, input: unknown, timeout: number) {
  const r = await fetch(`https://api.apify.com/v2/acts/${actor}/run-sync-get-dataset-items?timeout=${timeout}&clean=true`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('APIFY_TOKEN')}` },
    body: JSON.stringify(input),
  });
  if (!r.ok) throw new Error(`Apify ${actor} ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const items = await r.json();
  return Array.isArray(items) ? items : [];
}

const HR_TITLE = /\b(rh|hr|human|ressources humaines|people|talent|recrut|recruit|personal|personnel)\b/i;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: member } = await sb.from('radar_members').select('email').maybeSingle();
    if (!member) return json({ error: 'Accès réservé aux membres.' }, 403);
    const body = await req.json();

    // ---- Contact RH d'une entreprise : site web (profil jobs.ch si besoin), puis e-mails / téléphones / personnes RH publiés sur le site ----
    if (body.action === 'contact') {
      const company = String(body.company ?? '').slice(0, 120);
      let website = String(body.website ?? '').trim();
      if (!website && company) {
        const rows = await runActor('topapi~jobs-ch-scraper', { mode: 'companies', searchQueries: [company], companyNames: [company], maxItems: 1 }, 60).catch((e) => { if (/ 40[123]:/.test(e.message)) throw e; return []; }); // une clé Apify refusée doit remonter, pas passer pour « site introuvable »
        const w = rows.flatMap((r) => walk(r)).find(([k, v]) => /website|homepage|^url$|companyUrl/i.test(k) && /^https?:\/\//.test(v) && !/jobs\.ch|jobup\.ch/.test(v));
        website = w ? w[1] : '';
      }
      if (!website) return json({ error: "Site web introuvable : ajoutez l'adresse du site dans la fiche de l'entreprise, puis relancez." }, 404);
      const rows = await runActor('akhil_rajesh~contact-details-scraper', { websites: [website], maxPagesPerSite: 10, includePeople: true, defaultPhoneCountry: 'CH', renderJavaScript: true }, 110);
      const all = rows.flatMap((r) => walk(r));
      const emails = rankEmails(all.flatMap(([, v]) => v.match(EMAIL_RE) || [])).slice(0, 8);
      const phones = [...new Set(all.filter(([k, v]) => /phone|tel/i.test(k) && /^[+0(][\d\s().\/-]{8,}$/.test(v.trim())).map(([, v]) => v.trim()))].slice(0, 4);
      const people = rows.flatMap((r) => (Array.isArray(r.people) ? r.people : []))
        .map((p) => ({ name: String(p.name ?? p.fullName ?? '').trim(), title: String(p.title ?? p.role ?? p.position ?? '').trim() }))
        .filter((p) => p.name && HR_TITLE.test(p.title)).slice(0, 5);
      const contactPage = rows.map((r) => r.contactFormPage || r.contactPage).find((u) => typeof u === 'string' && /^https?:\/\//.test(u)) || null;
      return json({ website, emails, phones, people, contactPage });
    }

    // ---- Sourcing : profils LinkedIn publics via Google (X-ray), sans connexion à LinkedIn ----
    // Google met ~50 s par page chez Apify : la recherche est lancée en arrière-plan (action sourcing),
    // puis la page interroge l'avancement (action sourcing_poll). Les résultats partiels sont gardés.
    if (body.action === 'sourcing') {
      const queries = (Array.isArray(body.queries) ? body.queries : []).map((q: string) => String(q).trim()).filter(Boolean).slice(0, 5);
      if (!queries.length) return json({ error: 'Aucune requête' }, 400);
      const pages = Math.min(3, Math.max(1, Number(body.pages) || 1));
      const r = await fetch('https://api.apify.com/v2/acts/apify~google-search-scraper/runs?timeout=600', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('APIFY_TOKEN')}` },
        body: JSON.stringify({ queries: queries.join('\n'), maxPagesPerQuery: pages, countryCode: 'ch', languageCode: 'fr', saveHtmlToKeyValueStore: false, includeUnfilteredResults: false }),
      });
      if (!r.ok) throw new Error(`Apify apify~google-search-scraper ${r.status}: ${(await r.text()).slice(0, 200)}`);
      const run = (await r.json()).data;
      return json({ runId: run.id, status: run.status });
    }
    if (body.action === 'sourcing_poll') {
      const runId = String(body.runId ?? '');
      if (!/^[A-Za-z0-9]{8,20}$/.test(runId)) return json({ error: 'Identifiant de recherche invalide' }, 400);
      const h = { Authorization: `Bearer ${Deno.env.get('APIFY_TOKEN')}` };
      const r = await fetch(`https://api.apify.com/v2/actor-runs/${runId}`, { headers: h });
      if (!r.ok) throw new Error(`Apify run ${r.status}: ${(await r.text()).slice(0, 200)}`);
      const run = (await r.json()).data;
      const done = !['READY', 'RUNNING'].includes(run.status);
      if (!done && !body.partial) return json({ status: run.status });
      const d = await fetch(`https://api.apify.com/v2/datasets/${run.defaultDatasetId}/items?clean=true`, { headers: h });
      const rows = d.ok ? await d.json() : [];
      const seen = new Set<string>(), people = [];
      for (const row of (Array.isArray(rows) ? rows : [])) for (const o of (Array.isArray(row.organicResults) ? row.organicResults : [])) {
        const url = String(o.url ?? '').split('?')[0];
        const m = url.match(/linkedin\.com\/in\/([^/]+)/i);
        if (!m || seen.has(m[1].toLowerCase())) continue;
        seen.add(m[1].toLowerCase());
        const parts = String(o.title ?? '').replace(/\s*[|\-–]\s*LinkedIn.*$/i, '').split(/\s[-–|]\s/);
        people.push({ url: url.replace(/^https?:\/\/[a-z]{2,3}\./i, 'https://www.'), slug: m[1], name: (parts[0] || '').trim(), headline: parts.slice(1).join(' · ').trim(), snippet: String(o.description ?? '').slice(0, 400) });
      }
      if (done && run.status !== 'SUCCEEDED' && !people.length) return json({ error: `la recherche Google s'est arrêtée (${run.status}) sans résultat` }, 502);
      return json({ status: run.status, done, people });
    }

    // ---- Recherche immédiate : Indeed + jobs.ch/jobup.ch en parallèle ----
    const { q, loc = 'Suisse romande' } = body;
    if (!q) return json({ error: 'Titre manquant' }, 400);
    const names = (Array.isArray(body.sources) ? body.sources : [body.source ?? 'Indeed', 'jobs.ch']).filter((n: string) => n in SOURCES);
    const settled = await Promise.allSettled(names.map((n: string) => runActor(SOURCES[n as keyof typeof SOURCES].actor, SOURCES[n as keyof typeof SOURCES].input(q, loc), 110).then((items) => ({ n, items }))));
    const errors = settled.filter((x) => x.status === 'rejected').map((x) => String((x as PromiseRejectedResult).reason?.message ?? x));
    const { data: ex } = await sb.from('radar_jobs').select('id');
    const known = new Set((ex ?? []).map((j: { id: string }) => j.id));
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Set<string>();
    const jobs = [];
    for (const x of settled) {
      if (x.status !== 'fulfilled') continue;
      for (const it of x.value.items) {
        const j = normalize(it, x.value.n, `${q} · ${loc}`);
        if (!j || seen.has(j.id) || !keepJob(j, loc)) continue;
        seen.add(j.id);
        jobs.push({ ...j, last_seen: today });
      }
    }
    if (jobs.length) {
      const { error } = await sb.from('radar_jobs').upsert(jobs, { onConflict: 'id' });
      if (error) return json({ error: error.message }, 500);
    }
    if (!jobs.length && errors.length) return json({ error: errors.join(' | ') }, 502);
    return json({ found: jobs.length, added: jobs.filter((j) => !known.has(j.id)).length, errors });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
