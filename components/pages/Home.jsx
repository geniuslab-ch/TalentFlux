"use client";
import InlineStyle from "@/components/InlineStyle";
import { useState, useEffect, useRef } from "react";
import { useMobile } from "@/utils/responsive";
import { useLang } from "@/contexts/LangContext";
import Link from "next/link";
import {
  ArrowRight, CheckCircle, ChevronDown, Star,
  Phone, Mail, MapPin, Users, Shield, Clock,
  Terminal, FlaskConical, Cpu, Leaf, Signal, Landmark,
  Scale, HardHat, GraduationCap, Building2, HeartHandshake } from "lucide-react";
import { supabase } from "@/lib/supabase";

// ── Intersection observer ────────────────────────────────────
const useInView = (t = 0.12) => {
  const ref = useRef(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setV(true); }, { threshold: t });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);
  return [ref, v];
};

// ── 9 verticales — classées par cluster ──────────────────────
const VERTICALS = [
  {
    key: "it",
    icon: Terminal,
    label: "IT & Digital",
    tag: "Tech",
    accent: "#38BDF8",
    accentD: "#2563EB",
    grad: "linear-gradient(135deg,#2563EB,#0EA5E9,#38BDF8)",
    bg: "rgba(14,165,233,.06)",
    border: "rgba(56,189,248,.25)",
    path: "/it",
    candidature: "/candidature/it",
    pitch: "Dev, DevOps, Data, Cloud, Sécurité",
    detail: "Full-stack, architectes cloud, ingénieurs ML, RSSI — profils tech pris d'assaut par les scale-ups et grands groupes suisses.",
    stats: [["55","profils IT placés"],["48h","délai moyen"],["CDI & Freelance","tous contrats"]],
    metiers: ["Développeur Full-Stack","DevOps / SRE","Data Engineer","Cloud Architect","Tech Lead","RSSI / Cybersécurité"],
  },
  {
    key: "finance",
    icon: Landmark,
    label: "Finance & Contrôle",
    tag: "Finance",
    accent: "#D4AF5A",
    accentD: "#B4913C",
    grad: "linear-gradient(135deg,#B4913C,#D4AF5A,#E8C97A)",
    bg: "rgba(212,175,90,.06)",
    border: "rgba(212,175,90,.25)",
    path: "/finance",
    candidature: "/candidature/finance",
    pitch: "CFO, Contrôle de gestion, Audit, AR, Trésorerie",
    detail: "Experts financiers bilingues maîtrisant Swiss GAAP, IFRS et les exigences FINMA. Du CFO au chef comptable en consolidation.",
    stats: [["Swiss GAAP","& IFRS"],["Geneva, Zurich","& Vaud"],["Big4 & PME","tous contextes"]],
    metiers: ["CFO / Direction financière","Contrôle de gestion","Audit interne / externe","Trésorerie","M&A","Compliance FINMA"],
  },
  {
    key: "ingenierie",
    icon: Cpu,
    label: "Ingénierie & Technique",
    tag: "Ingénierie",
    accent: "#818CF8",
    accentD: "#4F46E5",
    grad: "linear-gradient(135deg,#4F46E5,#818CF8,#A5B4FC)",
    bg: "rgba(129,140,248,.06)",
    border: "rgba(129,140,248,.25)",
    path: "/ingenierie",
    candidature: "/candidature/ingenierie",
    pitch: "Mécanique, Automation, MedTech, Électronique, R&D",
    detail: "Ingénieurs spécialisés dans les normes suisses ISO 13485, MDR, IEC 62304. Horlogerie, MedTech, automation industrielle.",
    stats: [["ISO 13485","& MDR"],["Horlogerie","& MedTech"],["R&D & Production","tous niveaux"]],
    metiers: ["Ingénieur mécanique","Automation / PLC","Qualité / Réglementaire","R&D / Innovation","Électronique embarqué","Validation"],
  },
  {
    key: "paysagisme",
    icon: Leaf,
    label: "Paysagisme",
    tag: "Paysage",
    accent: "#22C55E",
    accentD: "#15803D",
    grad: "linear-gradient(135deg,#15803D,#22C55E,#4ADE80)",
    bg: "rgba(34,197,94,.06)",
    border: "rgba(34,197,94,.25)",
    path: "/paysagisme",
    candidature: "/candidature/paysagisme",
    pitch: "CFC, Arboristes ISA/ECC, Chefs de chantier, Conducteurs",
    detail: "Paysagistes CFC, arboristes certifiés ISA/ECC, maçons paysagistes, chefs de chantier — profils terrain introuvables via les portails classiques.",
    stats: [["CFC & ISA","certifications"],["Suisse romande","& alémanique"],["CDI & Saison","tous contrats"]],
    metiers: ["Jardinier-paysagiste CFC","Arboriste-grimpeur ISA/ECC","Maçon paysagiste","Chef de chantier","Conducteur de travaux","Technicien irrigation"],
  },
  {
    key: "telecom",
    icon: Signal,
    label: "Télécommunications",
    tag: "Télécom",
    accent: "#0EA5E9",
    accentD: "#0369A1",
    grad: "linear-gradient(135deg,#0369A1,#0EA5E9,#38BDF8)",
    bg: "rgba(14,165,233,.06)",
    border: "rgba(14,165,233,.25)",
    path: "/telecom",
    candidature: "/candidature/telecom",
    pitch: "RNI/ORNI, RF Planning, Réseau IP, 5G, Fibre, VoIP",
    detail: "Spécialistes RNI, RF planners, ingénieurs réseau IP (CCNP/CCIE), techniciens fibre, pilotes drone OFAC — des profils introuvables via une annonce générique.",
    stats: [["ORNI & 5G","expertise",""],["5-8 jours","délai spécialisé"],["Swisscom, Sunrise","Salt & CDMO"]],
    metiers: ["Spécialiste RNI / ORNI","RF Planner / 5G","Ingénieur réseau IP","Technicien fibre","Ingénieur VoIP","Pilote drone OFAC"],
  },
  {
    key: "pharma",
    icon: FlaskConical,
    label: "Pharma & Life Sciences",
    tag: "Pharma",
    accent: "#C026D3",
    accentD: "#7C3AED",
    grad: "linear-gradient(135deg,#7C3AED,#C026D3,#E879F9)",
    bg: "rgba(192,38,211,.06)",
    border: "rgba(232,121,249,.25)",
    path: "/pharma",
    candidature: "/candidature/pharma",
    pitch: "QA/QC, Affaires Réglementaires, GMP, Validation, PV",
    detail: "QA Managers, Responsible Person, experts AR, ingénieurs validation IQ/OQ/PQ — profils maîtrisant Swissmedic, ICH Q9 et les Annex GMP.",
    stats: [["Swissmedic","& EMA"],["6-10 jours","délai RP / Head QA"],["CDMO & Biotech","tous contextes"]],
    metiers: ["QA Manager / Director","Responsible Person","Affaires Réglementaires","Ingénieur Validation","Pharmacovigilance","R&D / Formulation"],
  },
  {
    key: "juridique",
    icon: Scale,
    label: "Droit & Compliance",
    tag: "Juridique",
    accent: "#748FFC",
    accentD: "#3B5BDB",
    grad: "linear-gradient(135deg,#1B2A52,#2C3E80,#3B5BDB)",
    bg: "rgba(116,143,252,.06)",
    border: "rgba(116,143,252,.25)",
    path: "/juridique",
    candidature: "/candidature/juridique",
    pitch: "GC, Avocats brevetés, Compliance FINMA, DPO nLPD",
    detail: "General Counsel, avocats d'affaires, compliance officers FINMA, DPO certifiés nLPD/RGPD — profils soumis au secret professionnel, approchés par le réseau uniquement.",
    stats: [["Brevet", "& barreau vérifié"],["6-10 jours","délai GC / Head Legal"],["NDA","si requis"]],
    metiers: ["General Counsel","Avocat d'affaires","Compliance Officer FINMA","DPO / Data Privacy","Contract Manager","Médiateur accrédité"],
  },
  {
    key: "btp",
    icon: HardHat,
    label: "BTP & Architecture",
    tag: "BTP",
    accent: "#FB923C",
    accentD: "#C2410C",
    grad: "linear-gradient(135deg,#92400E,#C2410C,#F97316)",
    bg: "rgba(249,115,22,.06)",
    border: "rgba(251,146,60,.25)",
    path: "/btp",
    candidature: "/candidature/btp",
    pitch: "Chefs de chantier, Architectes SIA, Ingénieurs civils, CVSE",
    detail: "Chefs de chantier seniors, architectes SIA, ingénieurs civils, spécialistes Minergie et responsables HSE OTConst — profils retenus avant même d'être disponibles.",
    stats: [["SIA 118","& OTConst"],["48h","premiers profils"],["Minergie","& CECB"]],
    metiers: ["Chef de chantier","Directeur de travaux","Architecte SIA","Ingénieur civil / structure","Ingénieur CVSE","Responsable HSE"],
  },
  {
    key: "immobilier",
    icon: Building2,
    label: "Immobilier",
    tag: "Immobilier",
    accent: "#F472B6",
    accentD: "#BE185D",
    grad: "linear-gradient(135deg,#9D174D,#DB2777,#F472B6)",
    bg: "rgba(244,114,182,.06)",
    border: "rgba(244,114,182,.25)",
    path: "/immobilier",
    candidature: "/immobilier#contact",
    pitch: "Gérants d'immeubles, gestionnaires de bail et de PPE, comptables, courtiers",
    detail: "Gérants d'immeubles, gestionnaires de bail et de PPE, comptables immobiliers, courtiers et responsables techniques pour régies, gérances, promoteurs et propriétaires — profils en poste, approchés directement.",
    stats: [["Brevet","fédéral vérifié"],["48h","premiers profils"],["USPI","& APGCI"]],
    metiers: ["Gérant·e d'immeubles","Gestionnaire de bail","Gérant·e de PPE","Comptable immobilier","Courtier·ère","Responsable technique"],
  },
];

