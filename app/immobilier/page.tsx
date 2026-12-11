// Server Component — PAS de "use client"
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import TalentFluxImmobilier from "@/components/pages/TalentFluxImmobilier";

export const metadata: Metadata = {
  title: "Recrutement Immobilier Suisse romande | Gérants, courtiers, PPE",
  description: "Recrutement pour régies et gérances en Suisse romande : gérants d'immeubles, gestionnaires de bail et de PPE, comptables immobiliers, courtiers. Honoraires au succès, garantie 3 mois.",
  alternates: {
    canonical: "https://talentflux.ch/immobilier",
    languages: {
      fr: "https://talentflux.ch/immobilier",
      en: "https://talentflux.ch/en/real-estate",
      "x-default": "https://talentflux.ch/immobilier",
    },
  },
  openGraph: {
    title: "Recrutement Immobilier Suisse romande | TalentFlux",
    description: "Gérants d'immeubles, gestionnaires de bail et de PPE, comptables immobiliers, courtiers. Honoraires uniquement en cas d'engagement.",
    url: "https://talentflux.ch/immobilier",
    type: "website",
    locale: "fr_CH",
  },
  keywords: [
    "recrutement immobilier Suisse", "recrutement gérant d'immeubles", "recrutement régie Vaud",
    "gestionnaire de bail", "gestionnaire PPE", "comptable immobilier", "courtier immobilier recrutement",
    "brevet fédéral gérant d'immeubles", "chasse de têtes immobilier Genève",
  ],
};

export default function ImmobilierPage() {
  return (
    <>
      <JsonLd
        serviceType="Recrutement immobilier, régies et gérances"
        sectorSlug="immobilier"
        areaServed={["Suisse romande", "Vaud", "Genève", "Fribourg", "Valais", "Neuchâtel", "Jura"]}
      />
      <TalentFluxImmobilier />
    </>
  );
}
