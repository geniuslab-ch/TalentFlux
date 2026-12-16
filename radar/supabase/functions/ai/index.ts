// À coller dans Supabase > Edge Functions > nouvelle fonction nommée « ai »
// Fonction IA : lecture de CV, classement des annonces, rédaction d'e-mails.
// Secrets : ANTHROPIC_API_KEY (obligatoire), ANTHROPIC_MODEL (optionnel).
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// Le modèle peut réfléchir avant de répondre : la limite doit laisser de la place à la réflexion ET à la réponse.
async function claude(prompt: string, maxTokens = 8000, tools?: unknown[]): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '',
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: Deno.env.get('ANTHROPIC_MODEL') ?? 'claude-sonnet-5-5',
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }],
      ...(tools ? { tools } : {}),
    }),
  });
  if (!r.ok) throw new Error(`Anthropic ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const d = await r.json();
  const text = (d.content ?? []).filter((c: { type?: string }) => c.type === 'text').map((c: { text?: string }) => c.text ?? '').join('');
  if (!text.trim()) throw new Error(`Réponse vide de Claude (arrêt : ${d.stop_reason ?? 'inconnu'})`);
  return text;
}
const parseJson = (t: string) => {
  const m = t.match(/[\[{][\s\S]*[\]}]/);
  return JSON.parse(m ? m[0] : t);
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    });
    const { data: member } = await sb.from('radar_members').select('email').maybeSingle();
    if (!member) return json({ error: 'Accès réservé aux membres.' }, 403);

    const body = await req.json();
    if (body.action === 'profile') {
      const t = await claude(`Extrais le profil de ce CV. Réponds uniquement en JSON strict :
{"name":"prénom nom ou null","title":"intitulé de poste visé ou actuel","seniority":"junior|confirmé|senior|direction","years":nombre,"location":"ville","languages":["…"],"skills":["8 à 15 compétences clés"],"vertical":"une parmi IT, Ingénierie, Finance, Paysagisme, Juridique, BTP, Immobilier, Commercial, Pharma & Life Sciences, Télécom, Jeunes diplômés","summary":"2 phrases anonymisées, sans nom ni employeur","searches":["4 à 6 intitulés de poste courts à chercher sur les sites d'emploi suisses pour placer ce profil, en français et en anglais (ex. « Regulatory Affairs Manager », « affaires réglementaires »), du plus précis au plus large"]}

CV :
${String(body.text ?? '').slice(0, 14000)}`);
      return json({ profile: parseJson(t) });
    }
    if (body.action === 'rank') {
      const list = (body.candidates ?? []).map((c: Record<string, string>) => `${c.id} | ${c.title} | ${c.company} | ${c.location ?? ''}`).join('\n');
      const t = await claude(`Profil candidat : ${JSON.stringify(body.profile)}
Annonces candidates (id | titre | entreprise | lieu) :
${list}

Tu es recruteur senior. Garde uniquement les annonces que ce candidat pourrait réellement occuper : même métier ou métier voisin direct, niveau compatible, lieu atteignable. Un mot commun dans l'intitulé (ex. « senior », « ingénieur », « manager ») ne suffit jamais. Score : 80-100 = correspond très bien, 60-79 = crédible, 50-59 = à la limite ; n'inclus rien en dessous de 50. Il est normal et préférable de renvoyer une liste vide si rien ne correspond. Maximum 15. Réponds uniquement en JSON strict : [{"id":"…","score":0-100,"why":"une phrase en français expliquant le lien métier"}], trié par score décroissant, ou [] si aucune.`);
      return json({ matches: parseJson(t) });
    }
    if (body.action === 'enrich') {
      // Numéro public de l'entreprise (standard ou RH), trouvé par recherche web.
      const t = await claude(`Trouve le numéro de téléphone public principal en Suisse de l'entreprise « ${String(body.company ?? '').slice(0, 120)} »${body.location ? ` (annonce située à ${String(body.location).slice(0, 80)})` : ''}. Privilégie le standard du site suisse le plus proche du lieu, ou le service RH s'il est publié. Uniquement des numéros d'entreprise publiés (site officiel, registre, annuaire professionnel), jamais un numéro personnel.
Termine ta réponse par une seule ligne JSON strict : {"phone":"+41 xx xxx xx xx" ou null,"website":"https://…" ou null,"source":"URL où le numéro figure" ou null}`, 8000, [{ type: 'web_search_20250305', name: 'web_search', max_uses: 3, user_location: { type: 'approximate', country: 'CH' } }]);
      const m = t.match(/\{[^{}]*"phone"[^{}]*\}/g);
      const r = m ? JSON.parse(m[m.length - 1]) : { phone: null };
      if (r.phone && !/^[+0][\d\s().-]{8,}$/.test(String(r.phone).trim())) r.phone = null;
      return json(r);
    }
    if (body.action === 'tfcv') {
      // CV au format TalentFlux, anonymisé, en JSON structuré (mis en page par le Radar).
      const t = await claude(`Tu prépares la version anonymisée d'un CV au format du cabinet TalentFlux (Suisse romande), en français, pour la présenter à une entreprise cliente.
Règles d'anonymisation : aucun nom, prénom, photo, adresse, téléphone, e-mail, lien LinkedIn, date de naissance, âge, état civil ni nationalité. Remplace chaque employeur par une description de son secteur et de sa taille (ex. « Groupe chimique international (spécialités) », « Laboratoire CRO spécialisé électrochimiluminescence »), en gardant la ville et le pays. Remplace les écoles par une description (ex. « Université française de rang international », « Grande école d'ingénieurs, France »). Écriture inclusive avec point médian quand le genre n'est pas utile (« Basé·e », « Docteur·e »), sauf si le CV l'indique clairement. Garde les intitulés de poste, les dates (mois abrégé + année, ex. « Nov. 2024 – Présent »), les chiffres, les certifications et les compétences : c'est ce qui vend le profil. Reformule les réalisations en puces courtes et factuelles, sans rien inventer.
Réponds uniquement en JSON strict :
{"domain":"domaine en 1 à 3 mots, ex. Affaires réglementaires","title":"intitulé principal du profil","tagline":"3 à 5 axes séparés par « · », ex. Regulatory strategy · Product stewardship","badge":"1 ligne : lieu / permis / mobilité, ex. Basé·e en Suisse romande · Travail sans sponsoring","summary":"4 à 6 phrases","expertise":["8 à 16 compétences courtes"],"experienceTitle":"Expérience professionnelle ou Expérience scientifique","experience":[{"role":"","dates":"","org":"description anonyme","place":"Ville, Pays","bullets":[""]}],"highlightsTitle":"titre d'une section de réalisations marquantes ou null","highlights":[{"title":"","text":""}],"extraTitle":"titre d'une expérience complémentaire (ex. Expérience clinique complémentaire) ou null","extra":[{"role":"","dates":"","org":"","place":"","bullets":[""]}],"education":[{"degree":"","school":"description anonyme","years":"","note":"spécialisation ou null"}],"certifications":[{"title":"","items":[""]}],"skillsTitle":"Langues & systèmes ou Méthodes & compétences techniques","languages":[{"lang":"","level":""}],"skills":[{"label":"ex. Systèmes","text":""}]}

