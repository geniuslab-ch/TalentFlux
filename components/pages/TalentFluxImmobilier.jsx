"use client";
// Page « Métiers de l'immobilier » — FR (/immobilier) et EN (/en/real-estate)
// Mise en page 100 % CSS (media queries), comme la page étudiants.
import InlineStyle from "@/components/InlineStyle";
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/contexts/LangContext";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight, CheckCircle, Building2, Key, Users, Calculator, Wrench, Handshake,
  TrendingUp, ClipboardList, ShieldCheck, Target, Lock, Landmark, Home as HomeIcon,
} from "lucide-react";

const JOBS = {
  fr: [
    { icon: Building2,     c: "#60A5FA", label: "Gérant·e d'immeubles",            d: "Portefeuille locatif ou commercial : baux, locataires, budgets, relation avec les propriétaires." },
    { icon: Users,         c: "#A78BFA", label: "Gérant·e de PPE",                 d: "Assemblées, budgets et décomptes de copropriété, suivi des travaux et du fonds de rénovation." },
    { icon: ClipboardList, c: "#38BDF8", label: "Gestionnaire de bail",            d: "Baux, avenants, indexations, états des lieux, résiliations. Poste clé de toute régie." },
    { icon: Calculator,    c: "#D4AF5A", label: "Comptable immobilier·ère",        d: "Gestionnaire comptable PPE ou locatif : décomptes de charges, facturation, bouclements." },
    { icon: Wrench,        c: "#FB923C", label: "Gérant·e / responsable technique", d: "Entretien, rénovations, sinistres, mandataires. Le lien entre régie et chantier." },
    { icon: Handshake,     c: "#34D399", label: "Courtier·ère immobilier·ère",     d: "Vente et location : estimation, mise en marché, négociation, suivi jusqu'à l'acte." },
    { icon: TrendingUp,    c: "#F472B6", label: "Responsable de vente / promotion", d: "Commercialisation de projets neufs, relation avec promoteurs, architectes et acquéreurs." },
    { icon: Key,           c: "#22D3EE", label: "Asset / property manager",        d: "Pilotage de la valeur d'un parc pour caisses de pension, fonds et grands propriétaires." },
  ],
  en: [
    { icon: Building2,     c: "#60A5FA", label: "Property manager",                d: "Rental or commercial portfolio: leases, tenants, budgets, owner relations." },
    { icon: Users,         c: "#A78BFA", label: "Condominium (PPE) manager",       d: "Owners' meetings, budgets and statements, follow-up of works and the renovation fund." },
    { icon: ClipboardList, c: "#38BDF8", label: "Lease administrator",             d: "Leases, amendments, rent indexation, inspections, terminations. A key role in any agency." },
    { icon: Calculator,    c: "#D4AF5A", label: "Property accountant",             d: "Condominium or rental accounting: service-charge statements, invoicing, closings." },
    { icon: Wrench,        c: "#FB923C", label: "Technical manager",               d: "Maintenance, renovations, claims, contractors. The link between agency and site." },
    { icon: Handshake,     c: "#34D399", label: "Real-estate broker",              d: "Sales and lettings: valuation, marketing, negotiation, follow-up to closing." },
    { icon: TrendingUp,    c: "#F472B6", label: "Sales / development manager",     d: "Marketing of new-build projects, dealings with developers, architects and buyers." },
    { icon: Key,           c: "#22D3EE", label: "Asset / property manager",        d: "Steering the value of a portfolio for pension funds, funds and large owners." },
  ],
};

