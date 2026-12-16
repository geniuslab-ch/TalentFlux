import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import EnWrapper from "@/components/EnWrapper";
import TalentFluxAssociations from "@/components/pages/TalentFluxAssociations";

export const metadata: Metadata = {
  title: "Recruitment for Non-profits in French-speaking Switzerland | Reduced fee",
  description: "Recruitment for associations, foundations and non-profit organisations in French-speaking Switzerland: reduced flat fee of CHF 3,000, paid only on hire, 3-month replacement guarantee.",
  alternates: {
    canonical: "https://talentflux.ch/en/nonprofits",
    languages: {
      fr: "https://talentflux.ch/associations",
      en: "https://talentflux.ch/en/nonprofits",
      "x-default": "https://talentflux.ch/associations",
    },
  },
  openGraph: {
    title: "Recruitment for Non-profits | TalentFlux",
    description: "Reduced flat fee of CHF 3,000 for associations, foundations and NGOs. Fees only on hire.",
    url: "https://talentflux.ch/en/nonprofits",
    type: "website",
    locale: "en_CH",
  },
};

export default function NonprofitsPage() {
  return (
    <>
      <JsonLd
        serviceType="Recruitment for associations, foundations and non-profit organisations"
        sectorSlug="en/nonprofits"
        areaServed={["French-speaking Switzerland", "Vaud", "Geneva", "Fribourg", "Valais", "Neuchâtel", "Jura"]}
      />
      <EnWrapper>
        <TalentFluxAssociations />
      </EnWrapper>
    </>
  );
}
