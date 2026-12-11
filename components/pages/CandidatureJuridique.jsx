"use client";
import InlineStyle from "@/components/InlineStyle";
import { useMobile } from "@/utils/responsive";
import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Scale, Clock, Users, CheckCircle } from "lucide-react";
import CandidatureForm from "@/components/CandidatureForm";

const GradientText = ({ children }) => (
  <span style={{ background: "linear-gradient(135deg, #748FFC, #3B5BDB, #2C3E80)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
    {children}
  </span>
);

const THEME = {
  accent: "#748FFC",
  btnGradient: "linear-gradient(135deg, #1B2A52, #2C3E80, #3B5BDB)",
  btnShadow: "0 4px 24px rgba(116,143,252,0.4)",
  btnTextColor: "#fff",
};

const LABELS = {
  submitBtn: "Soumettre ma candidature Juridique",
};

export default function CandidatureJuridique() {
  const { isMobile, isTablet } = useMobile();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  return (
    <div style={{ background: "#0B0F1A", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", color: "#F1F5F9" }}>
      <InlineStyle>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        ::selection { background: rgba(116,143,252,0.3); color: #fff; }
        input::placeholder, textarea::placeholder { color: #334155; }
        .dot-grid-juridique {
          background-image: linear-gradient(rgba(27,42,82,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(27,42,82,.04) 1px, transparent 1px);
          background-size: 52px 52px;
        }
      `}</InlineStyle>

      {/* NAV */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: "0 2rem", height: 68,
        background: scrolled ? "rgba(11,15,26,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(20px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(255,255,255,0.06)" : "none",
        transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Link href="/juridique" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", color: "#94A3B8", transition: "color .2s" }}
          onMouseEnter={e => e.currentTarget.style.color = "#F1F5F9"}
          onMouseLeave={e => e.currentTarget.style.color = "#94A3B8"}>
          <ArrowLeft size={17} /><span style={{ fontSize: ".88rem" }}>Retour</span>
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/logo.png" onError={(e) => e.target.style.display="none"} alt="TalentFlux" style={{ height: 36, objectFit: "contain" }} />
          <span style={{ fontSize: ".58rem", fontWeight: 700, letterSpacing: ".12em", color: "#748FFC", background: "rgba(116,143,252,.1)", border: "1px solid rgba(116,143,252,.3)", borderRadius: 4, padding: "2px 7px" }}>Juridique</span>
        </div>
      </nav>

      {/* HERO */}
      <div className="dot-grid-juridique" style={{ padding: "100px 2rem 48px", textAlign: "center", position: "relative" }}>
        <div style={{ position: "absolute", top: "10%", left: "10%", width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, rgba(27,42,82,.1), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: 0, right: "8%", width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle, rgba(116,143,252,.07), transparent 70%)", pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "rgba(116,143,252,.08)", border: "1px solid rgba(116,143,252,.25)", borderRadius: 100, padding: "6px 18px", marginBottom: 24 }}>
            <Scale size={13} style={{ color: "#748FFC" }} />
            <span style={{ color: "#94A3B8", fontSize: ".78rem", fontWeight: 500 }}>Candidature Droit & Compliance · TalentFlux Suisse</span>
          </div>
          <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.8rem,4vw,3rem)", fontWeight: 800, lineHeight: 1.12, marginBottom: 16 }}>
            Votre expertise juridique.<br /><GradientText>Rejoignez le Flux Droit.</GradientText>
          </h1>
          <p style={{ color: "#94A3B8", fontSize: ".97rem", lineHeight: 1.8, maxWidth: 520, margin: "0 auto 36px" }}>
            Remplissez ce formulaire une seule fois. Nous matchons votre profil avec les mandats Droit & Compliance de nos clients en Suisse.
          </p>
          <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
            {[
              [CheckCircle, "Réponse sous 48h"],
              [Clock, "5 min à remplir"],
              [Users, "Réseau de 20+ clients juridiques"],
            ].map(([Icon, text], i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <Icon size={14} style={{ color: "#748FFC" }} />
                <span style={{ color: "#64748B", fontSize: ".82rem" }}>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FORM */}
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "0 2rem 80px" }}>
        <div style={{ background: "rgba(15,23,42,0.9)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 24, overflow: "hidden", boxShadow: "0 0 60px rgba(27,42,82,0.07)" }}>
          <div style={{ padding: "16px 24px", background: "rgba(116,143,252,.05)", borderBottom: "1px solid rgba(255,255,255,.07)", display: "flex", alignItems: "center", gap: 8 }}>
            <Scale size={14} style={{ color: "#748FFC" }} />
            <span style={{ color: "#475569", fontSize: ".75rem", fontWeight: 600 }}>CANDIDATURE CONFIDENTIELLE · TRAITEMENT SOUS 48H</span>
          </div>
          <div style={{ padding: 28 }}>
            <CandidatureForm secteur="Juridique" theme={THEME} labels={LABELS} />
          </div>
        </div>
      </div>
    </div>
  );
}
