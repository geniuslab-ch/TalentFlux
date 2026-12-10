import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import EnWrapper from "@/components/EnWrapper";
import TalentFluxGraduates from "@/components/pages/TalentFluxGraduates";

export const metadata: Metadata = {
  title: "Student & Graduate Recruitment Switzerland",
  description:
    "TalentFlux connects students and recent graduates (UAS, EPF, universities, federal diplomas) with employers in French-speaking Switzerland: internships, first permanent roles, graduate programmes. Free for candidates.",
  alternates: {
    canonical: "https://talentflux.ch/en/graduates",
    languages: {
      fr: "https://talentflux.ch/etudiants",
      en: "https://talentflux.ch/en/graduates",
      "x-default": "https://talentflux.ch/etudiants",
    },
  },
  openGraph: {
    title: "Student & Graduate Recruitment Switzerland | TalentFlux",
    description: "From degree to first job: internships, first permanent roles and graduate programmes in French-speaking Switzerland. Free for candidates.",
    url: "https://talentflux.ch/en/graduates",
    type: "website",
    locale: "en_CH",
  },
};

export default function GraduatesEnPage() {
  return (
    <EnWrapper>
      <JsonLd
        serviceType="Student and graduate recruitment"
        sectorSlug="en/graduates"
        areaServed={["French-speaking Switzerland", "Vaud", "Geneva", "Fribourg", "Valais", "Neuchâtel", "Jura", "Switzerland"]}
      />
      <TalentFluxGraduates />
    </EnWrapper>
  );
}
