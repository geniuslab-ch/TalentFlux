import type { Metadata } from "next";
import Home from "@/components/pages/Home";

export const metadata: Metadata = {
  title: "TalentFlux — Recrutement Spécialisé en Suisse",
  description: "Agence de recrutement spécialisée en Suisse : IT, Finance, Ingénierie, Télécommunications, Pharma & Life Sciences, Droit & Compliance, BTP & Architecture, Immobilier, Paysagisme. Recrutement d'étudiants et de jeunes diplômés. Yverdon-les-Bains.",
  alternates: { canonical: "https://talentflux.ch" },
  openGraph: {
    title: "TalentFlux — Recrutement Spécialisé en Suisse",
    description: "Agence de recrutement spécialisée en Suisse : IT, Finance, Ingénierie, Télécommunications, Pharma, Droit, BTP, Immobilier, Paysagisme et jeunes diplômés.",
    url: "https://talentflux.ch",
    type: "website",
    locale: "fr_CH",
  },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  return <Home />;
}
