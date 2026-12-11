import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// Storage no-op : évite tout accès à localStorage côté serveur (Node.js)
// Safe pour SSR, CSR, et Edge Functions
const noopStorage = {
  getItem: (_key: string): string | null => null,
  setItem: (_key: string, _value: string): void => {},
  removeItem: (_key: string): void => {},
};

// Message clair quand le serveur est injoignable (Safari : « TypeError: Load failed »,
// Chrome : « Failed to fetch »). Renvoyé comme réponse HTTP 503 afin que tous les
// formulaires affichent ce texte via error.message, sans modifier chaque page.
const isEn = () => typeof window !== "undefined" && window.location.pathname.startsWith("/en");
const unreachable = () => isEn()
  ? "We couldn't send your message (connection problem). Please try again in a moment, or write to info@talentflux.ch or call 078 637 25 53."
  : "Envoi impossible (problème de connexion). Réessayez dans un instant, ou écrivez-nous à info@talentflux.ch ou appelez le 078 637 25 53.";

const safeFetch: typeof fetch = async (input, init) => {
  if (!url || !key) {
    console.error("[TalentFlux] NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY manquantes : les formulaires ne peuvent pas envoyer.");
    return new Response(JSON.stringify({ message: unreachable() }), { status: 503, headers: { "Content-Type": "application/json" } });
  }
  try {
    return await fetch(input, init);
  } catch (err) {
    console.error("[TalentFlux] Supabase injoignable :", err);
    return new Response(JSON.stringify({ message: unreachable() }), { status: 503, headers: { "Content-Type": "application/json" } });
  }
};

export const supabase = createClient(
  url || "https://placeholder.supabase.co",
  key || "placeholder-anon-key",
  {
    global: { fetch: safeFetch },
    auth: {
      persistSession:      false, // pas de stockage de session
      autoRefreshToken:    false, // pas de refresh automatique
      detectSessionInUrl:  false, // pas de lecture de l'URL
      storage:             noopStorage, // JAMAIS localStorage
    },
  }
);