CV :
${String(body.text ?? '').slice(0, 16000)}`, 16000);
      return json({ cv: parseJson(t) });
    }
    if (body.action === 'tfcv_tr') {
      // Traduction d'un CV TalentFlux (JSON) dans une langue parlée par le candidat.
      const names: Record<string, string> = { en: 'anglais (British English, ton CV professionnel)', de: 'allemand (Hochdeutsch, usage suisse : ss au lieu de ß)', it: 'italien (usage suisse)' };
      const lang = String(body.lang ?? '');
      if (!names[lang]) return json({ error: 'Langue non prise en charge' }, 400);
      const t = await claude(`Traduis ce CV anonymisé en ${names[lang]}. Garde exactement la même structure JSON et les mêmes clés ; traduis toutes les valeurs texte (titres de section, intitulés, puces, niveaux de langue, mois des dates), sans rien ajouter ni retirer. Garde tels quels les noms propres de normes, certifications, logiciels et intitulés de poste déjà en anglais. Écriture neutre quant au genre. Réponds uniquement avec le JSON.

${JSON.stringify(body.cv ?? {}).slice(0, 30000)}`, 16000);
      return json({ cv: parseJson(t) });
    }
    if (body.action === 'xray') {
      // Requêtes Google « X-ray » sur les profils LinkedIn publics, à partir d'une offre d'emploi.
      const j = body.job ?? {};
      const t = await claude(`Tu es sourceur·euse en recrutement en Suisse romande. À partir de cette offre, écris 3 requêtes Google pour trouver des profils LinkedIn publics de candidat·e·s qui occupent aujourd'hui un poste proche, de préférence dans la région du poste.
Règles : chaque requête commence par site:ch.linkedin.com/in ; utilise des guillemets et OR pour les intitulés en français ET en anglais ; ajoute 1 à 3 compétences clés ; ajoute la zone, toujours limitée aux cantons de Vaud, Genève, Fribourg, Neuchâtel et Valais (ex. (Lausanne OR Genève OR Vaud), ou pour toute la région (Vaud OR Genève OR Fribourg OR Neuchâtel OR Valais)) ; jamais Berne, Jura, Zurich ni d'autres cantons ; exclus le bruit avec -jobs -emploi -recrutement ; 32 mots maximum par requête ; de la plus précise à la plus large. N'ajoute jamais le nom de l'entreprise qui recrute.
Réponds uniquement en JSON strict : {"queries":["…","…","…"],"titles":["intitulés visés"],"skills":["compétences clés"]}

Offre : ${String(j.title ?? '').slice(0, 200)} — ${String(j.company ?? '')} — ${String(j.location ?? '')}
${String(j.description ?? '').slice(0, 4000)}`, 6000);
      return json(parseJson(t));
    }
    if (body.action === 'rank_people') {
      // Note des profils trouvés (titre + extrait Google) par rapport au poste.
      const j = body.job ?? {};
      const list = (body.people ?? []).slice(0, 60).map((p: Record<string, string>) => `${p.id} | ${p.name} | ${p.headline} | ${String(p.snippet ?? '').slice(0, 220)}`).join('\n');
      const t = await claude(`Poste : ${String(j.title ?? '')} — ${String(j.location ?? '')}
${String(j.description ?? '').slice(0, 2500)}

Profils LinkedIn publics trouvés (id | nom | titre | extrait) :
${list}

Note chaque profil de 0 à 100 selon sa pertinence pour ce poste : métier et niveau d'après le titre et l'extrait, secteur, localisation : le profil doit être basé dans les cantons de Vaud, Genève, Fribourg, Neuchâtel ou Valais ; un profil situé ailleurs (Berne, Jura, Zurich, France voisine, etc.) ne dépasse pas 40. Ne devine rien qui n'est pas écrit. Réponds uniquement en JSON strict : [{"id":"…","score":0-100,"why":"une phrase en français"}].`, 8000);
      return json({ ranks: parseJson(t) });
    }
    if (body.action === 'pitch') {
      const t = await claude(String(body.prompt ?? '').slice(0, 8000), 8000);
      return json({ text: t.trim() });
    }
    return json({ error: 'Action inconnue' }, 400);
  } catch (e) {
    return json({ error: (e as Error).message }, 500);
  }
});
