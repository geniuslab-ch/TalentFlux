import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import EnWrapper from "@/components/EnWrapper";
import TalentFluxImmobilier from "@/components/pages/TalentFluxImmobilier";

export const metadata: Metadata = {
  title: "Real Estate Recruitment Switzerland | Property managers, brokers",
  description: "Recruitment for property-management agencies in French-speaking Switzerland: property managers, lease and condominium administrators, accountants, brokers. Success-based fees, 3-month guarantee.",
  alternates: {
    canonical: "https://talentflux.ch/en/real-estate",
    languages: {
      fr: "https://talentflux.ch/immobilier",
      en: "https://talentflux.ch/en/real-estate",
      "x-default": "https://talentflux.ch/immobilier",
    },
  },
  openGraph: {
    title: "Real Estate Recruitment Switzerland | TalentFlux",
    description: "Property managers, lease and condominium administrators, accountants, brokers. Fees only on hire.",
    url: "https://talentflux.ch/en/real-estate",
    type: "website",
    locale: "en_CH",
  },
};

export default function RealEstatePage() {
  return (
    <>
      <JsonLd
        serviceType="Real-estate and property-management recruitment"
        sectorSlug="en/real-estate"
        areaServed={["French-speaking Switzerland", "Vaud", "Geneva", "Fribourg", "Valais", "Neuchâtel", "Jura"]}
      />
      <EnWrapper>
        <TalentFluxImmobilier />
      </EnWrapper>
    </>
  );
}
