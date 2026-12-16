// Server Component — PAS de "use client"
import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import TalentFluxAssociations from "@/components/pages/TalentFluxAssociations";

export const metadata: Metadata = {
  title: "Recrutement pour associations et fondations en Suisse romande | Tarif réduit",
  description: "Recrutement pour associations, fondations et organisations à but non lucratif en Suisse romande : forfait fixe réduit de CHF 3'000, payé uniquement à l'engagement, garantie de remplacement de 3 mois.",
  alternates: {
    canonical: "https://talentflux.ch/associations",
    languages: {
      fr: "https://talentflux.ch/associations",
      en: "https://talentflux.ch/en/nonprofits",
      "x-default": "https://talentflux.ch/associations",
    },
  },
  openGraph: {
    title: "Recrutement pour associations | TalentFlux",
    description: "Forfait fixe réduit de CHF 3'000 pour les associations, fondations et ONG. Honoraires uniquement en cas d'engagement.",
    url: "https://talentflux.ch/associations",
    type: "website",
    locale: "fr_CH",
  },
  keywords: [
    "recrutement association Suisse", "recrutement fondation Suisse romande", "recrutement ONG",
    "recrutement organisation à but non lucratif", "directeur association recrutement", "responsable de projets association",
  ],
};

export default function AssociationsPage() {
  return (
    <>
      <JsonLd
        serviceType="Recrutement pour associations, fondations et organisations à but non lucratif"
        sectorSlug="associations"
        areaServed={["Suisse romande", "Vaud", "Genève", "Fribourg", "Valais", "Neuchâtel", "Jura"]}
      />
      <TalentFluxAssociations />
    </>
  );
}
