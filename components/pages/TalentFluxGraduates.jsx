"use client";
// Page « Étudiants & jeunes diplômés » — FR (/etudiants) et EN (/en/graduates)
// Mise en page 100 % CSS (media queries) : pas de saut de layout au chargement mobile.
import InlineStyle from "@/components/InlineStyle";
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/contexts/LangContext";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight, CheckCircle, GraduationCap, Building2, School, Target, FileText,
  MessageSquare, Handshake, Terminal, Landmark, Cpu, Leaf, Signal, FlaskConical,
  Scale, HardHat, Lock,
} from "lucide-react";

// ── Filières → 9 verticales ───────────────────────────────────
const TRACKS = {
  fr: [
    { icon: Terminal,     c: "#38BDF8", label: "IT & Digital",           path: "/it",          fields: "Informatique, data, cybersécurité (HES, EPF, universités)" },
    { icon: Landmark,     c: "#D4AF5A", label: "Finance & Contrôle",     path: "/finance",     fields: "Économie, finance, comptabilité, audit" },
    { icon: Cpu,          c: "#818CF8", label: "Ingénierie & Technique", path: "/ingenierie",  fields: "Mécanique, microtechnique, électronique, automation" },
    { icon: Signal,       c: "#0EA5E9", label: "Télécommunications",     path: "/telecom",     fields: "Réseaux, RF, fibre, systèmes de communication" },
    { icon: FlaskConical, c: "#C026D3", label: "Pharma & Life Sciences", path: "/pharma",      fields: "Pharmacie, biologie, chimie, biotechnologie" },
    { icon: Scale,        c: "#748FFC", label: "Droit & Compliance",     path: "/juridique",   fields: "Master en droit, stage d'avocat, compliance" },
    { icon: HardHat,      c: "#FB923C", label: "BTP & Architecture",     path: "/btp",         fields: "Architecture, génie civil, direction de travaux" },
    { icon: Building2,    c: "#F472B6", label: "Immobilier",             path: "/immobilier",  fields: "Brevets immobiliers (USPI, APGCI), gestion, courtage, comptabilité" },
    { icon: Leaf,         c: "#22C55E", label: "Paysagisme",             path: "/paysagisme",  fields: "Architecture du paysage, CFC, brevets, arboriculture" },
  ],
  en: [
    { icon: Terminal,     c: "#38BDF8", label: "IT & Digital",              path: "/en/it",         fields: "Computer science, data, cybersecurity (UAS, EPF, universities)" },
    { icon: Landmark,     c: "#D4AF5A", label: "Finance & Control",         path: "/en/finance",    fields: "Economics, finance, accounting, audit" },
    { icon: Cpu,          c: "#818CF8", label: "Engineering & Technical",   path: "/en/ingenierie", fields: "Mechanical, microtechnology, electronics, automation" },
    { icon: Signal,       c: "#0EA5E9", label: "Telecommunications",        path: "/en/telecom",    fields: "Networks, RF, fibre, communication systems" },
    { icon: FlaskConical, c: "#C026D3", label: "Pharma & Life Sciences",    path: "/en/pharma",     fields: "Pharmacy, biology, chemistry, biotechnology" },
    { icon: Scale,        c: "#748FFC", label: "Law & Compliance",          path: "/en/juridique",  fields: "Master in law, bar traineeship, compliance" },
    { icon: HardHat,      c: "#FB923C", label: "Construction & Architecture", path: "/en/btp",      fields: "Architecture, civil engineering, site management" },
    { icon: Building2,    c: "#F472B6", label: "Real Estate",               path: "/en/real-estate", fields: "Real-estate diplomas (USPI, APGCI), management, brokerage, accounting" },
    { icon: Leaf,         c: "#22C55E", label: "Landscaping",               path: "/en/paysagisme", fields: "Landscape architecture, CFC, certificates, arboriculture" },
  ],
};

