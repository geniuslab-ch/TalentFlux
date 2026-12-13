// À coller dans Supabase > Edge Functions > nouvelle fonction nommée « search-now »
// Recherche immédiate par titre de poste (Indeed via Apify), appelée depuis le bouton « Chercher ».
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
    // Couvre jobs.ch et jobup.ch en une seule exécution ; la source exacte est lue sur chaque annonce.
    actor: 'mftira~swiss-jobs-scraper',
    input: (q, loc) => ({ searchQueries: [q], location: where(loc), sites: ['jobup.ch', 'jobs.ch'], maxResults: isBroad(loc) ? 60 : 30 }),
  },
};

const ROMAND = new Set(['VD', 'GE', 'FR', 'VS', 'NE', 'JU', 'BE']);
// Pour une recherche « Suisse romande », écarte les annonces situées dans un canton non romand connu.
const keepJob = (job, loc) => !isBroad(loc) || !job.canton || ROMAND.has(job.canton);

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
  delemont: 'JU', porrentruy: 'JU', zurich: 'ZH', basel: 'BS', bale: 'BS',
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
    canton: canton(location),
    source,
    url,
    posted_at: parsePosted(pick(item, ['postedAt', 'postedDate', 'datePosted', 'publicationDate', 'publishedAt', 'pubDate', 'postingDate', 'date', 'postedText', 'posted'])),
    job_type: pick(item, ['jobType', 'employmentType', 'workload', 'contractType', 'job_type']) || null,
    description: desc ? desc.slice(0, 1500) : null,
    queries: [q],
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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: member } = await sb.from('radar_members').select('email').maybeSingle();
    if (!member) return json({ error: 'Accès réservé aux membres.' }, 403);

    const { q, loc = 'Suisse romande', source = 'Indeed' } = await req.json();
    if (!q) return json({ error: 'Titre manquant' }, 400);
    const src = SOURCES[source as keyof typeof SOURCES];
    if (!src) return json({ error: 'Source inconnue' }, 400);

    const r = await fetch(`https://api.apify.com/v2/acts/${src.actor}/run-sync-get-dataset-items?timeout=120&clean=true`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${Deno.env.get('APIFY_TOKEN')}` },
      body: JSON.stringify(src.input(q, loc)),
    });
    if (!r.ok) return json({ error: `Apify ${r.status}: ${(await r.text()).slice(0, 200)}` }, 502);
    const items = await r.json();

    const { data: ex } = await sb.from('radar_jobs').select('id');
    const known = new Set((ex ?? []).map((j: { id: string }) => j.id));
    const today = new Date().toISOString().slice(0, 10);
    const seen = new Set<string>();
    const jobs = [];
    for (const it of Array.isArray(items) ? items : []) {
      const j = normalize(it, source, `${q} · ${loc}`);
      if (!j || seen.has(j.id) || !keepJob(j, loc)) continue;
      seen.add(j.id);
      jobs.push({ ...j, last_seen: today });
    }
    if (jobs.length) {
      const { error } = await sb.from('radar_jobs').upsert(jobs, { onConflict: 'id' });
      if (error) return json({ error: error.message }, 500);
    }
    return json({ found: jobs.length, added: jobs.filter((j) => !known.has(j.id)).length });
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
