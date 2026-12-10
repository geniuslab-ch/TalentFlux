import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import TalentFluxGraduates from "@/components/pages/TalentFluxGraduates";

export const metadata: Metadata = {
  title: "Recrutement étudiants & jeunes diplômés Suisse romande",
  description:
    "TalentFlux met en relation étudiants et jeunes diplômés (HES, EPF, universités, brevets fédéraux) avec des employeurs en Suisse romande : stages, premiers CDI, programmes de relève. Gratuit pour les candidats.",
  alternates: {
    canonical: "https://talentflux.ch/etudiants",
    languages: {
      fr: "https://talentflux.ch/etudiants",
      en: "https://talentflux.ch/en/graduates",
      "x-default": "https://talentflux.ch/etudiants",
    },
  },
  openGraph: {
    title: "Recrutement étudiants & jeunes diplômés | TalentFlux",
    description: "Du diplôme au premier poste : stages, premiers CDI et programmes de relève en Suisse romande. Gratuit pour les candidats.",
    url: "https://talentflux.ch/etudiants",
    type: "website",
    locale: "fr_CH",
  },
  keywords: [
    "recrutement jeunes diplômés Suisse romande", "premier emploi diplômé HES", "stage Suisse romande",
    "recrutement étudiants Vaud", "programme graduate Suisse", "placement jeunes diplômés",
  ],
};

export default function EtudiantsPage() {
  return (
    <>
      <JsonLd
        serviceType="Recrutement d'étudiants et de jeunes diplômés"
        sectorSlug="etudiants"
        areaServed={["Suisse romande", "Vaud", "Genève", "Fribourg", "Valais", "Neuchâtel", "Jura", "Suisse"]}
      />
      <TalentFluxGraduates />
    </>
  );
}