const T = {
  fr: {
    home: "/", homeLabel: "Accueil", other: "/en/graduates", otherLabel: "EN",
    nav: [["Étudiants", "#etudiants"], ["Entreprises", "#entreprises"], ["Écoles", "#ecoles"]],
    navCta: "Postuler",
    badge: "Étudiants & jeunes diplômés",
    h1a: "Du diplôme au premier poste,",
    h1b: "sans candidature perdue.",
    lead: "TalentFlux met en relation les étudiants et jeunes diplômés de Suisse romande avec des employeurs sélectionnés dans 9 secteurs : stages, premiers CDI, programmes de relève.",
    ctaA: "Je suis étudiant·e / diplômé·e", ctaB: "Je recrute des jeunes talents",
    facts: [["0 CHF", "pour les candidat·es"], ["9", "secteurs spécialisés"], ["Suisse romande", "& alémanique"]],
    studTag: "Pour les étudiants et diplômés",
    studH: "Un recruteur qui connaît votre filière",
    studP: "Pas de portail anonyme : un interlocuteur humain, spécialisé dans votre secteur, qui présente votre profil aux bons employeurs.",
    benefits: [
      { icon: Target, t: "Matching par filière", d: "Votre diplôme, votre spécialisation et vos envies d'abord. Nous ne vous proposons que des postes qui font sens." },
      { icon: FileText, t: "CV et dossier affûtés", d: "Retours concrets sur votre CV et votre lettre, adaptés aux usages des employeurs suisses." },
      { icon: MessageSquare, t: "Préparation aux entretiens", d: "Vous savez ce que l'employeur attend, quoi demander et comment aborder la question du salaire." },
      { icon: Lock, t: "Confidentialité", d: "Votre dossier n'est transmis qu'avec votre accord, poste par poste. Conforme LPD suisse et RGPD." },
    ],
    tracksTag: "Nos 9 secteurs", tracksH: "Quelle que soit votre filière",
    tracksP: "Chaque secteur a son propre recruteur spécialisé. Choisissez le vôtre.",
    compTag: "Pour les entreprises", compH: "Recrutez la relève avant vos concurrents",
    compP: "Les jeunes diplômés les plus recherchés trouvent un poste avant la fin de leurs études. Nous vous aidons à les rencontrer à temps.",
    comp: [
      { icon: GraduationCap, t: "Premiers postes et CDI", d: "Jeunes diplômés HES, EPF, universités et titulaires de brevets fédéraux, présentés après vérification du parcours." },
      { icon: Handshake, t: "Stages, alternance, relève", d: "Nous structurons vos stages, vos programmes de relève et vos passages du stage au CDI." },
      { icon: Target, t: "Approche directe", d: "Nous allons chercher les meilleurs profils de chaque volée, sans attendre qu'ils répondent à une annonce." },
    ],
    compNote: "100 % au succès : aucun frais avant embauche. Garantie de remplacement de 3 mois.",
    schoolTag: "Pour les écoles et organismes de formation",
    schoolH: "Offrez des débouchés à vos étudiants",
    schoolP: "Hautes écoles, filières de brevet fédéral, associations professionnelles : nous relayons des offres sélectionnées vers vos étudiants et diplômés, sans frais pour vous ni pour eux.",
    schoolPts: ["Offres adaptées à votre filière", "Relais par newsletter, réseau d'anciens ou cours", "Interlocuteur unique pour votre école"],
    stepsTag: "Comment ça marche", stepsH: "Quatre étapes",
    steps: [["1", "Vous nous écrivez", "Formulaire ci-dessous, en 2 minutes."], ["2", "Échange de cadrage", "Appel ou visio : votre profil, vos critères."], ["3", "Présentation", "Nous présentons votre dossier aux employeurs retenus."], ["4", "Suivi jusqu'à la signature", "Entretiens, offre, démarrage : nous restons là."]],
    formTag: "Contact", formH: "Parlons de votre projet", formP: "Réponse sous 2 jours ouvrés · Aucun engagement",
    who: "Je suis…", whoOpts: [["student", "Étudiant·e / diplômé·e"], ["company", "Une entreprise"], ["school", "Une école / un organisme de formation"]],
    fFirst: "Prénom *", fLast: "Nom", fEmail: "Email *", fOrg: "Entreprise / école", fTrack: "Filière / secteur", fTrackPh: "Choisir…", fYear: "Année de diplôme", fMsg: "Message",
    msgPh: { student: "Votre diplôme, ce que vous cherchez (stage, premier CDI), région, disponibilité…", company: "Poste, profil junior recherché, volume, délai…", school: "Votre filière, le nombre d'étudiants, comment relayer les offres…" },
    send: "Envoyer →", sending: "Envoi…", err: "Prénom et email requis.",
    okT: "Message reçu ✓", okP: (n) => `Merci ${n} ! Nous revenons vers vous très vite.`,
    privacy: "LPD suisse & RGPD conformes",
    faqTag: "Questions fréquentes", faqH: "Vos questions",
    faq: [
      ["C'est payant pour les étudiants et diplômés ?", "Non. TalentFlux est rémunéré par l'employeur, uniquement en cas d'embauche. Il n'y a aucun frais pour les candidat·es."],
      ["Faut-il déjà avoir de l'expérience ?", "Non. Nous travaillons avec des étudiants en fin de cursus, des diplômés et des personnes en reconversion. Un stage ou un projet de fin d'études suffit comme point de départ."],
      ["Mon dossier est-il transmis sans mon accord ?", "Jamais. Chaque transmission à un employeur est validée avec vous, poste par poste."],
      ["Quelles régions couvrez-vous ?", "Toute la Suisse romande en priorité (VD, GE, FR, VS, NE, JU), ainsi que la Suisse alémanique selon les secteurs."],
    ],
    footer: "Agence de recrutement spécialisée · Yverdon-les-Bains, Suisse",
    rights: "Tous droits réservés.", links: [["Confidentialité", "/privacy"], ["CGU", "/cgu"], ["Contact", "/contact"]],
  },
  en: {
    home: "/en", homeLabel: "Home", other: "/etudiants", otherLabel: "FR",
    nav: [["Students", "#etudiants"], ["Employers", "#entreprises"], ["Schools", "#ecoles"]],
    navCta: "Apply",
    badge: "Students & recent graduates",
    h1a: "From degree to first job,",
    h1b: "without a lost application.",
    lead: "TalentFlux connects students and recent graduates in French-speaking Switzerland with selected employers across 9 sectors: internships, first permanent roles, graduate programmes.",
    ctaA: "I'm a student / graduate", ctaB: "I hire young talent",
    facts: [["CHF 0", "for candidates"], ["9", "specialised sectors"], ["French & German", "speaking Switzerland"]],
    studTag: "For students and graduates",
    studH: "A recruiter who knows your field",
    studP: "No anonymous portal: a human contact, specialised in your sector, who presents your profile to the right employers.",
    benefits: [
      { icon: Target, t: "Field-based matching", d: "Your degree, specialisation and goals first. We only suggest roles that make sense for you." },
      { icon: FileText, t: "Sharper CV and file", d: "Concrete feedback on your CV and cover letter, adapted to Swiss employers' expectations." },
      { icon: MessageSquare, t: "Interview preparation", d: "Know what the employer expects, what to ask and how to approach the salary question." },
      { icon: Lock, t: "Confidentiality", d: "Your file is only forwarded with your consent, role by role. Swiss nFADP and GDPR compliant." },
    ],
    tracksTag: "Our 9 sectors", tracksH: "Whatever your field",
    tracksP: "Each sector has its own specialised recruiter. Pick yours.",
    compTag: "For employers", compH: "Hire the next generation before your competitors",
    compP: "The most sought-after graduates find a job before they finish their studies. We help you meet them in time.",
    comp: [
      { icon: GraduationCap, t: "First roles and permanent hires", d: "Graduates from UAS, EPF and universities, plus federal diploma holders, presented after background verification." },
      { icon: Handshake, t: "Internships, apprenticeships, talent pipeline", d: "We structure your internships, graduate programmes and the move from internship to permanent contract." },
      { icon: Target, t: "Direct approach", d: "We reach out to the best profiles of each cohort, without waiting for them to answer a job ad." },
    ],
    compNote: "100% success-based: no fees until hire. 3-month replacement guarantee.",
    schoolTag: "For schools and training providers",
    schoolH: "Open doors for your students",
    schoolP: "Universities of applied sciences, federal diploma programmes, professional associations: we relay selected offers to your students and graduates, at no cost to you or to them.",
    schoolPts: ["Offers matched to your programme", "Relay via newsletter, alumni network or classes", "A single contact for your school"],
    stepsTag: "How it works", stepsH: "Four steps",
    steps: [["1", "You write to us", "Form below, takes 2 minutes."], ["2", "Scoping call", "Phone or video: your profile, your criteria."], ["3", "Introduction", "We present your file to selected employers."], ["4", "Support until signing", "Interviews, offer, start date: we stay with you."]],
    formTag: "Contact", formH: "Let's talk about your project", formP: "Reply within 2 working days · No commitment",
    who: "I am…", whoOpts: [["student", "A student / graduate"], ["company", "A company"], ["school", "A school / training provider"]],
    fFirst: "First name *", fLast: "Last name", fEmail: "Email *", fOrg: "Company / school", fTrack: "Field / sector", fTrackPh: "Select…", fYear: "Graduation year", fMsg: "Message",
    msgPh: { student: "Your degree, what you're looking for (internship, first job), region, availability…", company: "Role, junior profile wanted, volume, timeline…", school: "Your programme, number of students, how to relay offers…" },
    send: "Send →", sending: "Sending…", err: "First name and email required.",
    okT: "Message received ✓", okP: (n) => `Thank you ${n}! We'll get back to you shortly.`,
    privacy: "Swiss nFADP & GDPR compliant",
    faqTag: "FAQ", faqH: "Your questions",
    faq: [
      ["Is it paid for students and graduates?", "No. TalentFlux is paid by the employer, only if a hire is made. There is no cost for candidates."],
      ["Do I need experience already?", "No. We work with final-year students, graduates and career changers. An internship or a thesis project is a good enough starting point."],
      ["Is my file sent without my consent?", "Never. Every submission to an employer is agreed with you, role by role."],
      ["Which regions do you cover?", "French-speaking Switzerland first (VD, GE, FR, VS, NE, JU), plus German-speaking Switzerland depending on the sector."],
    ],
    footer: "Specialised recruitment agency · Yverdon-les-Bains, Switzerland",
    rights: "All rights reserved.", links: [["Privacy", "/privacy"], ["Terms", "/cgu"], ["Contact", "/contact"]],
  },
};