// ── Clusters SEO — groupement par affinité métier ─────────────
const CLUSTERS = [
  { key: "tech",      label: "Tech & Numérique",      color: "#38BDF8", desc: "Profils techniques & digitaux",          verticals: ["it", "telecom", "ingenierie"] },
  { key: "corporate", label: "Corporate & Compliance", color: "#D4AF5A", desc: "Finance, droit et réglementation",        verticals: ["finance", "juridique", "pharma"] },
  { key: "terrain",   label: "Construction & Immobilier", color: "#22C55E", desc: "Chantier, immobilier et extérieur",   verticals: ["btp", "immobilier", "paysagisme"] },
];

// ── EN versions ───────────────────────────────────────────────
const VERTICALS_EN = [
  { key:"it",          icon:Terminal,     label:"IT & Digital",           tag:"Tech",         accent:"#38BDF8", accentD:"#2563EB", grad:"linear-gradient(135deg,#2563EB,#0EA5E9,#38BDF8)", bg:"rgba(14,165,233,.06)", border:"rgba(56,189,248,.25)", path:"/en/it", candidature:"/candidature/it",
    pitch:"Dev, DevOps, Data, Cloud, Security",
    detail:"Full-stack, cloud architects, ML engineers, CISOs — tech profiles in high demand from Swiss scale-ups and large groups.",
    stats:[["55","IT profiles placed"],["48h","average lead time"],["Permanent & Freelance","all contracts"]],
    metiers:["Full-Stack Developer","DevOps / SRE","Data Engineer","Cloud Architect","Tech Lead","CISO / Cybersecurity"] },
  { key:"finance",     icon:Landmark,     label:"Finance & Control",       tag:"Finance",      accent:"#D4AF5A", accentD:"#B4913C", grad:"linear-gradient(135deg,#B4913C,#D4AF5A,#E8C97A)", bg:"rgba(212,175,90,.06)", border:"rgba(212,175,90,.25)", path:"/en/finance", candidature:"/candidature/finance",
    pitch:"CFO, Management Control, Audit, AR, Treasury",
    detail:"Bilingual finance experts mastering Swiss GAAP, IFRS and FINMA requirements. From CFO to consolidation chief accountant.",
    stats:[["Swiss GAAP","& IFRS"],["Geneva, Zurich","& Vaud"],["Big4 & SME","all contexts"]],
    metiers:["CFO / Financial Direction","Management Control","Internal / External Audit","Treasury","M&A","FINMA Compliance"] },
  { key:"ingenierie",  icon:Cpu,          label:"Engineering & Technical",  tag:"Engineering",  accent:"#818CF8", accentD:"#4F46E5", grad:"linear-gradient(135deg,#4F46E5,#818CF8,#A5B4FC)", bg:"rgba(129,140,248,.06)", border:"rgba(129,140,248,.25)", path:"/en/ingenierie", candidature:"/candidature/ingenierie",
    pitch:"Mechanical, Automation, MedTech, Electronics, R&D",
    detail:"Engineers specialised in Swiss standards ISO 13485, MDR, IEC 62304. Watchmaking, MedTech, industrial automation.",
    stats:[["ISO 13485","& MDR"],["Watchmaking","& MedTech"],["R&D & Production","all levels"]],
    metiers:["Mechanical Engineer","Automation / PLC","Quality / Regulatory","R&D / Innovation","Embedded Electronics","Validation"] },
  { key:"paysagisme",  icon:Leaf,         label:"Landscaping",             tag:"Landscape",    accent:"#22C55E", accentD:"#15803D", grad:"linear-gradient(135deg,#15803D,#22C55E,#4ADE80)", bg:"rgba(34,197,94,.06)", border:"rgba(34,197,94,.25)", path:"/en/paysagisme", candidature:"/candidature/paysagisme",
    pitch:"CFC, ISA/ECC Arborists, Site Managers, Supervisors",
    detail:"CFC landscapers, ISA/ECC certified arborists, landscape masons, site managers — field profiles impossible to find via standard portals.",
    stats:[["CFC & ISA","certifications"],["French & German","speaking Switzerland"],["Permanent & Seasonal","all contracts"]],
    metiers:["CFC Landscape Gardener","ISA/ECC Climbing Arborist","Landscape Mason","Site Manager","Works Supervisor","Irrigation Technician"] },
  { key:"telecom",     icon:Signal,       label:"Telecommunications",      tag:"Telecom",      accent:"#0EA5E9", accentD:"#0369A1", grad:"linear-gradient(135deg,#0369A1,#0EA5E9,#38BDF8)", bg:"rgba(14,165,233,.06)", border:"rgba(14,165,233,.25)", path:"/en/telecom", candidature:"/candidature/telecom",
    pitch:"RNI/ORNI, RF Planning, IP Network, 5G, Fibre, VoIP",
    detail:"RNI specialists, RF planners, IP network engineers (CCNP/CCIE), fibre technicians, OFAC drone pilots — profiles impossible to source via generic job postings.",
    stats:[["ORNI & 5G","expertise"],["5-8 days","specialised lead time"],["Swisscom, Sunrise","Salt & CDMO"]],
    metiers:["RNI / ORNI Specialist","RF Planner / 5G","IP Network Engineer","Fibre Technician","VoIP Engineer","OFAC Drone Pilot"] },
  { key:"pharma",      icon:FlaskConical, label:"Pharma & Life Sciences",   tag:"Pharma",       accent:"#C026D3", accentD:"#7C3AED", grad:"linear-gradient(135deg,#7C3AED,#C026D3,#E879F9)", bg:"rgba(192,38,211,.06)", border:"rgba(232,121,249,.25)", path:"/en/pharma", candidature:"/candidature/pharma",
    pitch:"QA/QC, Regulatory Affairs, GMP, Validation, PV",
    detail:"QA Managers, Responsible Person, RA experts, IQ/OQ/PQ validation engineers — profiles mastering Swissmedic, ICH Q9 and GMP Annexes.",
    stats:[["Swissmedic","& EMA"],["6-10 days","RP / Head QA lead time"],["CDMO & Biotech","all contexts"]],
    metiers:["QA Manager / Director","Responsible Person","Regulatory Affairs","Validation Engineer","Pharmacovigilance","R&D / Formulation"] },
  { key:"juridique",   icon:Scale,        label:"Law & Compliance",         tag:"Legal",        accent:"#748FFC", accentD:"#3B5BDB", grad:"linear-gradient(135deg,#1B2A52,#2C3E80,#3B5BDB)", bg:"rgba(116,143,252,.06)", border:"rgba(116,143,252,.25)", path:"/en/juridique", candidature:"/candidature/juridique",
    pitch:"GC, Bar-admitted Lawyers, FINMA Compliance, nFADP DPO",
    detail:"General Counsel, business lawyers, FINMA compliance officers, nFADP/GDPR-certified DPOs — profiles subject to professional secrecy, approached through networks only.",
    stats:[["Patent","& bar verified"],["6-10 days","GC / Head Legal lead time"],["NDA","if required"]],
    metiers:["General Counsel","Business Lawyer","FINMA Compliance Officer","DPO / Data Privacy","Contract Manager","Accredited Mediator"] },
  { key:"btp",         icon:HardHat,      label:"Construction & Architecture", tag:"Construction", accent:"#FB923C", accentD:"#C2410C", grad:"linear-gradient(135deg,#92400E,#C2410C,#F97316)", bg:"rgba(249,115,22,.06)", border:"rgba(251,146,60,.25)", path:"/en/btp", candidature:"/candidature/btp",
    pitch:"Site Managers, SIA Architects, Civil Engineers, HVAC",
    detail:"Senior site managers, SIA architects, civil engineers, Minergie specialists and OTConst HSE managers — profiles retained before they're even available.",
    stats:[["SIA 118","& OTConst"],["48h","first profiles"],["Minergie","& CECB"]],
    metiers:["Site Manager","Works Director","SIA Architect","Civil / Structural Engineer","HVAC Engineer","HSE Manager"] },
  { key:"immobilier", icon:Building2, label:"Real Estate", tag:"Real estate", accent:"#F472B6", accentD:"#BE185D", grad:"linear-gradient(135deg,#9D174D,#DB2777,#F472B6)", bg:"rgba(244,114,182,.06)", border:"rgba(244,114,182,.25)", path:"/en/real-estate", candidature:"/en/real-estate#contact",
    pitch:"Property managers, lease and condominium administrators, accountants, brokers",
    detail:"Property managers, lease and condominium administrators, property accountants, brokers and technical managers for agencies, developers and owners — professionals in post, approached directly.",
    stats:[["Federal","diploma verified"],["48h","first profiles"],["USPI","& APGCI"]],
    metiers:["Property Manager","Lease Administrator","Condominium Manager","Property Accountant","Real-Estate Broker","Technical Manager"] },
];