const T = {
  fr: {
    home: "/", homeLabel: "Accueil", other: "/en/real-estate", otherLabel: "EN",
    nav: [["Métiers", "#metiers"], ["Employeurs", "#employeurs"], ["Candidat·es", "#candidats"]],
    navCta: "Nous écrire",
    badge: "Immobilier · Régies & gérances",
    h1a: "Les bons profils immobiliers,",
    h1b: "avant que vos concurrents les trouvent.",
    lead: "TalentFlux recrute pour les régies, gérances, promoteurs et propriétaires de Suisse romande : gérants d'immeubles, gestionnaires de bail et de PPE, comptables, courtiers et responsables techniques.",
    ctaA: "Je recrute dans l'immobilier", ctaB: "Je suis candidat·e",
    facts: [["10 %", "du salaire annuel, au succès"], ["3 mois", "de garantie de remplacement"], ["0 CHF", "pour les candidat·es"]],
    jobsTag: "Les métiers", jobsH: "Tous les métiers de l'immobilier",
    jobsP: "De la gérance locative à la comptabilité PPE, du courtage au pilotage d'actifs : un recruteur qui connaît les codes du métier.",
    empTag: "Pour les régies et employeurs", empH: "Un recrutement plus rapide, sans risque",
    empP: "Les bons gérants et gestionnaires sont déjà en poste et ne répondent pas aux annonces. Nous allons les chercher.",
    emp: [
      { icon: Target, t: "Approche directe", d: "Nous contactons les professionnels en poste, y compris ceux qui n'ont pas de projet de changement affiché." },
      { icon: ShieldCheck, t: "Profils vérifiés", d: "CFC, brevets fédéraux, formations USPI ou APGCI, maîtrise des logiciels de gestion : tout est vérifié avant présentation." },
      { icon: Landmark, t: "Pour tous les employeurs", d: "Régies, gérances, promoteurs, caisses de pension, coopératives, collectivités publiques." },
    ],
    empNote: "Aucun frais d'entrée : 10 % du salaire annuel brut uniquement en cas d'engagement, garantie de remplacement de 3 mois, sans exclusivité.",
    candTag: "Pour les candidat·es", candH: "Votre prochain poste dans l'immobilier",
    candP: "Gérant·e confirmé·e, jeune diplômé·e d'une filière immobilière ou en reconversion : nous vous présentons à des employeurs sélectionnés, avec votre accord, poste par poste. L'accompagnement est gratuit.",
    candPts: ["Postes à temps plein et temps partiel", "Offres de régies, promoteurs et propriétaires institutionnels", "Confidentialité : aucun envoi sans votre accord"],
    stepsTag: "Comment ça marche", stepsH: "Quatre étapes",
    steps: [["1", "Vous nous écrivez", "Formulaire ci-dessous, en 2 minutes."], ["2", "Cadrage", "Appel de 15 minutes : poste, profil, salaire."], ["3", "Présentation", "2 ou 3 profils anonymisés sous 48 h."], ["4", "Suivi jusqu'à la signature", "Entretiens, offre, garantie de 3 mois."]],
    formTag: "Contact", formH: "Parlons de votre besoin", formP: "Réponse sous 2 jours ouvrés · Aucun engagement",
    who: "Je suis…", whoOpts: [["company", "Une régie / une entreprise"], ["candidate", "Candidat·e"]],
    fFirst: "Prénom *", fLast: "Nom", fEmail: "Email *", fOrg: "Régie / entreprise", fRole: "Métier concerné", fRolePh: "Choisir…", fMsg: "Message",
    msgPh: { company: "Poste à pourvoir, taux d'activité, région, urgence…", candidate: "Votre expérience, formation (brevet, USPI, APGCI), ce que vous cherchez, région…" },
    send: "Envoyer →", sending: "Envoi…", err: "Prénom et email requis.",
    okT: "Message reçu ✓", okP: (n) => `Merci ${n} ! Nous revenons vers vous très vite.`,
    privacy: "LPD suisse & RGPD conformes",
    faqTag: "Questions fréquentes", faqH: "Vos questions",
    faq: [
      ["Combien coûte le service pour une régie ?", "Rien tant que vous n'engagez pas. En cas d'engagement, les honoraires sont de 10 % du salaire annuel brut, avec une garantie de remplacement de 3 mois. Sans exclusivité."],
      ["Travaillez-vous aussi avec des collectivités publiques ?", "Oui, en complément de leur annonce officielle et dans le respect de leurs procédures internes."],
      ["Est-ce payant pour les candidat·es ?", "Non. TalentFlux est rémunéré par l'employeur, uniquement en cas d'embauche."],
      ["Quelles régions couvrez-vous ?", "Toute la Suisse romande (VD, GE, FR, VS, NE, JU), avec une présence forte à Lausanne, Genève et dans le Nord vaudois."],
    ],
    footer: "Agence de recrutement spécialisée · Yverdon-les-Bains, Suisse",
    rights: "Tous droits réservés.", links: [["Confidentialité", "/privacy"], ["CGU", "/cgu"], ["Contact", "/contact"]],
  },
  en: {
    home: "/en", homeLabel: "Home", other: "/immobilier", otherLabel: "FR",
    nav: [["Roles", "#metiers"], ["Employers", "#employeurs"], ["Candidates", "#candidats"]],
    navCta: "Contact us",
    badge: "Real estate · Property management",
    h1a: "The right real-estate talent,",
    h1b: "before your competitors find them.",
    lead: "TalentFlux recruits for property-management agencies, developers and owners across French-speaking Switzerland: property managers, lease and condominium administrators, accountants, brokers and technical managers.",
    ctaA: "I'm hiring in real estate", ctaB: "I'm a candidate",
    facts: [["10 %", "of annual salary, on success"], ["3 months", "replacement guarantee"], ["CHF 0", "for candidates"]],
    jobsTag: "The roles", jobsH: "Every real-estate profession",
    jobsP: "From rental management to condominium accounting, from brokerage to asset management: a recruiter who knows the trade.",
    empTag: "For agencies and employers", empH: "Faster hiring, no risk",
    empP: "The best managers and administrators are already employed and don't answer job ads. We go and find them.",
    emp: [
      { icon: Target, t: "Direct approach", d: "We contact professionals in post, including those with no declared plan to move." },
      { icon: ShieldCheck, t: "Verified profiles", d: "CFC, federal diplomas, USPI or APGCI training, command of management software: all checked before presentation." },
      { icon: Landmark, t: "For every employer", d: "Agencies, developers, pension funds, cooperatives and public bodies." },
    ],
    empNote: "No upfront fees: 10 % of annual gross salary only on hire, 3-month replacement guarantee, non-exclusive.",
    candTag: "For candidates", candH: "Your next role in real estate",
    candP: "Experienced manager, recent graduate of a real-estate programme or career changer: we introduce you to selected employers, with your consent, role by role. Our support is free.",
    candPts: ["Full-time and part-time roles", "Offers from agencies, developers and institutional owners", "Confidentiality: nothing is sent without your consent"],
    stepsTag: "How it works", stepsH: "Four steps",
    steps: [["1", "You write to us", "Form below, takes 2 minutes."], ["2", "Scoping", "15-minute call: role, profile, salary."], ["3", "Introduction", "2 or 3 anonymised profiles within 48 h."], ["4", "Support until signing", "Interviews, offer, 3-month guarantee."]],
    formTag: "Contact", formH: "Let's talk about your need", formP: "Reply within 2 working days · No commitment",
    who: "I am…", whoOpts: [["company", "An agency / a company"], ["candidate", "A candidate"]],
    fFirst: "First name *", fLast: "Last name", fEmail: "Email *", fOrg: "Agency / company", fRole: "Role concerned", fRolePh: "Select…", fMsg: "Message",
    msgPh: { company: "Role to fill, workload, region, urgency…", candidate: "Your experience, training (federal diploma, USPI, APGCI), what you're looking for, region…" },
    send: "Send →", sending: "Sending…", err: "First name and email required.",
    okT: "Message received ✓", okP: (n) => `Thank you ${n}! We'll get back to you shortly.`,
    privacy: "Swiss nFADP & GDPR compliant",
    faqTag: "FAQ", faqH: "Your questions",
    faq: [
      ["What does it cost an agency?", "Nothing unless you hire. On hire, the fee is 10 % of annual gross salary, with a 3-month replacement guarantee. Non-exclusive."],
      ["Do you also work with public bodies?", "Yes, alongside their official job ad and in line with their internal procedures."],
      ["Is it paid for candidates?", "No. TalentFlux is paid by the employer, only if a hire is made."],
      ["Which regions do you cover?", "All of French-speaking Switzerland (VD, GE, FR, VS, NE, JU), with a strong presence in Lausanne, Geneva and northern Vaud."],
    ],
    footer: "Specialised recruitment agency · Yverdon-les-Bains, Switzerland",
    rights: "All rights reserved.", links: [["Privacy", "/privacy"], ["Terms", "/cgu"], ["Contact", "/contact"]],
  },
};

