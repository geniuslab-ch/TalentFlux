# Radar TalentFlux

Outil privé de prospection, servi sur **https://talentflux.ch/admin/radar** (connexion partagée avec `/admin`, compte Supabase info@talentflux.ch).

Il regroupe les offres d'emploi (Indeed, LinkedIn, jobs.ch, jobup.ch), suit les entreprises dans un mini-CRM (cold, warm, hot ; une entreprise cold réapparaît seulement si une de ses annonces est ouverte depuis 3 semaines ou plus), et rapproche des CV des annonces ouvertes.

## Où est quoi

| Élément | Emplacement |
|---|---|
| Interface (HTML + JS, sans build) | `public/admin/radar/` (`index.html`, `app.js`, `config.js`) |
| Route `/admin/radar` | `next.config.js` (rewrite) |
| Connexion | `components/pages/Admin.jsx` (Supabase Auth, session partagée) |
| Base de données | `radar/supabase/radar-talentflux.sql` (tables `radar_*`, annonces de départ) |
| Fonctions Supabase | `radar/supabase/functions/ai` (CV, matching, e-mails) et `search-now` (recherche immédiate) |
| Mise à jour quotidienne | `.github/workflows/radar-daily.yml` → `radar/scripts/refresh.mjs` |
| Sources Apify | `radar/scripts/sources.mjs` (aussi recopié en tête de `search-now/index.ts`) |

## Réglages

- Supabase → Edge Functions → Secrets : `ANTHROPIC_API_KEY`, `APIFY_TOKEN`.
- GitHub → Settings → Secrets → Actions : `APIFY_TOKEN`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`.
- Accès : `insert into public.radar_members (email) values ('autre@talentflux.ch');` (le compte doit aussi exister dans Supabase Auth).

## Changer une source Apify

Modifier l'Actor ou ses paramètres dans `radar/scripts/sources.mjs`, puis reporter le même changement dans la partie « Sources » de `radar/supabase/functions/search-now/index.ts` et la redéployer dans Supabase.