const CLUSTERS_EN = [
  { key: "tech",      label: "Tech & Digital",         color: "#38BDF8", desc: "Technical & digital profiles",          verticals: ["it", "telecom", "ingenierie"] },
  { key: "corporate", label: "Corporate & Compliance",  color: "#D4AF5A", desc: "Finance, law and regulation",           verticals: ["finance", "juridique", "pharma"] },
  { key: "terrain",   label: "Construction & Real Estate", color: "#22C55E", desc: "Site, property and outdoor trades",   verticals: ["btp", "immobilier", "paysagisme"] },
];

// ── Slider d'un groupe de verticales ─────────────────────────
const ClusterSlider = ({ cluster, items, isMobile, lang, onOpen }) => {
  const trackRef = useRef(null);
  const [idx, setIdx] = useState(0);
  const step = () => {
    const t = trackRef.current;
    const c = t && t.querySelector("[data-slide]");
    return (c ? c.offsetWidth : 300) + 16;
  };
  const slide = dir => { const t = trackRef.current; if (t) t.scrollBy({ left: dir * step(), behavior: "smooth" }); };
  const onScroll = () => { const t = trackRef.current; if (t) setIdx(Math.min(items.length - 1, Math.round(t.scrollLeft / step()))); };
  const cardW = isMobile ? "78%" : items.length <= 3 ? "calc((100% - 32px) / 3)" : "300px";
  return (
    <div style={{ marginBottom: isMobile ? 34 : 44 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 14 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 3, height: 18, borderRadius: 2, background: cluster.color, flexShrink: 0 }} />
            <h3 style={{ color: cluster.color, fontSize: ".78rem", fontWeight: 700, letterSpacing: ".14em", textTransform: "uppercase", margin: 0 }}>{cluster.label}</h3>
          </div>
          <div style={{ color: "#475569", fontSize: ".78rem", marginLeft: 11, marginTop: 2 }}>{cluster.desc}</div>
        </div>
        {!isMobile && items.length > 3 && (
          <div style={{ display: "flex", gap: 8 }}>
            {[-1, 1].map(d => (
              <button key={d} onClick={() => slide(d)} aria-label={d < 0 ? (lang === "en" ? "Previous" : "Précédent") : (lang === "en" ? "Next" : "Suivant")}
                style={{ width: 40, height: 40, borderRadius: "50%", border: "1px solid rgba(255,255,255,.14)", background: "rgba(10,16,30,.92)", color: "#E2E8F0", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <ArrowRight size={16} style={{ transform: d < 0 ? "rotate(180deg)" : "none" }} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div ref={trackRef} className="vs-track" onScroll={onScroll}
        style={{ display: "flex", gap: 16, overflowX: "auto", scrollSnapType: "x mandatory", padding: "6px 2px 14px", WebkitOverflowScrolling: "touch" }}>
        {items.map(v => {
          const Icon = v.icon;
          return (
            <button key={v.key} data-slide onClick={() => onOpen(v.key)} aria-haspopup="dialog"
              style={{ flex: `0 0 ${cardW}`, maxWidth: isMobile ? 300 : "none", minWidth: 0, scrollSnapAlign: "start", textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 14, padding: 24, borderRadius: 22, background: `linear-gradient(160deg,${v.bg.replace(".06",".14")},rgba(255,255,255,.02))`, border: `1px solid ${v.border}`, fontFamily: "'DM Sans',sans-serif", transition: "transform .25s, box-shadow .25s", minHeight: 250 }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 40px ${v.accent}25`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${v.accent}20`, border: `1px solid ${v.accent}40`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={22} style={{ color: v.accent }} strokeWidth={1.5} />
              </div>
              <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 800, fontSize: "1.15rem", color: "#F1F5F9", lineHeight: 1.25 }}>{v.label}</div>
              <div style={{ color: "#94A3B8", fontSize: ".85rem", lineHeight: 1.55, flex: 1 }}>{v.pitch}</div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, color: v.accent, fontWeight: 700, fontSize: ".82rem" }}>
                {lang === "en" ? "See details" : "Voir le détail"} <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </div>
      {items.length > 1 && (isMobile || items.length > 3) && (
        <div aria-hidden="true" style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 2 }}>
          {items.map((v, i) => <span key={v.key} style={{ width: i === idx ? 22 : 8, height: 8, borderRadius: 8, background: i === idx ? cluster.color : "rgba(255,255,255,.15)", transition: "all .25s" }} />)}
        </div>
      )}
    </div>
  );
};

// ── Panneau détail (sans hooks) ──────────────────────────────
const VerticalPanel = ({ v, isMobile, lang }) => {
  const Icon = v.icon;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, flexWrap: "wrap" }}>
        <div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, background: v.bg, border: `1px solid ${v.border}`, borderRadius: 100, padding: "5px 14px", marginBottom: 14 }}>
            <Icon size={13} style={{ color: v.accent }} strokeWidth={1.5} />
            <span style={{ color: v.accent, fontSize: ".72rem", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase" }}>{v.tag}</span>
          </div>
          <h3 style={{ fontFamily: "'Sora',sans-serif", fontSize: isMobile ? "1.5rem" : "2rem", fontWeight: 800, color: "#F1F5F9", lineHeight: 1.2, marginBottom: 10 }}>
            {v.label}
          </h3>
          <p style={{ color: "#94A3B8", fontSize: ".95rem", lineHeight: 1.75, maxWidth: 480 }}>{v.detail}</p>
        </div>
        <div style={{ display: "flex", gap: 10, flexShrink: 0, flexWrap: "wrap", width: isMobile ? "100%" : "auto" }}>
          <Link href={v.candidature} style={{ padding: "12px 18px", minHeight: 44, flex: isMobile ? "1 1 0" : "none", justifyContent: "center", borderRadius: 11, background: v.bg, border: `1px solid ${v.border}`, color: v.accent, fontWeight: 700, fontSize: ".82rem", textDecoration: "none", display: "flex", alignItems: "center", gap: 7, transition: "all .2s", fontFamily: "'DM Sans',sans-serif" }}
            onMouseEnter={e => e.currentTarget.style.background = v.bg.replace(".06", ".12")}
            onMouseLeave={e => e.currentTarget.style.background = v.bg}>
            {lang === "en" ? "Apply" : "Postuler"}
          </Link>
          <Link href={v.path} style={{ padding: "12px 20px", minHeight: 44, flex: isMobile ? "1 1 0" : "none", justifyContent: "center", borderRadius: 11, background: v.grad, border: "none", color: "#fff", fontWeight: 700, fontSize: ".82rem", textDecoration: "none", display: "flex", alignItems: "center", gap: 7, boxShadow: `0 4px 18px ${v.accent}35`, transition: "all .2s", fontFamily: "'DM Sans',sans-serif" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.filter = "brightness(1.1)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.filter = "none"; }}>
            {lang === "en" ? "Discover" : "Découvrir"} <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3,1fr)", gap: 12 }}>
        {v.stats.map(([val, lbl], i) => (
          <div key={i} style={{ padding: "16px 14px", borderRadius: 14, background: "rgba(255,255,255,.03)", border: "1px solid rgba(255,255,255,.07)", textAlign: "center" }}>
            <div style={{ fontFamily: "'Sora',sans-serif", fontWeight: 800, fontSize: "1.1rem", color: v.accent, marginBottom: 4 }}>{val}</div>
            <div style={{ color: "#475569", fontSize: ".72rem", lineHeight: 1.4 }}>{lbl}</div>
          </div>
        ))}
      </div>

      {/* Métiers */}
      <div>
        <div style={{ color: "#475569", fontSize: ".68rem", fontWeight: 700, letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 10 }}>{lang === "en" ? "Key trades" : "Métiers clés"}</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {v.metiers.map(m => (
            <span key={m} style={{ padding: "6px 13px", borderRadius: 100, fontSize: ".78rem", fontWeight: 600, background: v.bg, border: `1px solid ${v.border}`, color: v.accent }}>{m}</span>
          ))}
        </div>
      </div>

      {/* CTA bas */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, paddingTop: 8, borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <CheckCircle size={14} style={{ color: v.accent, flexShrink: 0 }} />
        <span style={{ color: "#64748B", fontSize: ".82rem" }}>{lang === "en" ? "No fees until hire · 3-month replacement guarantee · 100% success-based" : "Aucun frais avant embauche · Garantie remplacement 3 mois · 100% au succès"}</span>
      </div>
    </div>
  );
};

// ── Composant stat animé ─────────────────────────────────────
const StatCard = ({ value, label, delay }) => {
  const [ref, inView] = useInView();
  return (
    <div ref={ref} style={{ textAlign: "center", transition: `all .6s ease ${delay}ms`, opacity: inView ? 1 : 0, transform: inView ? "translateY(0)" : "translateY(20px)" }}>
      <div style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 900, background: "linear-gradient(135deg,#60A5FA,#38BDF8,#2DD4BF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 6 }}>{value}</div>
      <div style={{ color: "#475569", fontSize: ".82rem" }}>{label}</div>
    </div>
  );
};

// ════════════════════════════════════════════════════════════
// PAGE PRINCIPALE
// ════════════════════════════════════════════════════════════
export default function Home() {
  const lang = useLang();
  const { isMobile, isTablet } = useMobile();
  const [scrolled, setScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState("it");
  const [contactForm, setContactForm] = useState({ firstName: "", lastName: "", email: "", message: "", type: "recruiter" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const verticals = lang === "en" ? VERTICALS_EN : VERTICALS;
  const clusters = lang === "en" ? CLUSTERS_EN : CLUSTERS;
  const active = verticals.find(v => v.key === activeTab);
  const [openKey, setOpenKey] = useState(null);
  const openV = openKey ? verticals.find(v => v.key === openKey) : null;
  useEffect(() => {
    if (!openKey) return;
    const onKey = e => { if (e.key === "Escape") setOpenKey(null); };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [openKey]);
  const scrollTo = id => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const handleContact = async () => {
    setFormError(null);
    if (!contactForm.firstName || !contactForm.email) { setFormError(lang === "en" ? "First name and email required." : "Prénom et email requis."); return; }
    setSending(true);
    try {
      const { error } = await supabase.from("contact_submissions").insert([{
        type: contactForm.type, first_name: contactForm.firstName.trim(),
        last_name: contactForm.lastName.trim(), email: contactForm.email.trim().toLowerCase(),
        message: contactForm.message.trim() || null, sector: "general", status: "new",
      }]);
      if (error) throw new Error(error.message);
      setSent(true);
    } catch (e) { setFormError(e.message); }
    finally { setSending(false); }
  };

  return (
    <div style={{ background: "#080D1A", color: "#F1F5F9", fontFamily: "'DM Sans',sans-serif", overflowX: "hidden" }}>
      <InlineStyle>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800;900&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        html { scroll-behavior:smooth; }
        ::selection { background:rgba(56,189,248,0.2); color:#fff; }
        input::placeholder, textarea::placeholder { color:#1E3A5F; }
        @keyframes pulseGlow { 0%,100%{opacity:.25}50%{opacity:.6} }
        @keyframes float { 0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        .home-grid {
          background-image:
            linear-gradient(rgba(37,99,235,.028) 1px, transparent 1px),
            linear-gradient(90deg, rgba(37,99,235,.028) 1px, transparent 1px);
          background-size:56px 56px;
        }
      `}</InlineStyle>

      {/* ══ NAV ══════════════════════════════════════════════ */}
      <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, padding: isMobile ? "0 1rem" : "0 2rem", height: 66, background: scrolled ? "rgba(8,13,26,0.96)" : "transparent", backdropFilter: scrolled ? "blur(20px)" : "none", borderBottom: scrolled ? "1px solid rgba(255,255,255,.06)" : "none", transition: "all .3s", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <img src="/logo.png" alt="TalentFlux — Recrutement spécialisé Suisse" style={{ height: 36, objectFit: "contain" }} />
        </div>
        <div style={{ display: isMobile ? "none" : "flex", gap: "1.4rem", alignItems: "center" }}>
          {(lang === "en" ? [["Verticals", "verticales"], ["Our approach", "approche"]] : [["Verticales", "verticales"], ["Notre approche", "approche"]]).map(([label, id]) => (
            <span key={id} onClick={() => scrollTo(id)} style={{ color: "#64748B", fontSize: ".85rem", cursor: "pointer", transition: "color .2s" }}
              onMouseEnter={e => e.target.style.color = "#F1F5F9"} onMouseLeave={e => e.target.style.color = "#64748B"}>{label}</span>
          ))}
          <Link href={lang === "en" ? "/en/real-estate" : "/immobilier"} style={{ color: "#60A5FA", fontSize: ".85rem", fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
            <Building2 size={15} /> {lang === "en" ? "Real estate" : "Immobilier"}
          </Link>
          <Link href={lang === "en" ? "/en/graduates" : "/etudiants"} style={{ color: "#2DD4BF", fontSize: ".85rem", fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: 6 }}>
            <GraduationCap size={15} /> {lang === "en" ? "Graduates" : "Étudiants"}
          </Link>
          <button onClick={() => scrollTo("contact")} style={{ background: "linear-gradient(135deg,#2563EB,#0EA5E9)", border: "none", color: "#fff", padding: "10px 22px", borderRadius: 12, fontWeight: 700, fontSize: ".85rem", cursor: "pointer", boxShadow: "0 0 20px rgba(14,165,233,.3)", fontFamily: "'DM Sans',sans-serif", transition: "all .3s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 36px rgba(56,189,248,.5)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 20px rgba(14,165,233,.3)"; }}>
            {lang === "en" ? "Contact us" : "Nous contacter"}
          </button>
        </div>
        {isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Link href={lang === "en" ? "/en/graduates" : "/etudiants"} aria-label={lang === "en" ? "Students and graduates" : "Étudiants et jeunes diplômés"} style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 40, padding: "0 12px", borderRadius: 10, border: "1px solid rgba(45,212,191,.35)", color: "#2DD4BF", fontWeight: 700, fontSize: ".78rem", textDecoration: "none" }}>
              <GraduationCap size={15} /> {lang === "en" ? "Grads" : "Étudiants"}
            </Link>
            <button onClick={() => scrollTo("contact")} style={{ background: "linear-gradient(135deg,#2563EB,#0EA5E9)", border: "none", color: "#fff", padding: "0 16px", minHeight: 40, borderRadius: 10, fontWeight: 700, fontSize: ".82rem", cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>Contact →</button>
          </div>
        )}
      </nav>

      {/* ══ HERO ════════════════════════════════════════════ */}
      <section className="home-grid" style={{ minHeight: isMobile ? "auto" : "100vh", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", padding: isMobile ? "96px 1.2rem 56px" : "130px 2rem 90px" }}>
        {/* Glows */}
        <div style={{ position: "absolute", top: "15%", left: "8%", width: 480, height: 480, borderRadius: "50%", background: "radial-gradient(circle,rgba(37,99,235,.1),transparent 70%)", animation: "pulseGlow 7s ease-in-out infinite", pointerEvents: "none" }} />
        <div style={{ position: "absolute", bottom: "10%", right: "6%", width: 340, height: 340, borderRadius: "50%", background: "radial-gradient(circle,rgba(192,38,211,.07),transparent 70%)", animation: "pulseGlow 8s ease-in-out infinite 2s", pointerEvents: "none" }} />

        {/* Floating badges */}
        {!isMobile && (<>
          <div style={{ position: "absolute", left: "3%", top: "38%", background: "rgba(8,18,40,.95)", border: "1px solid rgba(56,189,248,.2)", borderRadius: 14, padding: "11px 16px", animation: "float 5s ease-in-out infinite", pointerEvents: "none", zIndex: 1 }}>
            <div style={{ color: "#334155", fontSize: ".6rem", fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>{lang === "en" ? "Active network" : "Réseau actif"}</div>
            <div style={{ color: "#F1F5F9", fontSize: ".8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 6px #22C55E", display: "inline-block" }} /> {lang === "en" ? "9 sectors · Switzerland" : "8 secteurs · Suisse"}
            </div>
          </div>
          <div style={{ position: "absolute", right: "3%", top: "42%", background: "rgba(8,18,40,.95)", border: "1px solid rgba(212,175,90,.2)", borderRadius: 14, padding: "11px 16px", animation: "float 5s ease-in-out infinite 1.6s", pointerEvents: "none", zIndex: 1 }}>
            <div style={{ color: "#334155", fontSize: ".6rem", fontWeight: 700, textTransform: "uppercase", marginBottom: 4 }}>{lang === "en" ? "Model" : "Modèle"}</div>
            <div style={{ color: "#F1F5F9", fontSize: ".8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: 7 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#D4AF5A", boxShadow: "0 0 6px #D4AF5A", display: "inline-block" }} /> {lang === "en" ? "100% success-based" : "100% au succès"}
            </div>
          </div>
        </>)}

        <div style={{ maxWidth: 860, margin: "0 auto", textAlign: "center", position: "relative", zIndex: 2 }}>
          {/* Tag */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(37,99,235,.08)", border: "1px solid rgba(56,189,248,.2)", borderRadius: 100, padding: "7px 18px", marginBottom: 28 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#38BDF8", boxShadow: "0 0 8px #38BDF8", display: "inline-block" }} />
            <span style={{ color: "#94A3B8", fontSize: ".78rem", fontWeight: 600 }}>{lang === "en" ? "Specialised recruitment agency · Yverdon-les-Bains, Switzerland" : "Agence de recrutement spécialisée · Yverdon-les-Bains, Suisse"}</span>
          </div>

          {/* H1 */}
          <h1 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(2rem,5.5vw,3.8rem)", fontWeight: 900, lineHeight: 1.1, letterSpacing: "-.02em", color: "#F1F5F9", marginBottom: 24 }}>
            {lang === "en" ? "The data scientist's precision" : "La précision du data scientist"}<br />
            <span style={{ background: "linear-gradient(135deg,#60A5FA,#38BDF8,#2DD4BF)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              {lang === "en" ? "applied to the instinct of a senior recruiter." : "appliquée au flair du recruteur senior."}
            </span>
          </h1>

          {/* Description SEO */}
          <p style={{ color: "#94A3B8", fontSize: "clamp(.92rem,2vw,1.05rem)", lineHeight: 1.85, maxWidth: 620, margin: "0 auto 40px" }}>
            {lang === "en"
              ? "TalentFlux places rare profiles in Switzerland across 9 sectors: IT & Digital, Finance, Engineering, Telecommunications, Pharma & Life Sciences, Law & Compliance, Construction & Architecture, Real Estate and Landscaping. Data-driven matching, expert verification, 3-month guarantee."
              : "TalentFlux place les profils rares en Suisse dans 9 secteurs : IT & Digital, Finance, Ingénierie, Télécommunications, Pharma & Life Sciences, Droit & Compliance, BTP & Architecture, Immobilier et Paysagisme. Matching data-driven, vérification expert, garantie 3 mois."}
          </p>

          {/* CTAs */}
          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap", marginBottom: 52 }}>
            <button onClick={() => scrollTo("verticales")} style={{ background: "linear-gradient(135deg,#2563EB,#0EA5E9,#14B8A6)", border: "none", color: "#fff", padding: isMobile ? "13px 24px" : "16px 36px", borderRadius: 14, fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: isMobile ? ".9rem" : "1rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 9, boxShadow: "0 0 30px rgba(14,165,233,.35)", transition: "all .3s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 0 50px rgba(56,189,248,.55)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 0 30px rgba(14,165,233,.35)"; }}>
              <Users size={18} /> {lang === "en" ? "View our sectors" : "Voir nos secteurs"} <ArrowRight size={16} />
            </button>
            <button onClick={() => scrollTo("contact")} style={{ background: "rgba(255,255,255,.05)", border: "1.5px solid rgba(255,255,255,.12)", color: "#94A3B8", padding: isMobile ? "13px 24px" : "16px 36px", borderRadius: 14, fontFamily: "'DM Sans',sans-serif", fontWeight: 700, fontSize: isMobile ? ".9rem" : "1rem", cursor: "pointer", display: "flex", alignItems: "center", gap: 9, transition: "all .3s" }}
              onMouseEnter={e => { e.currentTarget.style.color = "#F1F5F9"; e.currentTarget.style.borderColor = "rgba(255,255,255,.3)"; }}
              onMouseLeave={e => { e.currentTarget.style.color = "#94A3B8"; e.currentTarget.style.borderColor = "rgba(255,255,255,.12)"; }}>
              {lang === "en" ? "Contact us" : "Nous contacter"}
            </button>
          </div>

          {/* Les 9 verticales — visibles dès l'accueil */}
          <nav aria-label={lang === "en" ? "Our 9 sectors" : "Nos 9 secteurs"} style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,minmax(0,1fr))" : "repeat(3,minmax(0,1fr))", gap: isMobile ? 8 : 12, marginBottom: 44, textAlign: "left" }}>
            {verticals.map((v, i) => {
              const Icon = v.icon;
              return (
                <Link key={v.key} href={v.path} style={{ gridColumn: isMobile && i === verticals.length - 1 && verticals.length % 2 === 1 ? "1 / -1" : undefined, display: "flex", alignItems: "center", gap: 10, padding: isMobile ? "11px 10px" : "13px 16px", minHeight: 48, borderRadius: 14, background: v.bg, border: `1px solid ${v.border}`, textDecoration: "none", minWidth: 0 }}>
                  <Icon size={isMobile ? 15 : 18} style={{ color: v.accent, flexShrink: 0 }} strokeWidth={1.6} />
                  <span lang={lang} style={{ color: "#CBD5E1", fontSize: isMobile ? ".72rem" : ".84rem", fontWeight: 600, lineHeight: 1.25, minWidth: 0, hyphens: "auto", WebkitHyphens: "auto" }}>{v.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Chiffres clés */}
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: isMobile ? 20 : 36, paddingTop: 36, borderTop: "1px solid rgba(255,255,255,.06)" }}>
            {(lang === "en" ? [["9","Specialised sectors"],["100%","Success-based"],["3 months","Replacement guarantee"],["CH","French & German speaking"]] : [["9","Secteurs spécialisés"],["100%","Au succès"],["3 mois","Garantie remplacement"],["CH","Suisse romande & alémanique"]]).map(([v, l], i) => (
              <StatCard key={i} value={v} label={l} delay={i * 100} />
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", bottom: 28, left: "50%", transform: "translateX(-50%)", opacity: .3, cursor: "pointer" }} onClick={() => scrollTo("verticales")}>
          <ChevronDown size={22} color="#38BDF8" />
        </div>
      </section>

      {/* ══ VERTICALES ══════════════════════════════════════ */}
      <section id="verticales" style={{ padding: isMobile ? "64px 1.4rem" : "100px 2rem", background: "rgba(6,10,20,.6)", borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div style={{ color: "#38BDF8", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", marginBottom: 14 }}>✦ {lang === "en" ? "Our 9 verticals" : "Nos 9 verticales"}</div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.7rem,4vw,2.8rem)", fontWeight: 800, lineHeight: 1.2, color: "#F1F5F9", marginBottom: 14 }}>
              {lang === "en" ? <>An expert recruiter<br />in every sector</> : <>Un recruteur expert<br />dans chaque secteur</>}
            </h2>
            <p style={{ color: "#64748B", fontSize: ".95rem", maxWidth: 520, margin: "0 auto" }}>
              {lang === "en" ? "Every vertical has its own codes, certifications, networks. We know yours." : "Chaque verticale a ses codes, ses certifications, ses réseaux. Nous connaissons les vôtres."}
            </p>
          </div>

          <InlineStyle>{`.vs-track{scrollbar-width:none;-ms-overflow-style:none}.vs-track::-webkit-scrollbar{display:none}`}</InlineStyle>
          {clusters.map(c => (
            <ClusterSlider key={c.key} cluster={c} items={c.verticals.map(k => verticals.find(v => v.key === k)).filter(Boolean)} isMobile={isMobile} lang={lang} onOpen={setOpenKey} />
          ))}

          {/* Pop-up détail */}
          {openV && (
            <div role="dialog" aria-modal="true" aria-label={openV.label} onClick={() => setOpenKey(null)}
              style={{ position: "fixed", inset: 0, zIndex: 300, background: "rgba(3,6,14,.78)", backdropFilter: "blur(6px)", display: "flex", alignItems: isMobile ? "flex-end" : "center", justifyContent: "center", padding: isMobile ? 0 : 24 }}>
              <div onClick={e => e.stopPropagation()}
                style={{ position: "relative", width: "100%", maxWidth: 780, maxHeight: isMobile ? "92vh" : "88vh", overflowY: "auto", background: "#0A101E", border: "1px solid rgba(255,255,255,.1)", borderRadius: isMobile ? "22px 22px 0 0" : 22, padding: isMobile ? "26px 20px 28px" : 40, boxShadow: `0 0 80px ${openV.accent}22` }}>
                <button onClick={() => setOpenKey(null)} aria-label={lang === "en" ? "Close" : "Fermer"}
                  style={{ position: "absolute", top: 12, right: 12, width: 44, height: 44, borderRadius: "50%", border: "1px solid rgba(255,255,255,.12)", background: "rgba(255,255,255,.05)", color: "#E2E8F0", fontSize: "1.3rem", cursor: "pointer", lineHeight: 1 }}>×</button>
                <div style={{ paddingTop: isMobile ? 18 : 0 }}><VerticalPanel key={openKey} v={openV} isMobile={isMobile} lang={lang} /></div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ══ ÉTUDIANTS & JEUNES DIPLÔMÉS ═════════════════════ */}
      <section style={{ padding: isMobile ? "0 1.2rem 20px" : "0 2rem 28px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: isMobile ? 22 : 40, borderRadius: 24, background: "linear-gradient(135deg,rgba(13,148,136,.14),rgba(37,99,235,.08))", border: "1px solid rgba(45,212,191,.25)", display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", justifyContent: "space-between", gap: isMobile ? 20 : 36 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#2DD4BF", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", marginBottom: 12 }}>
              <GraduationCap size={16} /> {lang === "en" ? "Students & graduates" : "Étudiants & jeunes diplômés"}
            </div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.4rem,3.6vw,2.1rem)", fontWeight: 800, color: "#F1F5F9", lineHeight: 1.2, marginBottom: 10 }}>
              {lang === "en" ? "From degree to first job." : "Du diplôme au premier poste."}
            </h2>
            <p style={{ color: "#94A3B8", fontSize: ".95rem", lineHeight: 1.75, maxWidth: 560 }}>
              {lang === "en"
                ? "Internships, first permanent roles and graduate programmes in all 9 sectors. Free for candidates; employers and schools welcome."
                : "Stages, premiers CDI et programmes de relève dans les 9 secteurs. Gratuit pour les candidat·es ; entreprises et écoles bienvenues."}
            </p>
          </div>
          <Link href={lang === "en" ? "/en/graduates" : "/etudiants"} style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "14px 26px", minHeight: 48, borderRadius: 14, background: "linear-gradient(135deg,#0D9488,#14B8A6,#2DD4BF)", color: "#04141A", fontWeight: 700, fontSize: ".95rem", textDecoration: "none", boxShadow: "0 0 28px rgba(20,184,166,.28)" }}>
            {lang === "en" ? "Discover the graduate programme" : "Découvrir l'espace étudiants"} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ══ ASSOCIATIONS ═════════════════════ */}
      <section style={{ padding: isMobile ? "0 1.2rem 56px" : "0 2rem 90px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: isMobile ? 22 : 40, borderRadius: 24, background: "linear-gradient(135deg,rgba(4,120,87,.16),rgba(13,148,136,.08))", border: "1px solid rgba(52,211,153,.28)", display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "stretch" : "center", justifyContent: "space-between", gap: isMobile ? 20 : 36 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#34D399", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".16em", textTransform: "uppercase", marginBottom: 12 }}>
              <HeartHandshake size={16} /> {lang === "en" ? "Associations & non-profits" : "Associations"}
            </div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.4rem,3.6vw,2.1rem)", fontWeight: 800, color: "#F1F5F9", lineHeight: 1.2, marginBottom: 10 }}>
              {lang === "en" ? "A reduced flat fee for associations." : "Un tarif réduit pour les associations."}
            </h2>
            <p style={{ color: "#94A3B8", fontSize: ".95rem", lineHeight: 1.75, maxWidth: 560 }}>
              {lang === "en"
                ? "Associations, foundations and NGOs hire at a flat CHF 3,000 per hire, lower than our standard rates. Fees only on hire, 3-month guarantee."
                : "Associations, fondations et ONG recrutent pour un forfait de CHF 3'000 par engagement, inférieur à nos tarifs habituels. Honoraires uniquement en cas d'engagement, garantie de 3 mois."}
            </p>
          </div>
          <Link href={lang === "en" ? "/en/nonprofits" : "/associations"} style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "14px 26px", minHeight: 48, borderRadius: 14, background: "linear-gradient(135deg,#047857,#10B981,#34D399)", color: "#03150F", fontWeight: 700, fontSize: ".95rem", textDecoration: "none", boxShadow: "0 0 28px rgba(16,185,129,.3)" }}>
            {lang === "en" ? "See the non-profit offer" : "Découvrir l'offre associations"} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ══ APPROCHE ════════════════════════════════════════ */}
      <section id="approche" style={{ padding: isMobile ? "64px 1.4rem" : "100px 2rem" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 52 }}>
            <div style={{ color: "#D4AF5A", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", marginBottom: 14 }}>✦ {lang === "en" ? "Why TalentFlux" : "Pourquoi TalentFlux"}</div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.7rem,4vw,2.8rem)", fontWeight: 800, color: "#F1F5F9" }}>
              {lang === "en" ? "Not just another agency." : "Pas une agence de plus."}<br />
              <span style={{ background: "linear-gradient(135deg,#D4AF5A,#E8C97A)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{lang === "en" ? "A different approach." : "Une approche différente."}</span>
            </h2>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr 1fr" : "repeat(3,1fr)", gap: 18 }}>
            {(lang === "en" ? [
              { icon: Users, accent: "#38BDF8", title: "Sector experts", desc: "Our consultants have worked in the sectors they recruit for. An IT recruiter who knows React. A pharma recruiter who understands a Swissmedic inspection." },
              { icon: Shield, accent: "#22C55E", title: "Verified before presentation", desc: "Certifications checked, skills technically tested, references verified. You only meet candidates validated by a sector expert." },
              { icon: Clock, accent: "#D4AF5A", title: "3-month guarantee", desc: "If the candidate leaves or doesn't work out within the first 3 months, we restart the process entirely at our expense. No negotiation, no clauses." },
              { icon: Star, accent: "#818CF8", title: "100% success-based", desc: "No fixed fees, no subscriptions. You only pay if you hire. Our interests are aligned with yours from day one." },
              { icon: CheckCircle, accent: "#C026D3", title: "Data-driven matching", desc: "40+ sector-specific criteria per profile. Matching score calculated before every presentation. No more misfit CVs wasting everyone's time." },
              { icon: MapPin, accent: "#0EA5E9", title: "Swiss-rooted", desc: "Based in Yverdon-les-Bains, active across French and German-speaking Switzerland. Local networks, knowledge of collective agreements and cantonal markets." },
            ] : [
              { icon: Users, accent: "#38BDF8", title: "Experts sectoriels", desc: "Nos consultants ont travaillé dans les secteurs qu'ils recrutent. Un recruteur IT qui connaît React. Un recruteur pharma qui sait ce qu'est une inspection Swissmedic." },
              { icon: Shield, accent: "#22C55E", title: "Vérification avant présentation", desc: "Certifications contrôlées, compétences testées techniquement, références vérifiées. Vous ne rencontrez que des candidats validés par un expert du secteur." },
              { icon: Clock, accent: "#D4AF5A", title: "Garantie 3 mois", desc: "Si le candidat quitte ou ne convient pas dans les 3 premiers mois, nous relançons le processus entièrement à nos frais. Sans négociation, sans clause." },
              { icon: Star, accent: "#818CF8", title: "100% au succès", desc: "Aucun frais fixe, aucun abonnement. Vous ne payez que si vous embauchez. Notre intérêt est aligné sur le vôtre dès le premier jour." },
              { icon: CheckCircle, accent: "#C026D3", title: "Matching data-driven", desc: "40+ critères sectoriels par profil. Score de matching calculé avant chaque présentation. Fini les CVs inadaptés qui font perdre du temps à tout le monde." },
              { icon: MapPin, accent: "#0EA5E9", title: "Ancrage suisse", desc: "Basés à Yverdon-les-Bains, actifs dans toute la Suisse romande et alémanique. Réseaux locaux, connaissance des conventions collectives et du marché cantonal." },
            ]).map(({ icon: Icon, accent, title, desc }, i) => (
              <div key={i} style={{ padding: 28, borderRadius: 20, background: "rgba(10,16,30,.8)", border: "1px solid rgba(255,255,255,.07)", transition: "all .3s" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${accent}30`; e.currentTarget.style.boxShadow = `0 0 28px ${accent}12`; e.currentTarget.style.transform = "translateY(-3px)"; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,.07)"; e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "translateY(0)"; }}>
                <div style={{ width: 42, height: 42, borderRadius: 12, background: `${accent}15`, border: `1px solid ${accent}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 18 }}>
                  <Icon size={20} style={{ color: accent }} strokeWidth={1.5} />
                </div>
                <h3 style={{ color: "#F1F5F9", fontWeight: 700, fontSize: ".95rem", marginBottom: 10 }}>{title}</h3>
                <p style={{ color: "#64748B", fontSize: ".86rem", lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ TÉMOIGNAGES ═════════════════════════════════════ */}
      <section style={{ padding: isMobile ? "56px 1.4rem" : "80px 2rem", background: "rgba(6,10,20,.5)", borderTop: "1px solid rgba(255,255,255,.06)" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 44 }}>
            <div style={{ color: "#D4AF5A", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", marginBottom: 12 }}>✦ {lang === "en" ? "They trust us" : "Ils nous font confiance"}</div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.5rem,3.5vw,2.2rem)", fontWeight: 800, color: "#F1F5F9" }}>{lang === "en" ? "What our clients say" : "Ce que disent nos clients"}</h2>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr 1fr" : "repeat(3,1fr)", gap: 18 }}>
            {(lang === "en" ? [
              { q: "Rare IT profile found in 48h. Our Tech Lead had exactly the stack we were looking for and passed all our technical interviews. Impressive.", a: "CTO, SaaS scale-up — Lausanne", sector: "IT", color: "#38BDF8" },
              { q: "We'd been searching for a RP for 6 months. TalentFlux presented 2 qualified candidates in 8 days. The selected candidate had already handled a Swissmedic inspection.", a: "Head of HR, pharma lab — Vaud", sector: "Pharma", color: "#C026D3" },
              { q: "What stood out: they knew exactly what an RNI specialist is and asked the right ORNI questions from the very first call.", a: "Technical Director, telecom office — Geneva", sector: "Telecom", color: "#0EA5E9" },
            ] : [
              { q: "Profil IT rare trouvé en 48h. Notre Tech Lead avait exactement le stack qu'on cherchait et a passé tous nos entretiens techniques. Impressionnant.", a: "CTO, scale-up SaaS — Lausanne", sector: "IT", color: "#38BDF8" },
              { q: "Nous cherchions une RP depuis 6 mois. TalentFlux nous a présenté 2 candidats qualifiés en 8 jours. La candidate retenue avait déjà géré une inspection Swissmedic.", a: "Head of HR, laboratoire pharma — Vaud", sector: "Pharma", color: "#C026D3" },
              { q: "Ce qui nous a marqué : ils savaient exactement ce qu'est un spécialiste RNI et ont posé les bonnes questions ORNI dès le premier appel.", a: "Directeur Technique, bureau télécom — Genève", sector: "Télécom", color: "#0EA5E9" },
            ]).map(({ q, a, sector, color }, i) => (
              <div key={i} style={{ background: "rgba(10,16,30,.9)", border: "1px solid rgba(255,255,255,.07)", borderTop: `2px solid ${color}`, borderRadius: 18, padding: 24 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                  <div style={{ display: "flex", gap: 3 }}>{Array(5).fill(0).map((_, j) => <Star key={j} size={11} fill="#D4AF5A" color="#D4AF5A" />)}</div>
                  <span style={{ fontSize: ".68rem", fontWeight: 700, color, background: `${color}15`, border: `1px solid ${color}30`, padding: "2px 9px", borderRadius: 5 }}>{sector}</span>
                </div>
                <p style={{ color: "#CBD5E1", lineHeight: 1.75, fontSize: ".86rem", fontStyle: "italic", marginBottom: 12 }}>"{q}"</p>
                <p style={{ color: "#475569", fontSize: ".74rem", fontWeight: 600 }}>— {a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTACT ═════════════════════════════════════════ */}
      <section id="contact" style={{ padding: isMobile ? "64px 1.4rem" : "100px 2rem", position: "relative" }}>
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 0%,rgba(37,99,235,.06),transparent 60%)", pointerEvents: "none" }} />
        <div style={{ maxWidth: 900, margin: "0 auto", position: "relative", zIndex: 1 }}>
          <div style={{ textAlign: "center", marginBottom: 48 }}>
            <div style={{ color: "#38BDF8", fontSize: ".72rem", fontWeight: 700, letterSpacing: ".18em", textTransform: "uppercase", marginBottom: 14 }}>✦ {lang === "en" ? "Take action" : "Passez à l'action"}</div>
            <h2 style={{ fontFamily: "'Sora',sans-serif", fontSize: "clamp(1.7rem,4vw,2.8rem)", fontWeight: 800, color: "#F1F5F9", marginBottom: 10 }}>
              {lang === "en" ? "Let's talk about your need" : "Parlons de votre besoin"}
            </h2>
            <p style={{ color: "#64748B", fontSize: ".95rem" }}>{lang === "en" ? "Guaranteed response within 2h · No commitment" : "Réponse garantie sous 2h · Aucun engagement"}</p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 280px", gap: 22 }}>
            {/* Formulaire */}
            <div style={{ background: "rgba(8,14,28,.95)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 22, overflow: "hidden" }}>
              <div style={{ display: "flex", borderBottom: "1px solid rgba(255,255,255,.07)" }}>
                {(lang === "en" ? [{ key: "recruiter", label: "🏢 I'm hiring" }, { key: "candidate", label: "💼 I'm a candidate" }] : [{ key: "recruiter", label: "🏢 Je recrute" }, { key: "candidate", label: "💼 Je suis candidat" }]).map(({ key, label }) => (
                  <button key={key} onClick={() => setContactForm(f => ({ ...f, type: key }))} style={{ flex: 1, padding: "14px", border: "none", cursor: "pointer", background: contactForm.type === key ? "rgba(37,99,235,.1)" : "transparent", borderBottom: `2px solid ${contactForm.type === key ? "#38BDF8" : "transparent"}`, color: contactForm.type === key ? "#F1F5F9" : "#475569", fontWeight: 700, fontSize: ".84rem", transition: "all .25s", fontFamily: "'DM Sans',sans-serif" }}>{label}</button>
                ))}
              </div>
              {!sent ? (
                <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 12 }}>
                  <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 12 }}>
                    {(lang === "en" ? [["First name *", "firstName", "Sophie"], ["Last name", "lastName", "Martin"]] : [["Prénom *", "firstName", "Sophie"], ["Nom", "lastName", "Martin"]]).map(([label, key, ph]) => (
                      <div key={key}>
                        <label style={{ display: "block", color: "#334155", fontSize: ".68rem", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>{label}</label>
                        <input placeholder={ph} value={contactForm[key]} onChange={e => setContactForm(f => ({ ...f, [key]: e.target.value }))}
                          style={{ width: "100%", padding: "11px 14px", borderRadius: 11, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", color: "#F1F5F9", fontSize: 16, outline: "none", fontFamily: "'DM Sans',sans-serif" }}
                          onFocus={e => { e.target.style.borderColor = "rgba(56,189,248,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(14,165,233,.06)"; }}
                          onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.08)"; e.target.style.boxShadow = "none"; }}
                        />
                      </div>
                    ))}
                  </div>
                  <div>
                    <label style={{ display: "block", color: "#334155", fontSize: ".68rem", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>{lang === "en" ? "Email *" : "Email *"}</label>
                    <input type="email" placeholder="sophie@acme.ch" value={contactForm.email} onChange={e => setContactForm(f => ({ ...f, email: e.target.value }))}
                      style={{ width: "100%", padding: "11px 14px", borderRadius: 11, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", color: "#F1F5F9", fontSize: 16, outline: "none", fontFamily: "'DM Sans',sans-serif" }}
                      onFocus={e => { e.target.style.borderColor = "rgba(56,189,248,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(14,165,233,.06)"; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.08)"; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", color: "#334155", fontSize: ".68rem", fontWeight: 700, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>{lang === "en" ? "Message" : "Message"}</label>
                    <textarea placeholder={lang === "en" ? (contactForm.type === "recruiter" ? "Describe your need: sector, role, timeline, context..." : "Your sector, current role, what you're looking for...") : (contactForm.type === "recruiter" ? "Décrivez votre besoin : secteur, rôle, délai, contexte..." : "Votre secteur, rôle actuel, ce que vous recherchez...")}
                      value={contactForm.message} onChange={e => setContactForm(f => ({ ...f, message: e.target.value }))} rows={3}
                      style={{ width: "100%", padding: "11px 14px", borderRadius: 11, background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.08)", color: "#F1F5F9", fontSize: 16, outline: "none", resize: "vertical", fontFamily: "'DM Sans',sans-serif", lineHeight: 1.6 }}
                      onFocus={e => { e.target.style.borderColor = "rgba(56,189,248,.5)"; e.target.style.boxShadow = "0 0 0 3px rgba(14,165,233,.06)"; }}
                      onBlur={e => { e.target.style.borderColor = "rgba(255,255,255,.08)"; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                  {formError && <div style={{ padding: "9px 13px", borderRadius: 9, background: "rgba(239,68,68,.08)", border: "1px solid rgba(239,68,68,.2)", color: "#FCA5A5", fontSize: ".82rem" }}>{formError}</div>}
                  <button onClick={handleContact} disabled={sending} style={{ padding: "13px", borderRadius: 12, border: "none", background: sending ? "rgba(37,99,235,.4)" : "linear-gradient(135deg,#2563EB,#0EA5E9)", color: "#fff", fontWeight: 700, fontSize: ".92rem", cursor: sending ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 9, fontFamily: "'DM Sans',sans-serif", transition: "all .3s" }}>
                    {sending ? <><div style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,.3)", borderTop: "2px solid #fff", borderRadius: "50%", animation: "spin .8s linear infinite" }} />{lang === "en" ? "Sending..." : "Envoi..."}</> : (lang === "en" ? "Send →" : "Envoyer →")}
                  </button>
                  <p style={{ color: "#1E3A5F", fontSize: ".68rem", textAlign: "center" }}>🔒 {lang === "en" ? "Swiss nFADP & GDPR compliant" : "LPD suisse & RGPD conformes"}</p>
                </div>
              ) : (
                <div style={{ padding: "48px 24px", textAlign: "center" }}>
                  <CheckCircle size={36} style={{ color: "#22C55E", margin: "0 auto 16px" }} />
                  <h3 style={{ color: "#F1F5F9", fontWeight: 700, marginBottom: 8 }}>{lang === "en" ? "Message received ✓" : "Message reçu ✓"}</h3>
                  <p style={{ color: "#64748B", fontSize: ".9rem" }}>{lang === "en" ? <>Thank you {contactForm.firstName}! Reply within <strong style={{ color: "#38BDF8" }}>2h</strong>.</> : <>Merci {contactForm.firstName} ! Réponse sous <strong style={{ color: "#38BDF8" }}>2h</strong>.</>}</p>
                </div>
              )}
            </div>

            {/* Coordonnées */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ background: "rgba(8,14,28,.95)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 20, padding: 22 }}>
                <h3 style={{ fontFamily: "'Sora',sans-serif", fontWeight: 700, fontSize: ".88rem", marginBottom: 16, color: "#F1F5F9" }}>{lang === "en" ? "Direct contact" : "Contact direct"}</h3>
                {[{ icon: Mail, label: "Email", value: "info@talentflux.ch", href: "mailto:info@talentflux.ch" }, { icon: Phone, label: lang === "en" ? "Tel." : "Tél.", value: "+41 76 592 88 06", href: "tel:+41765928806" }, { icon: MapPin, label: lang === "en" ? "HQ" : "Siège", value: "Yverdon-les-Bains, VD", href: null }].map(({ icon: Icon, label, value, href }) => (
                  <div key={label} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,.05)" }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(56,189,248,.08)", border: "1px solid rgba(56,189,248,.15)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <Icon size={12} style={{ color: "#38BDF8" }} strokeWidth={1.5} />
                    </div>
                    <div>
                      <div style={{ color: "#334155", fontSize: ".63rem", fontWeight: 700, textTransform: "uppercase", marginBottom: 2 }}>{label}</div>
                      {href ? <a href={href} style={{ color: "#CBD5E1", fontSize: ".82rem", textDecoration: "none" }}>{value}</a> : <span style={{ color: "#CBD5E1", fontSize: ".82rem" }}>{value}</span>}
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ background: "rgba(8,14,28,.95)", border: "1px solid rgba(255,255,255,.08)", borderRadius: 20, padding: 18 }}>
                {(lang === "en" ? [["< 2h", "Acknowledgement"], ["< 24h", "First brief"], ["3-10d", "First profiles presented"]] : [["< 2h", "Accusé de réception"], ["< 24h", "Premier brief"], ["3-10j", "Premiers profils présentés"]]).map(([time, label]) => (
                  <div key={label} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 0", borderBottom: "1px solid rgba(255,255,255,.04)" }}>
                    <span style={{ color: "#475569", fontSize: ".8rem" }}>{label}</span>
                    <span style={{ color: "#38BDF8", fontSize: ".74rem", fontWeight: 700, background: "rgba(14,165,233,.1)", padding: "2px 9px", borderRadius: 5 }}>{time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ══════════════════════════════════════════ */}
      <footer style={{ borderTop: "1px solid rgba(255,255,255,.06)", padding: isMobile ? "28px 1.2rem" : "28px 2rem" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <img src="/logo.png" alt="TalentFlux" style={{ height: 30, objectFit: "contain" }} />
            <span style={{ color: "#334155", fontSize: ".72rem" }}>{lang === "en" ? "Specialised recruitment agency · Yverdon-les-Bains, Switzerland" : "Agence de recrutement spécialisée · Yverdon-les-Bains, Suisse"}</span>
          </div>
          <p style={{ color: "#1E3A5F", fontSize: ".72rem" }}>© {new Date().getFullYear()} TalentFlux. {lang === "en" ? "All rights reserved." : "Tous droits réservés."}</p>
          <div style={{ display: "flex", gap: isMobile ? "4px 16px" : 18, flexWrap: "wrap" }}>
            {(lang === "en" ? [["IT", "/en/it"], ["Finance", "/en/finance"], ["Engineering", "/en/ingenierie"], ["Telecom", "/en/telecom"], ["Pharma", "/en/pharma"], ["Law", "/en/juridique"], ["Construction", "/en/btp"], ["Landscaping", "/en/paysagisme"], ["Real estate", "/en/real-estate"], ["Graduates", "/en/graduates"], ["Non-profits", "/en/nonprofits"]] : [["IT", "/it"], ["Finance", "/finance"], ["Ingénierie", "/ingenierie"], ["Télécom", "/telecom"], ["Pharma", "/pharma"], ["Droit", "/juridique"], ["BTP", "/btp"], ["Paysagisme", "/paysagisme"], ["Immobilier", "/immobilier"], ["Étudiants", "/etudiants"], ["Associations", "/associations"]]).map(([label, to]) => (
              <Link key={to} href={to} style={{ color: "#64748B", fontSize: ".74rem", textDecoration: "none", padding: isMobile ? "8px 0" : 0, transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "#94A3B8"} onMouseLeave={e => e.target.style.color = "#64748B"}>{label}</Link>
            ))}
            <span style={{ color: "#1E3A5F" }}>·</span>
            {(lang === "en" ? [["Privacy", "/privacy"], ["Terms", "/cgu"], ["Contact", "/contact"]] : [["Confidentialité", "/privacy"], ["CGU", "/cgu"], ["Contact", "/contact"]]).map(([label, to]) => (
              <Link key={to} href={to} style={{ color: "#64748B", fontSize: ".74rem", textDecoration: "none", padding: isMobile ? "8px 0" : 0, transition: "color .2s" }} onMouseEnter={e => e.target.style.color = "#94A3B8"} onMouseLeave={e => e.target.style.color = "#64748B"}>{label}</Link>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