const CSS = `
.im { background:#080D1A; color:#F1F5F9; font-family:'DM Sans',sans-serif; overflow-x:hidden; line-height:1.5; }
.im *, .im *::before, .im *::after { box-sizing:border-box; }
:where(.im) h1, :where(.im) h2, :where(.im) h3, :where(.im) p { margin:0; }
:where(.im) a { color:inherit; text-decoration:none; }
.im-wrap { max-width:1120px; margin:0 auto; padding:0 1.25rem; }
.im-sec { padding:56px 0; }
.im-sec.alt { background:rgba(6,10,20,.6); border-top:1px solid rgba(255,255,255,.06); border-bottom:1px solid rgba(255,255,255,.06); }
.im-tag { color:#60A5FA; font-size:.72rem; font-weight:700; letter-spacing:.16em; text-transform:uppercase; margin-bottom:12px; }
.im-h2 { font-family:'Sora',sans-serif; font-weight:800; font-size:clamp(1.55rem,5vw,2.5rem); line-height:1.2; margin-bottom:12px; }
.im-lead { color:#94A3B8; font-size:.98rem; line-height:1.75; max-width:640px; }
.im-head { margin-bottom:32px; }
.im-head.center { text-align:center; } .im-head.center .im-lead { margin:0 auto; }

/* nav */
.im-nav { position:sticky; top:0; z-index:50; background:rgba(8,13,26,.94); backdrop-filter:blur(16px); border-bottom:1px solid rgba(255,255,255,.06); }
.im-nav-in { height:62px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
.im-logo img { height:32px; width:auto; display:block; }
.im-nav-links { display:none; gap:1.4rem; align-items:center; }
.im-nav-links a { color:#64748B; font-size:.85rem; }
.im-nav-links a:hover { color:#F1F5F9; }
.im-nav-r { display:flex; align-items:center; gap:10px; }
.im-lang { color:#94A3B8; font-size:.78rem; font-weight:700; padding:9px 12px; border:1px solid rgba(255,255,255,.12); border-radius:10px; min-height:40px; display:flex; align-items:center; }
.im-btn { display:inline-flex; align-items:center; justify-content:center; gap:9px; padding:13px 22px; min-height:46px; border-radius:13px; font-weight:700; font-size:.92rem; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; transition:transform .2s, filter .2s; text-align:center; }
.im-btn.p { background:linear-gradient(135deg,#1D4ED8,#3B82F6,#60A5FA); color:#04101F; box-shadow:0 0 28px rgba(59,130,246,.28); }
.im-btn.g { background:rgba(255,255,255,.05); border:1.5px solid rgba(255,255,255,.14); color:#CBD5E1; }
.im-btn:hover { transform:translateY(-2px); filter:brightness(1.08); }
.im-btn.sm { padding:9px 16px; min-height:40px; font-size:.82rem; }

/* hero */
.im-hero { position:relative; padding:56px 0 48px; text-align:center; background-image:linear-gradient(rgba(59,130,246,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,.03) 1px,transparent 1px); background-size:56px 56px; }
.im-hero::before { content:""; position:absolute; top:-80px; left:50%; width:520px; max-width:90vw; height:420px; transform:translateX(-50%); background:radial-gradient(circle,rgba(59,130,246,.13),transparent 70%); pointer-events:none; }
.im-hero > .im-wrap { position:relative; }
.im-badge { display:inline-flex; align-items:center; gap:9px; background:rgba(59,130,246,.08); border:1px solid rgba(96,165,250,.25); border-radius:100px; padding:7px 16px; margin-bottom:22px; color:#BFDBFE; font-size:.78rem; font-weight:700; }
.im-h1 { font-family:'Sora',sans-serif; font-weight:900; font-size:clamp(1.9rem,7.2vw,3.7rem); line-height:1.12; letter-spacing:-.02em; margin-bottom:20px; text-wrap:balance; }
.im-h1 span { background:linear-gradient(135deg,#60A5FA,#A78BFA,#38BDF8); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.im-hero .im-lead { margin:0 auto 30px; }
.im-ctas { display:flex; flex-direction:column; gap:12px; align-items:stretch; max-width:420px; margin:0 auto 36px; }
.im-facts { display:grid; grid-template-columns:1fr; gap:14px; padding-top:28px; border-top:1px solid rgba(255,255,255,.07); }
.im-fact b { display:block; font-family:'Sora',sans-serif; font-weight:800; font-size:1.5rem; background:linear-gradient(135deg,#60A5FA,#38BDF8); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.im-fact span { color:#64748B; font-size:.82rem; }

/* cards */
.im-grid { display:grid; gap:14px; grid-template-columns:1fr; }
.im-card { padding:22px; border-radius:18px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); transition:border-color .25s, transform .25s; }
.im-card:hover { border-color:rgba(96,165,250,.3); transform:translateY(-2px); }
.im-ico { width:42px; height:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; margin-bottom:14px; flex-shrink:0; }
.im-card h3 { font-weight:700; font-size:.98rem; margin-bottom:8px; }
.im-card p { color:#7C8CA3; font-size:.88rem; line-height:1.7; }

/* tracks */
.im-track { display:flex; gap:14px; align-items:flex-start; padding:16px; border-radius:16px; background:rgba(255,255,255,.02); border:1px solid rgba(255,255,255,.07); min-height:64px; transition:background .25s, border-color .25s; }
.im-track:hover { background:rgba(255,255,255,.045); border-color:rgba(255,255,255,.18); }
.im-track .im-ico { margin:0; width:38px; height:38px; }
.im-track b { display:block; font-size:.92rem; margin-bottom:3px; }
.im-track span { color:#7C8CA3; font-size:.8rem; line-height:1.55; display:block; }

/* employers */
.im-note { margin-top:22px; display:flex; gap:10px; align-items:flex-start; color:#94A3B8; font-size:.88rem; }
.im-note svg { flex-shrink:0; margin-top:2px; }
.im-school { display:grid; gap:24px; grid-template-columns:1fr; align-items:center; padding:26px; border-radius:22px; background:linear-gradient(135deg,rgba(29,78,216,.1),rgba(37,99,235,.07)); border:1px solid rgba(96,165,250,.22); }
.im-pts { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
.im-pts li { display:flex; gap:10px; align-items:flex-start; color:#CBD5E1; font-size:.92rem; }
.im-pts svg { flex-shrink:0; margin-top:2px; }

/* steps */
.im-step { padding:20px; border-radius:16px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); }
.im-step i { font-style:normal; font-family:'Sora',sans-serif; font-weight:800; font-size:1.4rem; color:#60A5FA; display:block; margin-bottom:8px; }
.im-step b { display:block; font-size:.95rem; margin-bottom:5px; }
.im-step span { color:#7C8CA3; font-size:.85rem; line-height:1.6; }

/* form */
.im-form { max-width:620px; margin:0 auto; background:rgba(8,14,28,.95); border:1px solid rgba(255,255,255,.09); border-radius:22px; padding:22px; display:flex; flex-direction:column; gap:14px; }
.im-seg { display:grid; grid-template-columns:1fr; gap:8px; }
.im-seg button { padding:12px 14px; min-height:46px; border-radius:12px; border:1.5px solid rgba(255,255,255,.1); background:transparent; color:#94A3B8; font-weight:700; font-size:.86rem; cursor:pointer; font-family:'DM Sans',sans-serif; text-align:left; }
.im-seg button.on { border-color:#60A5FA; background:rgba(59,130,246,.1); color:#F1F5F9; }
.im-row { display:grid; grid-template-columns:1fr; gap:14px; }
.im-form label { display:block; color:#64748B; font-size:.68rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; margin-bottom:6px; }
.im-form input, .im-form select, .im-form textarea { width:100%; padding:12px 14px; min-height:46px; border-radius:11px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); color:#F1F5F9; font-size:16px; font-family:'DM Sans',sans-serif; outline:none; }
.im-form select option { background:#0B1224; color:#F1F5F9; }
.im-form textarea { resize:vertical; line-height:1.6; }
.im-form input:focus, .im-form select:focus, .im-form textarea:focus { border-color:rgba(96,165,250,.6); box-shadow:0 0 0 3px rgba(59,130,246,.12); }
.im-err { padding:10px 13px; border-radius:10px; background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#FCA5A5; font-size:.85rem; }
.im-priv { color:#475569; font-size:.74rem; text-align:center; }

/* faq */
.im-faq { max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:10px; }
.im-faq details { border:1px solid rgba(255,255,255,.08); border-radius:14px; background:rgba(10,16,30,.7); }
.im-faq summary { cursor:pointer; padding:16px 18px; font-weight:700; font-size:.94rem; list-style:none; display:flex; justify-content:space-between; gap:12px; min-height:52px; align-items:center; }
.im-faq summary::-webkit-details-marker { display:none; }
.im-faq summary::after { content:"+"; color:#60A5FA; font-size:1.3rem; flex-shrink:0; }
.im-faq details[open] summary::after { content:"–"; }
.im-faq details p { padding:0 18px 16px; color:#94A3B8; font-size:.9rem; line-height:1.75; }

/* footer */
.im-foot { border-top:1px solid rgba(255,255,255,.06); padding:26px 0 34px; }
.im-foot-in { display:flex; flex-direction:column; gap:16px; }
.im-foot-links { display:flex; flex-wrap:wrap; gap:6px 18px; }
.im-foot-links a { color:#64748B; font-size:.8rem; padding:6px 0; }
.im-foot-links a:hover { color:#CBD5E1; }
.im-foot small { color:#475569; font-size:.74rem; }

@media (min-width:640px) {
  .im-wrap { padding:0 1.6rem; }
  .im-ctas { flex-direction:row; justify-content:center; max-width:none; }
  .im-facts { grid-template-columns:repeat(3,1fr); }
  .im-grid.c2 { grid-template-columns:repeat(2,1fr); }
  .im-grid.c4 { grid-template-columns:repeat(2,1fr); }
  .im-row { grid-template-columns:1fr 1fr; }
  .im-seg { grid-template-columns:repeat(2,1fr); }
  .im-seg button { text-align:center; }
}
@media (min-width:900px) {
  .im-sec { padding:88px 0; }
  .im-hero { padding:88px 0 70px; }
  .im-nav-links { display:flex; }
  .im-grid.c3 { grid-template-columns:repeat(3,1fr); }
  .im-grid.c4 { grid-template-columns:repeat(4,1fr); }
  .im-school { grid-template-columns:1.2fr 1fr; padding:40px; }
  .im-form { padding:34px; }
  .im-foot-in { flex-direction:row; justify-content:space-between; align-items:center; }
}
@media (max-width:380px) { .im-btn { padding:12px 16px; font-size:.88rem; } .im-badge { font-size:.72rem; } }
`;

