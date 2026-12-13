// Clés publiques Supabase (protégées par les règles d'accès de la base, elles peuvent être dans le code).
export const SUPABASE_URL = 'https://aaknzniigmmrdjlakiry.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_rWLIsbw7J42d4a85buHvSg_z0XiPKrt';

// Adresse de connexion externe (laisser null pour utiliser l'écran de connexion de l'outil).
export const LOGIN_URL = '/admin?next=/admin/radar';

// Adresses des fonctions Supabase (Edge Functions → URL). À changer seulement si une fonction est recréée sous une autre adresse.
export const FN_AI = 'ai';
export const FN_SEARCH = 'search-now';