const CSS = `
.gr { background:#080D1A; color:#F1F5F9; font-family:'DM Sans',sans-serif; overflow-x:hidden; line-height:1.5; }
.gr *, .gr *::before, .gr *::after { box-sizing:border-box; }
:where(.gr) h1, :where(.gr) h2, :where(.gr) h3, :where(.gr) p { margin:0; }
:where(.gr) a { color:inherit; text-decoration:none; }
.gr-wrap { max-width:1120px; margin:0 auto; padding:0 1.25rem; }
.gr-sec { padding:56px 0; }
.gr-sec.alt { background:rgba(6,10,20,.6); border-top:1px solid rgba(255,255,255,.06); border-bottom:1px solid rgba(255,255,255,.06); }
.gr-tag { color:#2DD4BF; font-size:.72rem; font-weight:700; letter-spacing:.16em; text-transform:uppercase; margin-bottom:12px; }
.gr-h2 { font-family:'Sora',sans-serif; font-weight:800; font-size:clamp(1.55rem,5vw,2.5rem); line-height:1.2; margin-bottom:12px; }
.gr-lead { color:#94A3B8; font-size:.98rem; line-height:1.75; max-width:640px; }
.gr-head { margin-bottom:32px; }
.gr-head.center { text-align:center; } .gr-head.center .gr-lead { margin:0 auto; }

/* nav */
.gr-nav { position:sticky; top:0; z-index:50; background:rgba(8,13,26,.94); backdrop-filter:blur(16px); border-bottom:1px solid rgba(255,255,255,.06); }
.gr-nav-in { height:62px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
.gr-logo img { height:32px; width:auto; display:block; }
.gr-nav-links { display:none; gap:1.4rem; align-items:center; }
.gr-nav-links a { color:#64748B; font-size:.85rem; }
.gr-nav-links a:hover { color:#F1F5F9; }
.gr-nav-r { display:flex; align-items:center; gap:10px; }
.gr-lang { color:#94A3B8; font-size:.78rem; font-weight:700; padding:9px 12px; border:1px solid rgba(255,255,255,.12); border-radius:10px; min-height:40px; display:flex; align-items:center; }
.gr-btn { display:inline-flex; align-items:center; justify-content:center; gap:9px; padding:13px 22px; min-height:46px; border-radius:13px; font-weight:700; font-size:.92rem; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; transition:transform .2s, filter .2s; text-align:center; }
.gr-btn.p { background:linear-gradient(135deg,#0D9488,#14B8A6,#2DD4BF); color:#04141A; box-shadow:0 0 28px rgba(20,184,166,.28); }
.gr-btn.g { background:rgba(255,255,255,.05); border:1.5px solid rgba(255,255,255,.14); color:#CBD5E1; }
.gr-btn:hover { transform:translateY(-2px); filter:brightness(1.08); }
.gr-btn.sm { padding:9px 16px; min-height:40px; font-size:.82rem; }

/* hero */
.gr-hero { position:relative; padding:56px 0 48px; text-align:center; background-image:linear-gradient(rgba(20,184,166,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(20,184,166,.03) 1px,transparent 1px); background-size:56px 56px; }
.gr-hero::before { content:""; position:absolute; top:-80px; left:50%; width:520px; max-width:90vw; height:420px; transform:translateX(-50%); background:radial-gradient(circle,rgba(20,184,166,.13),transparent 70%); pointer-events:none; }
.gr-hero > .gr-wrap { position:relative; }
.gr-badge { display:inline-flex; align-items:center; gap:9px; background:rgba(20,184,166,.08); border:1px solid rgba(45,212,191,.25); border-radius:100px; padding:7px 16px; margin-bottom:22px; color:#99F6E4; font-size:.78rem; font-weight:700; }
.gr-h1 { font-family:'Sora',sans-serif; font-weight:900; font-size:clamp(1.9rem,7.2vw,3.7rem); line-height:1.12; letter-spacing:-.02em; margin-bottom:20px; text-wrap:balance; }
.gr-h1 span { background:linear-gradient(135deg,#2DD4BF,#38BDF8,#818CF8); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.gr-hero .gr-lead { margin:0 auto 30px; }
.gr-ctas { display:flex; flex-direction:column; gap:12px; align-items:stretch; max-width:420px; margin:0 auto 36px; }
.gr-facts { display:grid; grid-template-columns:1fr; gap:14px; padding-top:28px; border-top:1px solid rgba(255,255,255,.07); }
.gr-fact b { display:block; font-family:'Sora',sans-serif; font-weight:800; font-size:1.5rem; background:linear-gradient(135deg,#2DD4BF,#38BDF8); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.gr-fact span { color:#64748B; font-size:.82rem; }

/* cards */
.gr-grid { display:grid; gap:14px; grid-template-columns:1fr; }
.gr-card { padding:22px; border-radius:18px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); transition:border-color .25s, transform .25s; }
.gr-card:hover { border-color:rgba(45,212,191,.3); transform:translateY(-2px); }
.gr-ico { width:42px; height:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; margin-bottom:14px; flex-shrink:0; }
.gr-card h3 { font-weight:700; font-size:.98rem; margin-bottom:8px; }
.gr-card p { color:#7C8CA3; font-size:.88rem; line-height:1.7; }

/* tracks */
.gr-track { display:flex; gap:14px; align-items:flex-start; padding:16px; border-radius:16px; background:rgba(255,255,255,.02); border:1px solid rgba(255,255,255,.07); min-height:64px; transition:background .25s, border-color .25s; }
.gr-track:hover { background:rgba(255,255,255,.045); border-color:rgba(255,255,255,.18); }
.gr-track .gr-ico { margin:0; width:38px; height:38px; }
.gr-track b { display:block; font-size:.92rem; margin-bottom:3px; }
.gr-track span { color:#7C8CA3; font-size:.8rem; line-height:1.55; display:block; }

/* employers */
.gr-note { margin-top:22px; display:flex; gap:10px; align-items:flex-start; color:#94A3B8; font-size:.88rem; }
.gr-note svg { flex-shrink:0; margin-top:2px; }
.gr-school { display:grid; gap:24px; grid-template-columns:1fr; align-items:center; padding:26px; border-radius:22px; background:linear-gradient(135deg,rgba(13,148,136,.1),rgba(37,99,235,.07)); border:1px solid rgba(45,212,191,.22); }
.gr-pts { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
.gr-pts li { display:flex; gap:10px; align-items:flex-start; color:#CBD5E1; font-size:.92rem; }
.gr-pts svg { flex-shrink:0; margin-top:2px; }

/* steps */
.gr-step { padding:20px; border-radius:16px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); }
.gr-step i { font-style:normal; font-family:'Sora',sans-serif; font-weight:800; font-size:1.4rem; color:#2DD4BF; display:block; margin-bottom:8px; }
.gr-step b { display:block; font-size:.95rem; margin-bottom:5px; }
.gr-step span { color:#7C8CA3; font-size:.85rem; line-height:1.6; }

/* form */
.gr-form { max-width:620px; margin:0 auto; background:rgba(8,14,28,.95); border:1px solid rgba(255,255,255,.09); border-radius:22px; padding:22px; display:flex; flex-direction:column; gap:14px; }
.gr-seg { display:grid; grid-template-columns:1fr; gap:8px; }
.gr-seg button { padding:12px 14px; min-height:46px; border-radius:12px; border:1.5px solid rgba(255,255,255,.1); background:transparent; color:#94A3B8; font-weight:700; font-size:.86rem; cursor:pointer; font-family:'DM Sans',sans-serif; text-align:left; }
.gr-seg button.on { border-color:#2DD4BF; background:rgba(20,184,166,.1); color:#F1F5F9; }
.gr-row { display:grid; grid-template-columns:1fr; gap:14px; }
.gr-form label { display:block; color:#64748B; font-size:.68rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; margin-bottom:6px; }
.gr-form input, .gr-form select, .gr-form textarea { width:100%; padding:12px 14px; min-height:46px; border-radius:11px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); color:#F1F5F9; font-size:16px; font-family:'DM Sans',sans-serif; outline:none; }
.gr-form select option { background:#0B1224; color:#F1F5F9; }
.gr-form textarea { resize:vertical; line-height:1.6; }
.gr-form input:focus, .gr-form select:focus, .gr-form textarea:focus { border-color:rgba(45,212,191,.6); box-shadow:0 0 0 3px rgba(20,184,166,.12); }
.gr-err { padding:10px 13px; border-radius:10px; background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#FCA5A5; font-size:.85rem; }
.gr-priv { color:#475569; font-size:.74rem; text-align:center; }

/* faq */
.gr-faq { max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:10px; }
.gr-faq details { border:1px solid rgba(255,255,255,.08); border-radius:14px; background:rgba(10,16,30,.7); }
.gr-faq summary { cursor:pointer; padding:16px 18px; font-weight:700; font-size:.94rem; list-style:none; display:flex; justify-content:space-between; gap:12px; min-height:52px; align-items:center; }
.gr-faq summary::-webkit-details-marker { display:none; }
.gr-faq summary::after { content:"+"; color:#2DD4BF; font-size:1.3rem; flex-shrink:0; }
.gr-faq details[open] summary::after { content:"–"; }
.gr-faq details p { padding:0 18px 16px; color:#94A3B8; font-size:.9rem; line-height:1.75; }

/* footer */
.gr-foot { border-top:1px solid rgba(255,255,255,.06); padding:26px 0 34px; }
.gr-foot-in { display:flex; flex-direction:column; gap:16px; }
.gr-foot-links { display:flex; flex-wrap:wrap; gap:6px 18px; }
.gr-foot-links a { color:#64748B; font-size:.8rem; padding:6px 0; }
.gr-foot-links a:hover { color:#CBD5E1; }
.gr-foot small { color:#475569; font-size:.74rem; }

@media (min-width:640px) {
  .gr-wrap { padding:0 1.6rem; }
  .gr-ctas { flex-direction:row; justify-content:center; max-width:none; }
  .gr-facts { grid-template-columns:repeat(3,1fr); }
  .gr-grid.c2 { grid-template-columns:repeat(2,1fr); }
  .gr-grid.c4 { grid-template-columns:repeat(2,1fr); }
  .gr-row { grid-template-columns:1fr 1fr; }
  .gr-seg { grid-template-columns:repeat(3,1fr); }
  .gr-seg button { text-align:center; }
}
@media (min-width:900px) {
  .gr-sec { padding:88px 0; }
  .gr-hero { padding:88px 0 70px; }
  .gr-nav-links { display:flex; }
  .gr-grid.c3 { grid-template-columns:repeat(3,1fr); }
  .gr-grid.c4 { grid-template-columns:repeat(4,1fr); }
  .gr-school { grid-template-columns:1.2fr 1fr; padding:40px; }
  .gr-form { padding:34px; }
  .gr-foot-in { flex-direction:row; justify-content:space-between; align-items:center; }
}
@media (max-width:380px) { .gr-btn { padding:12px 16px; font-size:.88rem; } .gr-badge { font-size:.72rem; } }
`;

