import type { Metadata } from "next";
import Home from "@/components/pages/Home";
import EnWrapper from "@/components/EnWrapper";

export const metadata: Metadata = {
  title: "Specialized Recruitment Agency in Switzerland",
  description: "TalentFlux: specialized recruitment agency in Switzerland — IT, Finance, Engineering, Telecom, Pharma & Life Sciences, Law & Compliance, Construction & Architecture, Real Estate, Landscaping. Student and graduate recruitment. Yverdon-les-Bains.",
  alternates: {
    canonical: "https://talentflux.ch/en",
    languages: { fr: "https://talentflux.ch", en: "https://talentflux.ch/en" },
  },
};

export default function HomeEnPage() {
  return (
    <EnWrapper>
      <Home />
    </EnWrapper>
  );
}