export default function TalentFluxImmobilier() {
  const lang = useLang();
  const t = lang === "en" ? T.en : T.fr;
  const jobs = lang === "en" ? JOBS.en : JOBS.fr;
  const [who, setWho] = useState("company");
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", org: "", role: "", message: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!f.firstName.trim() || !f.email.trim()) { setError(t.err); return; }
    setSending(true);
    try {
      const whoLabel = t.whoOpts.find(([k]) => k === who)?.[1] || who;
      const meta = [`[Immobilier — ${whoLabel}]`, f.role && `Métier: ${f.role}`].filter(Boolean).join(" · ");
      const { error: ie } = await supabase.from("contact_submissions").insert([{
        type: who === "candidate" ? "candidate" : "recruiter",
        first_name: f.firstName.trim(), last_name: f.lastName.trim(),
        email: f.email.trim().toLowerCase(), company: f.org.trim() || null,
        sector: "general", role: f.role || null,
        message: `${meta}\n${f.message.trim()}`.trim(), status: "new",
      }]);
      if (ie) throw new Error(ie.message);
      setSent(true);
    } catch (err) {
      setError(err.message || (lang === "en" ? "An error occurred." : "Une erreur est survenue."));
    } finally { setSending(false); }
  };

  const go = (id) => (e) => { e.preventDefault(); document.querySelector(id)?.scrollIntoView({ behavior: "smooth" }); };

  return (
    <div className="im">
      <InlineStyle>{CSS}</InlineStyle>

      <header className="im-nav">
        <div className="im-wrap im-nav-in">
          <Link href={t.home} className="im-logo" aria-label="TalentFlux"><img src="/logo.png" alt="TalentFlux" /></Link>
          <nav className="im-nav-links" aria-label="Sections">
            <Link href={t.home}>{t.homeLabel}</Link>
            {t.nav.map(([l, id]) => <a key={id} href={id} onClick={go(id)}>{l}</a>)}
          </nav>
          <div className="im-nav-r">
            <Link href={t.other} className="im-lang" hrefLang={lang === "en" ? "fr" : "en"}>{t.otherLabel}</Link>
            <a href="#contact" onClick={go("#contact")} className="im-btn p sm">{t.navCta}</a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="im-hero">
          <div className="im-wrap">
            <div className="im-badge"><Building2 size={15} /> {t.badge}</div>
            <h1 className="im-h1">{t.h1a}<br /><span>{t.h1b}</span></h1>
            <p className="im-lead">{t.lead}</p>
            <div className="im-ctas">
              <a href="#contact" onClick={go("#contact")} className="im-btn p">{t.ctaA} <ArrowRight size={16} /></a>
              <a href="#entreprises" onClick={go("#entreprises")} className="im-btn g">{t.ctaB}</a>
            </div>
            <div className="im-facts">
              {t.facts.map(([a, b]) => <div key={a} className="im-fact"><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        {/* MÉTIERS */}
        <section id="metiers" className="im-sec alt">
          <div className="im-wrap">
            <div className="im-head center">
              <div className="im-tag">✦ {t.jobsTag}</div>
              <h2 className="im-h2">{t.jobsH}</h2>
              <p className="im-lead">{t.jobsP}</p>
            </div>
            <div className="im-grid c4">
              {jobs.map(({ icon: Icon, c, label, d }) => (
                <div key={label} className="im-card">
                  <div className="im-ico" style={{ background: `${c}18`, border: `1px solid ${c}40` }}><Icon size={20} color={c} strokeWidth={1.6} /></div>
                  <h3 style={{ color: c }}>{label}</h3><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ENTREPRISES */}
        <section id="employeurs" className="im-sec">
          <div className="im-wrap">
            <div className="im-head">
              <div className="im-tag">✦ {t.empTag}</div>
              <h2 className="im-h2">{t.empH}</h2>
              <p className="im-lead">{t.empP}</p>
            </div>
            <div className="im-grid c3">
              {t.emp.map(({ icon: Icon, t: title, d }) => (
                <div key={title} className="im-card">
                  <div className="im-ico" style={{ background: "rgba(212,175,90,.12)", border: "1px solid rgba(212,175,90,.3)" }}><Icon size={20} color="#D4AF5A" strokeWidth={1.5} /></div>
                  <h3>{title}</h3><p>{d}</p>
                </div>
              ))}
            </div>
            <div className="im-note"><CheckCircle size={16} color="#22C55E" /> <span>{t.empNote}</span></div>
          </div>
        </section>

        {/* CANDIDATS */}
        <section id="candidats" className="im-sec alt">
          <div className="im-wrap">
            <div className="im-school">
              <div>
                <div className="im-tag">{t.candTag}</div>
                <h2 className="im-h2">{t.candH}</h2>
                <p className="im-lead">{t.candP}</p>
              </div>
              <ul className="im-pts">
                {t.candPts.map((p) => <li key={p}><CheckCircle size={17} color="#60A5FA" /> <span>{p}</span></li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* ÉTAPES */}
        <section className="im-sec">
          <div className="im-wrap">
            <div className="im-head center">
              <div className="im-tag">✦ {t.stepsTag}</div>
              <h2 className="im-h2">{t.stepsH}</h2>
            </div>
            <div className="im-grid c4">
              {t.steps.map(([n, a, b]) => <div key={n} className="im-step"><i>{n}</i><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="im-sec">
          <div className="im-wrap">
            <div className="im-head center">
              <div className="im-tag">✦ {t.formTag}</div>
              <h2 className="im-h2">{t.formH}</h2>
              <p className="im-lead">{t.formP}</p>
            </div>
            {sent ? (
              <div className="im-form" style={{ textAlign: "center", padding: "44px 22px" }} role="status">
                <CheckCircle size={38} color="#22C55E" style={{ margin: "0 auto" }} />
                <h3 style={{ fontWeight: 700 }}>{t.okT}</h3>
                <p style={{ color: "#94A3B8" }}>{t.okP(f.firstName)}</p>
              </div>
            ) : (
              <form className="im-form" onSubmit={submit} noValidate>
                <div>
                  <label>{t.who}</label>
                  <div className="im-seg" role="group" aria-label={t.who}>
                    {t.whoOpts.map(([k, l]) => (
                      <button type="button" key={k} className={who === k ? "on" : ""} aria-pressed={who === k} onClick={() => setWho(k)}>{l}</button>
                    ))}
                  </div>
                </div>
                <div className="im-row">
                  <div><label htmlFor="im-fn">{t.fFirst}</label><input id="im-fn" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></div>
                  <div><label htmlFor="im-ln">{t.fLast}</label><input id="im-ln" autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></div>
                </div>
                <div><label htmlFor="im-em">{t.fEmail}</label><input id="im-em" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
                {who === "company" && (
                  <div><label htmlFor="im-org">{t.fOrg}</label><input id="im-org" autoComplete="organization" value={f.org} onChange={set("org")} /></div>
                )}
                <div>
                  <label htmlFor="im-tr">{t.fRole}</label>
                  <select id="im-tr" value={f.role} onChange={set("role")}>
                    <option value="">{t.fRolePh}</option>
                    {jobs.map((x) => <option key={x.label} value={x.label}>{x.label}</option>)}
                  </select>
                </div>
                <div><label htmlFor="im-msg">{t.fMsg}</label><textarea id="im-msg" rows={4} placeholder={t.msgPh[who]} value={f.message} onChange={set("message")} /></div>
                {error && <div className="im-err" role="alert">{error}</div>}
                <button type="submit" className="im-btn p" disabled={sending} style={sending ? { opacity: .6, cursor: "not-allowed" } : undefined}>{sending ? t.sending : t.send}</button>
                <p className="im-priv">🔒 {t.privacy}</p>
              </form>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section className="im-sec alt">
          <div className="im-wrap">
            <div className="im-head center">
              <div className="im-tag">✦ {t.faqTag}</div>
              <h2 className="im-h2">{t.faqH}</h2>
            </div>
            <div className="im-faq">
              {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="im-foot">
        <div className="im-wrap im-foot-in">
          <div>
            <img src="/logo.png" alt="TalentFlux" style={{ height: 28, width: "auto", display: "block", marginBottom: 8 }} />
            <small>{t.footer} · © {new Date().getFullYear()} TalentFlux. {t.rights}</small>
          </div>
          <div className="im-foot-links">
            {t.links.map(([l, to]) => <Link key={to} href={to}>{l}</Link>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