export default function TalentFluxGraduates() {
  const lang = useLang();
  const t = lang === "en" ? T.en : T.fr;
  const tracks = lang === "en" ? TRACKS.en : TRACKS.fr;
  const [who, setWho] = useState("student");
  const [f, setF] = useState({ firstName: "", lastName: "", email: "", org: "", track: "", year: "", message: "" });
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
      const meta = [`[Étudiants & diplômés — ${whoLabel}]`, f.track && `Filière: ${f.track}`, f.year && `Diplôme: ${f.year}`].filter(Boolean).join(" · ");
      const { error: ie } = await supabase.from("contact_submissions").insert([{
        type: who === "student" ? "candidate" : "recruiter",
        first_name: f.firstName.trim(), last_name: f.lastName.trim(),
        email: f.email.trim().toLowerCase(), company: f.org.trim() || null,
        sector: "general", role: f.track || null,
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
    <div className="gr">
      <InlineStyle>{CSS}</InlineStyle>

      <header className="gr-nav">
        <div className="gr-wrap gr-nav-in">
          <Link href={t.home} className="gr-logo" aria-label="TalentFlux"><img src="/logo.png" alt="TalentFlux" /></Link>
          <nav className="gr-nav-links" aria-label="Sections">
            <Link href={t.home}>{t.homeLabel}</Link>
            {t.nav.map(([l, id]) => <a key={id} href={id} onClick={go(id)}>{l}</a>)}
          </nav>
          <div className="gr-nav-r">
            <Link href={t.other} className="gr-lang" hrefLang={lang === "en" ? "fr" : "en"}>{t.otherLabel}</Link>
            <a href="#contact" onClick={go("#contact")} className="gr-btn p sm">{t.navCta}</a>
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section className="gr-hero">
          <div className="gr-wrap">
            <div className="gr-badge"><GraduationCap size={15} /> {t.badge}</div>
            <h1 className="gr-h1">{t.h1a}<br /><span>{t.h1b}</span></h1>
            <p className="gr-lead">{t.lead}</p>
            <div className="gr-ctas">
              <a href="#contact" onClick={go("#contact")} className="gr-btn p">{t.ctaA} <ArrowRight size={16} /></a>
              <a href="#entreprises" onClick={go("#entreprises")} className="gr-btn g">{t.ctaB}</a>
            </div>
            <div className="gr-facts">
              {t.facts.map(([a, b]) => <div key={a} className="gr-fact"><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        {/* ÉTUDIANTS */}
        <section id="etudiants" className="gr-sec alt">
          <div className="gr-wrap">
            <div className="gr-head center">
              <div className="gr-tag">✦ {t.studTag}</div>
              <h2 className="gr-h2">{t.studH}</h2>
              <p className="gr-lead">{t.studP}</p>
            </div>
            <div className="gr-grid c4">
              {t.benefits.map(({ icon: Icon, t: title, d }) => (
                <div key={title} className="gr-card">
                  <div className="gr-ico" style={{ background: "rgba(45,212,191,.12)", border: "1px solid rgba(45,212,191,.3)" }}><Icon size={20} color="#2DD4BF" strokeWidth={1.5} /></div>
                  <h3>{title}</h3><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8 FILIÈRES */}
        <section className="gr-sec">
          <div className="gr-wrap">
            <div className="gr-head center">
              <div className="gr-tag">✦ {t.tracksTag}</div>
              <h2 className="gr-h2">{t.tracksH}</h2>
              <p className="gr-lead">{t.tracksP}</p>
            </div>
            <div className="gr-grid c3">
              {tracks.map(({ icon: Icon, c, label, path, fields }) => (
                <Link key={path} href={path} className="gr-track">
                  <div className="gr-ico" style={{ background: `${c}18`, border: `1px solid ${c}40` }}><Icon size={18} color={c} strokeWidth={1.6} /></div>
                  <div><b style={{ color: c }}>{label}</b><span>{fields}</span></div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ENTREPRISES */}
        <section id="entreprises" className="gr-sec alt">
          <div className="gr-wrap">
            <div className="gr-head">
              <div className="gr-tag">✦ {t.compTag}</div>
              <h2 className="gr-h2">{t.compH}</h2>
              <p className="gr-lead">{t.compP}</p>
            </div>
            <div className="gr-grid c3">
              {t.comp.map(({ icon: Icon, t: title, d }) => (
                <div key={title} className="gr-card">
                  <div className="gr-ico" style={{ background: "rgba(212,175,90,.12)", border: "1px solid rgba(212,175,90,.3)" }}><Icon size={20} color="#D4AF5A" strokeWidth={1.5} /></div>
                  <h3>{title}</h3><p>{d}</p>
                </div>
              ))}
            </div>
            <div className="gr-note"><CheckCircle size={16} color="#22C55E" /> <span>{t.compNote}</span></div>
          </div>
        </section>

        {/* ÉCOLES */}
        <section id="ecoles" className="gr-sec">
          <div className="gr-wrap">
            <div className="gr-school">
              <div>
                <div className="gr-tag"><School size={13} style={{ verticalAlign: "-2px" }} /> {t.schoolTag}</div>
                <h2 className="gr-h2">{t.schoolH}</h2>
                <p className="gr-lead">{t.schoolP}</p>
              </div>
              <ul className="gr-pts">
                {t.schoolPts.map((p) => <li key={p}><CheckCircle size={17} color="#2DD4BF" /> <span>{p}</span></li>)}
              </ul>
            </div>
          </div>
        </section>

        {/* ÉTAPES */}
        <section className="gr-sec alt">
          <div className="gr-wrap">
            <div className="gr-head center">
              <div className="gr-tag">✦ {t.stepsTag}</div>
              <h2 className="gr-h2">{t.stepsH}</h2>
            </div>
            <div className="gr-grid c4">
              {t.steps.map(([n, a, b]) => <div key={n} className="gr-step"><i>{n}</i><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className="gr-sec">
          <div className="gr-wrap">
            <div className="gr-head center">
              <div className="gr-tag">✦ {t.formTag}</div>
              <h2 className="gr-h2">{t.formH}</h2>
              <p className="gr-lead">{t.formP}</p>
            </div>
            {sent ? (
              <div className="gr-form" style={{ textAlign: "center", padding: "44px 22px" }} role="status">
                <CheckCircle size={38} color="#22C55E" style={{ margin: "0 auto" }} />
                <h3 style={{ fontWeight: 700 }}>{t.okT}</h3>
                <p style={{ color: "#94A3B8" }}>{t.okP(f.firstName)}</p>
              </div>
            ) : (
              <form className="gr-form" onSubmit={submit} noValidate>
                <div>
                  <label>{t.who}</label>
                  <div className="gr-seg" role="group" aria-label={t.who}>
                    {t.whoOpts.map(([k, l]) => (
                      <button type="button" key={k} className={who === k ? "on" : ""} aria-pressed={who === k} onClick={() => setWho(k)}>{l}</button>
                    ))}
                  </div>
                </div>
                <div className="gr-row">
                  <div><label htmlFor="gr-fn">{t.fFirst}</label><input id="gr-fn" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></div>
                  <div><label htmlFor="gr-ln">{t.fLast}</label><input id="gr-ln" autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></div>
                </div>
                <div><label htmlFor="gr-em">{t.fEmail}</label><input id="gr-em" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
                {who !== "student" && (
                  <div><label htmlFor="gr-org">{t.fOrg}</label><input id="gr-org" autoComplete="organization" value={f.org} onChange={set("org")} /></div>
                )}
                <div className="gr-row">
                  <div>
                    <label htmlFor="gr-tr">{t.fTrack}</label>
                    <select id="gr-tr" value={f.track} onChange={set("track")}>
                      <option value="">{t.fTrackPh}</option>
                      {tracks.map((x) => <option key={x.path} value={x.label}>{x.label}</option>)}
                    </select>
                  </div>
                  {who === "student" && (
                    <div><label htmlFor="gr-yr">{t.fYear}</label><input id="gr-yr" inputMode="numeric" placeholder="2027" value={f.year} onChange={set("year")} /></div>
                  )}
                </div>
                <div><label htmlFor="gr-msg">{t.fMsg}</label><textarea id="gr-msg" rows={4} placeholder={t.msgPh[who]} value={f.message} onChange={set("message")} /></div>
                {error && <div className="gr-err" role="alert">{error}</div>}
                <button type="submit" className="gr-btn p" disabled={sending} style={sending ? { opacity: .6, cursor: "not-allowed" } : undefined}>{sending ? t.sending : t.send}</button>
                <p className="gr-priv">🔒 {t.privacy}</p>
              </form>
            )}
          </div>
        </section>

        {/* FAQ */}
        <section className="gr-sec alt">
          <div className="gr-wrap">
            <div className="gr-head center">
              <div className="gr-tag">✦ {t.faqTag}</div>
              <h2 className="gr-h2">{t.faqH}</h2>
            </div>
            <div className="gr-faq">
              {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="gr-foot">
        <div className="gr-wrap gr-foot-in">
          <div>
            <img src="/logo.png" alt="TalentFlux" style={{ height: 28, width: "auto", display: "block", marginBottom: 8 }} />
            <small>{t.footer} · © {new Date().getFullYear()} TalentFlux. {t.rights}</small>
          </div>
          <div className="gr-foot-links">
            {t.links.map(([l, to]) => <Link key={to} href={to}>{l}</Link>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
