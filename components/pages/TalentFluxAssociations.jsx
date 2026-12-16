"use client";
// Page « Associations » — FR (/associations) et EN (/en/nonprofits)
// Mise en page 100 % CSS (media queries), comme la page étudiants.
import InlineStyle from "@/components/InlineStyle";
import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/contexts/LangContext";
import { supabase } from "@/lib/supabase";
import {
  ArrowRight, CheckCircle, Calculator, ClipboardList, HeartHandshake, Megaphone, Users, Landmark, ShieldCheck, Target,
} from "lucide-react";

const FEE = "CHF 3'000";

const JOBS = {
  fr: [
    { icon: Landmark,      c: "#34D399", label: "Directeur·trice / secrétaire général·e", d: "Pilotage de l'association, relation avec le comité, les membres et les bailleurs de fonds." },
    { icon: ClipboardList, c: "#2DD4BF", label: "Responsable de projets",           d: "Conduite de projets et programmes, budgets, rapports aux financeurs, coordination des équipes et des bénévoles." },
    { icon: HeartHandshake, c: "#F472B6", label: "Coordinateur·trice / intervenant·e social·e", d: "Accompagnement des publics, animation, coordination d'actions de terrain et de partenariats." },
    { icon: Megaphone,     c: "#FB923C", label: "Communication et recherche de fonds", d: "Communication, campagnes, dons, sponsoring et demandes de subventions." },
    { icon: Calculator,    c: "#D4AF5A", label: "Comptable / administrateur·trice",  d: "Comptabilité, budgets, décomptes pour subventions, administration et ressources humaines." },
    { icon: Users,         c: "#A78BFA", label: "Responsable de bénévoles / membres", d: "Recrutement, formation et animation des bénévoles et des membres." },
  ],
  en: [
    { icon: Landmark,      c: "#34D399", label: "Executive director / general secretary", d: "Running the association, working with the board, members and funders." },
    { icon: ClipboardList, c: "#2DD4BF", label: "Project manager",                  d: "Projects and programmes, budgets, funder reports, coordination of teams and volunteers." },
    { icon: HeartHandshake, c: "#F472B6", label: "Coordinator / social worker",     d: "Support for beneficiaries, activities, field actions and partnerships." },
    { icon: Megaphone,     c: "#FB923C", label: "Communications and fundraising",   d: "Communications, campaigns, donations, sponsorship and grant applications." },
    { icon: Calculator,    c: "#D4AF5A", label: "Accountant / administrator",       d: "Accounting, budgets, grant statements, administration and HR." },
    { icon: Users,         c: "#A78BFA", label: "Volunteer / membership manager",   d: "Recruiting, training and engaging volunteers and members." },
  ],
};

const T = {
  fr: {
    home: "/", homeLabel: "Accueil", other: "/en/nonprofits", otherLabel: "EN",
    nav: [["Profils", "#metiers"], ["Tarif", "#tarif"], ["Contact", "#contact"]],
    navCta: "Nous écrire",
    badge: "Associations · Fondations · ONG",
    h1a: "Recruter pour votre association,",
    h1b: "à un tarif pensé pour le monde associatif.",
    lead: "TalentFlux accompagne les associations, fondations et organisations à but non lucratif de Suisse romande : un forfait fixe, réduit, payé uniquement si vous engagez.",
    ctaA: "Demander une offre", ctaB: "Voir le tarif",
    facts: [[FEE, "forfait fixe, au succès"], ["3 mois", "de garantie de remplacement"], ["0 CHF", "de frais d'entrée"]],
    jobsTag: "Les profils", jobsH: "Les postes que nous pourvoyons",
    jobsP: "Des profils qui cumulent compétences métier et adhésion à votre mission.",
    feeTag: "Offre associations", feeH: "Un forfait fixe, réduit",
    feeP: "Le tarif associations est inférieur à celui appliqué aux entreprises et aux start-up. Il est fixe : le salaire du poste ne change pas le montant des honoraires.",
    feePrice: FEE, feeUnit: "par recrutement abouti",
    feePts: ["Aucun frais d'entrée, aucune avance", "Honoraires dus uniquement à la signature du contrat de travail", "Garantie de remplacement de 3 mois", "Premiers profils présentés sous 48 h", "Sans exclusivité : vous restez libre de publier votre annonce"],
    feeCond: "Réservé aux associations, fondations et organisations à but non lucratif de Suisse romande. Un justificatif du statut (statuts ou but non lucratif) peut être demandé.",
    why: [
      { icon: Target, t: "Approche directe", d: "Nous allons chercher des profils en poste, sensibles à une mission d'utilité sociale, y compris ceux qui ne répondent pas aux annonces." },
      { icon: ShieldCheck, t: "Profils vérifiés", d: "Parcours, références, adéquation avec vos valeurs et votre budget : tout est vérifié avant présentation." },
      { icon: Landmark, t: "Respect de votre cadre", d: "Grilles salariales, conventions collectives, exigences des bailleurs de fonds : nous cherchons dans votre cadre." },
    ],
    stepsTag: "Comment ça marche", stepsH: "Quatre étapes",
    steps: [["1", "Vous nous écrivez", "Formulaire ci-dessous, en 2 minutes."], ["2", "Cadrage", "Appel de 15 minutes : poste, profil, budget."], ["3", "Présentation", "2 ou 3 profils anonymisés sous 48 h."], ["4", "Suivi jusqu'à la signature", "Entretiens, offre, garantie de 3 mois."]],
    formTag: "Contact", formH: "Parlons de votre besoin", formP: "Réponse sous 2 jours ouvrés · Aucun engagement",
    fFirst: "Prénom *", fLast: "Nom", fEmail: "Email *", fOrg: "Association / organisation", fRole: "Poste concerné", fRolePh: "Choisir…", fMsg: "Message",
    msgPh: "Poste à pourvoir, taux d'activité, région, urgence, budget…",
    send: "Envoyer →", sending: "Envoi…", err: "Prénom et email requis.",
    okT: "Message reçu ✓", okP: (n) => `Merci ${n} ! Nous revenons vers vous très vite.`,
    privacy: "LPD suisse & RGPD conformes",
    faqTag: "Questions fréquentes", faqH: "Vos questions",
    faq: [
      ["Combien coûte le service ?", `${FEE} par recrutement abouti, forfait fixe, uniquement si vous engagez. Aucun frais d'entrée, garantie de remplacement de 3 mois, sans exclusivité.`],
      ["Qui peut en bénéficier ?", "Les associations, fondations et organisations à but non lucratif de Suisse romande. Une organisation commerciale reste sur nos tarifs habituels."],
      ["Travaillez-vous pour des postes bénévoles ?", "Non, uniquement pour des postes rémunérés. Nous pouvons en revanche vous aider à recruter un·e responsable des bénévoles."],
      ["Quelles régions couvrez-vous ?", "Toute la Suisse romande (VD, GE, FR, VS, NE, JU)."],
    ],
    footer: "Agence de recrutement spécialisée · Yverdon-les-Bains, Suisse",
    rights: "Tous droits réservés.", links: [["Confidentialité", "/privacy"], ["CGU", "/cgu"], ["Contact", "/contact"]],
  },
  en: {
    home: "/en", homeLabel: "Home", other: "/associations", otherLabel: "FR",
    nav: [["Profiles", "#metiers"], ["Pricing", "#tarif"], ["Contact", "#contact"]],
    navCta: "Contact us",
    badge: "Associations · Foundations · NGOs",
    h1a: "Hire for your non-profit,",
    h1b: "at a price made for the non-profit sector.",
    lead: "TalentFlux supports associations, foundations and non-profit organisations in French-speaking Switzerland: one reduced flat fee, paid only if you hire.",
    ctaA: "Request an offer", ctaB: "See the price",
    facts: [[FEE, "flat fee, on success"], ["3 months", "replacement guarantee"], ["CHF 0", "upfront cost"]],
    jobsTag: "The profiles", jobsH: "The roles we fill",
    jobsP: "People who combine professional skills with commitment to your mission.",
    feeTag: "Non-profit offer", feeH: "One reduced flat fee",
    feeP: "The non-profit rate is lower than the one we apply to companies and start-ups. It is fixed: the salary of the role does not change the fee.",
    feePrice: FEE, feeUnit: "per successful hire",
    feePts: ["No upfront fees, no advance", "Fee due only when the employment contract is signed", "3-month replacement guarantee", "First profiles within 48 h", "Non-exclusive: you remain free to publish your own job ad"],
    feeCond: "Reserved for associations, foundations and non-profit organisations in French-speaking Switzerland. Proof of status (articles of association or non-profit purpose) may be requested.",
    why: [
      { icon: Target, t: "Direct approach", d: "We look for professionals in post who care about a social mission, including those who do not answer job ads." },
      { icon: ShieldCheck, t: "Verified profiles", d: "Background, references, fit with your values and budget: all checked before presentation." },
      { icon: Landmark, t: "Within your framework", d: "Salary scales, collective agreements, funder requirements: we search within your constraints." },
    ],
    stepsTag: "How it works", stepsH: "Four steps",
    steps: [["1", "You write to us", "Form below, takes 2 minutes."], ["2", "Scoping", "15-minute call: role, profile, budget."], ["3", "Introduction", "2 or 3 anonymised profiles within 48 h."], ["4", "Support until signing", "Interviews, offer, 3-month guarantee."]],
    formTag: "Contact", formH: "Let's talk about your need", formP: "Reply within 2 working days · No commitment",
    fFirst: "First name *", fLast: "Last name", fEmail: "Email *", fOrg: "Association / organisation", fRole: "Role concerned", fRolePh: "Select…", fMsg: "Message",
    msgPh: "Role to fill, workload, region, urgency, budget…",
    send: "Send →", sending: "Sending…", err: "First name and email required.",
    okT: "Message received ✓", okP: (n) => `Thank you ${n}! We'll get back to you shortly.`,
    privacy: "Swiss nFADP & GDPR compliant",
    faqTag: "FAQ", faqH: "Your questions",
    faq: [
      ["What does it cost?", `${FEE} per successful hire, flat fee, only if you hire. No upfront fees, 3-month replacement guarantee, non-exclusive.`],
      ["Who is eligible?", "Associations, foundations and non-profit organisations in French-speaking Switzerland. A commercial organisation stays on our standard rates."],
      ["Do you fill volunteer positions?", "No, paid positions only. We can help you hire a volunteer manager, though."],
      ["Which regions do you cover?", "All of French-speaking Switzerland (VD, GE, FR, VS, NE, JU)."],
    ],
    footer: "Specialised recruitment agency · Yverdon-les-Bains, Switzerland",
    rights: "All rights reserved.", links: [["Privacy", "/privacy"], ["Terms", "/cgu"], ["Contact", "/contact"]],
  },
};

const CSS = `
.as { background:#080D1A; color:#F1F5F9; font-family:'DM Sans',sans-serif; overflow-x:hidden; line-height:1.5; }
.as *, .as *::before, .as *::after { box-sizing:border-box; }
:where(.as) h1, :where(.as) h2, :where(.as) h3, :where(.as) p { margin:0; }
:where(.as) a { color:inherit; text-decoration:none; }
.as-wrap { max-width:1120px; margin:0 auto; padding:0 1.25rem; }
.as-sec { padding:56px 0; }
.as-sec.alt { background:rgba(6,10,20,.6); border-top:1px solid rgba(255,255,255,.06); border-bottom:1px solid rgba(255,255,255,.06); }
.as-tag { color:#34D399; font-size:.72rem; font-weight:700; letter-spacing:.16em; text-transform:uppercase; margin-bottom:12px; }
.as-h2 { font-family:'Sora',sans-serif; font-weight:800; font-size:clamp(1.55rem,5vw,2.5rem); line-height:1.2; margin-bottom:12px; }
.as-lead { color:#94A3B8; font-size:.98rem; line-height:1.75; max-width:640px; }
.as-head { margin-bottom:32px; }
.as-head.center { text-align:center; } .as-head.center .as-lead { margin:0 auto; }

/* nav */
.as-nav { position:sticky; top:0; z-index:50; background:rgba(8,13,26,.94); backdrop-filter:blur(16px); border-bottom:1px solid rgba(255,255,255,.06); }
.as-nav-in { height:62px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
.as-logo img { height:32px; width:auto; display:block; }
.as-nav-links { display:none; gap:1.4rem; align-items:center; }
.as-nav-links a { color:#64748B; font-size:.85rem; }
.as-nav-links a:hover { color:#F1F5F9; }
.as-nav-r { display:flex; align-items:center; gap:10px; }
.as-lang { color:#94A3B8; font-size:.78rem; font-weight:700; padding:9px 12px; border:1px solid rgba(255,255,255,.12); border-radius:10px; min-height:40px; display:flex; align-items:center; }
.as-btn { display:inline-flex; align-items:center; justify-content:center; gap:9px; padding:13px 22px; min-height:46px; border-radius:13px; font-weight:700; font-size:.92rem; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; transition:transform .2s, filter .2s; text-align:center; }
.as-btn.p { background:linear-gradient(135deg,#047857,#10B981,#34D399); color:#03150F; box-shadow:0 0 28px rgba(16,185,129,.28); }
.as-btn.g { background:rgba(255,255,255,.05); border:1.5px solid rgba(255,255,255,.14); color:#CBD5E1; }
.as-btn:hover { transform:translateY(-2px); filter:brightness(1.08); }
.as-btn.sm { padding:9px 16px; min-height:40px; font-size:.82rem; }

/* hero */
.as-hero { position:relative; padding:56px 0 48px; text-align:center; background-image:linear-gradient(rgba(16,185,129,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(16,185,129,.03) 1px,transparent 1px); background-size:56px 56px; }
.as-hero::before { content:""; position:absolute; top:-80px; left:50%; width:520px; max-width:90vw; height:420px; transform:translateX(-50%); background:radial-gradient(circle,rgba(16,185,129,.13),transparent 70%); pointer-events:none; }
.as-hero > .as-wrap { position:relative; }
.as-badge { display:inline-flex; align-items:center; gap:9px; background:rgba(16,185,129,.08); border:1px solid rgba(52,211,153,.25); border-radius:100px; padding:7px 16px; margin-bottom:22px; color:#A7F3D0; font-size:.78rem; font-weight:700; }
.as-h1 { font-family:'Sora',sans-serif; font-weight:900; font-size:clamp(1.9rem,7.2vw,3.7rem); line-height:1.12; letter-spacing:-.02em; margin-bottom:20px; text-wrap:balance; }
.as-h1 span { background:linear-gradient(135deg,#34D399,#A78BFA,#2DD4BF); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.as-hero .as-lead { margin:0 auto 30px; }
.as-ctas { display:flex; flex-direction:column; gap:12px; align-items:stretch; max-width:420px; margin:0 auto 36px; }
.as-facts { display:grid; grid-template-columns:1fr; gap:14px; padding-top:28px; border-top:1px solid rgba(255,255,255,.07); }
.as-fact b { display:block; font-family:'Sora',sans-serif; font-weight:800; font-size:1.5rem; background:linear-gradient(135deg,#34D399,#2DD4BF); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.as-fact span { color:#64748B; font-size:.82rem; }

/* cards */
.as-grid { display:grid; gap:14px; grid-template-columns:1fr; }
.as-card { padding:22px; border-radius:18px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); transition:border-color .25s, transform .25s; }
.as-card:hover { border-color:rgba(52,211,153,.3); transform:translateY(-2px); }
.as-ico { width:42px; height:42px; border-radius:12px; display:flex; align-items:center; justify-content:center; margin-bottom:14px; flex-shrink:0; }
.as-card h3 { font-weight:700; font-size:.98rem; margin-bottom:8px; }
.as-card p { color:#7C8CA3; font-size:.88rem; line-height:1.7; }

/* tracks */
.as-track { display:flex; gap:14px; align-items:flex-start; padding:16px; border-radius:16px; background:rgba(255,255,255,.02); border:1px solid rgba(255,255,255,.07); min-height:64px; transition:background .25s, border-color .25s; }
.as-track:hover { background:rgba(255,255,255,.045); border-color:rgba(255,255,255,.18); }
.as-track .as-ico { margin:0; width:38px; height:38px; }
.as-track b { display:block; font-size:.92rem; margin-bottom:3px; }
.as-track span { color:#7C8CA3; font-size:.8rem; line-height:1.55; display:block; }

/* employers */
.as-price { margin-top:20px; display:flex; align-items:baseline; gap:10px; flex-wrap:wrap; }
.as-price b { font-family:'Sora',sans-serif; font-weight:900; font-size:clamp(2rem,8vw,3rem); background:linear-gradient(135deg,#34D399,#2DD4BF); -webkit-background-clip:text; background-clip:text; -webkit-text-fill-color:transparent; }
.as-price span { color:#94A3B8; font-size:.92rem; }
.as-note { margin-top:22px; display:flex; gap:10px; align-items:flex-start; color:#94A3B8; font-size:.88rem; }
.as-note svg { flex-shrink:0; margin-top:2px; }
.as-school { display:grid; gap:24px; grid-template-columns:1fr; align-items:center; padding:26px; border-radius:22px; background:linear-gradient(135deg,rgba(4,120,87,.1),rgba(5,150,105,.07)); border:1px solid rgba(52,211,153,.22); }
.as-pts { list-style:none; margin:0; padding:0; display:flex; flex-direction:column; gap:12px; }
.as-pts li { display:flex; gap:10px; align-items:flex-start; color:#CBD5E1; font-size:.92rem; }
.as-pts svg { flex-shrink:0; margin-top:2px; }

/* steps */
.as-step { padding:20px; border-radius:16px; background:rgba(10,16,30,.85); border:1px solid rgba(255,255,255,.07); }
.as-step i { font-style:normal; font-family:'Sora',sans-serif; font-weight:800; font-size:1.4rem; color:#34D399; display:block; margin-bottom:8px; }
.as-step b { display:block; font-size:.95rem; margin-bottom:5px; }
.as-step span { color:#7C8CA3; font-size:.85rem; line-height:1.6; }

/* form */
.as-form { max-width:620px; margin:0 auto; background:rgba(8,14,28,.95); border:1px solid rgba(255,255,255,.09); border-radius:22px; padding:22px; display:flex; flex-direction:column; gap:14px; }
.as-seg { display:grid; grid-template-columns:1fr; gap:8px; }
.as-seg button { padding:12px 14px; min-height:46px; border-radius:12px; border:1.5px solid rgba(255,255,255,.1); background:transparent; color:#94A3B8; font-weight:700; font-size:.86rem; cursor:pointer; font-family:'DM Sans',sans-serif; text-align:left; }
.as-seg button.on { border-color:#34D399; background:rgba(16,185,129,.1); color:#F1F5F9; }
.as-row { display:grid; grid-template-columns:1fr; gap:14px; }
.as-form label { display:block; color:#64748B; font-size:.68rem; font-weight:700; letter-spacing:.1em; text-transform:uppercase; margin-bottom:6px; }
.as-form input, .as-form select, .as-form textarea { width:100%; padding:12px 14px; min-height:46px; border-radius:11px; background:rgba(255,255,255,.04); border:1px solid rgba(255,255,255,.1); color:#F1F5F9; font-size:16px; font-family:'DM Sans',sans-serif; outline:none; }
.as-form select option { background:#0B1224; color:#F1F5F9; }
.as-form textarea { resize:vertical; line-height:1.6; }
.as-form input:focus, .as-form select:focus, .as-form textarea:focus { border-color:rgba(52,211,153,.6); box-shadow:0 0 0 3px rgba(16,185,129,.12); }
.as-err { padding:10px 13px; border-radius:10px; background:rgba(239,68,68,.08); border:1px solid rgba(239,68,68,.25); color:#FCA5A5; font-size:.85rem; }
.as-priv { color:#475569; font-size:.74rem; text-align:center; }

/* faq */
.as-faq { max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:10px; }
.as-faq details { border:1px solid rgba(255,255,255,.08); border-radius:14px; background:rgba(10,16,30,.7); }
.as-faq summary { cursor:pointer; padding:16px 18px; font-weight:700; font-size:.94rem; list-style:none; display:flex; justify-content:space-between; gap:12px; min-height:52px; align-items:center; }
.as-faq summary::-webkit-details-marker { display:none; }
.as-faq summary::after { content:"+"; color:#34D399; font-size:1.3rem; flex-shrink:0; }
.as-faq details[open] summary::after { content:"–"; }
.as-faq details p { padding:0 18px 16px; color:#94A3B8; font-size:.9rem; line-height:1.75; }

/* footer */
.as-foot { border-top:1px solid rgba(255,255,255,.06); padding:26px 0 34px; }
.as-foot-in { display:flex; flex-direction:column; gap:16px; }
.as-foot-links { display:flex; flex-wrap:wrap; gap:6px 18px; }
.as-foot-links a { color:#64748B; font-size:.8rem; padding:6px 0; }
.as-foot-links a:hover { color:#CBD5E1; }
.as-foot small { color:#475569; font-size:.74rem; }

@media (min-width:640px) {
  .as-wrap { padding:0 1.6rem; }
  .as-ctas { flex-direction:row; justify-content:center; max-width:none; }
  .as-facts { grid-template-columns:repeat(3,1fr); }
  .as-grid.c2 { grid-template-columns:repeat(2,1fr); }
  .as-grid.c4 { grid-template-columns:repeat(2,1fr); }
  .as-row { grid-template-columns:1fr 1fr; }
  .as-seg { grid-template-columns:repeat(2,1fr); }
  .as-seg button { text-align:center; }
}
@media (min-width:900px) {
  .as-sec { padding:88px 0; }
  .as-hero { padding:88px 0 70px; }
  .as-nav-links { display:flex; }
  .as-grid.c3 { grid-template-columns:repeat(3,1fr); }
  .as-grid.c4 { grid-template-columns:repeat(4,1fr); }
  .as-school { grid-template-columns:1.2fr 1fr; padding:40px; }
  .as-form { padding:34px; }
  .as-foot-in { flex-direction:row; justify-content:space-between; align-items:center; }
}
@media (max-width:380px) { .as-btn { padding:12px 16px; font-size:.88rem; } .as-badge { font-size:.72rem; } }
`;

export default function TalentFluxAssociations() {
  const lang = useLang();
  const t = lang === "en" ? T.en : T.fr;
  const jobs = lang === "en" ? JOBS.en : JOBS.fr;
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
      const meta = ["[Associations — tarif forfaitaire]", f.role && `Poste: ${f.role}`].filter(Boolean).join(" · ");
      const { error: ie } = await supabase.from("contact_submissions").insert([{
        type: "recruiter",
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
    <div className="as">
      <InlineStyle>{CSS}</InlineStyle>

      <header className="as-nav">
        <div className="as-wrap as-nav-in">
          <Link href={t.home} className="as-logo" aria-label="TalentFlux"><img src="/logo.png" alt="TalentFlux" /></Link>
          <nav className="as-nav-links" aria-label="Sections">
            <Link href={t.home}>{t.homeLabel}</Link>
            {t.nav.map(([l, id]) => <a key={id} href={id} onClick={go(id)}>{l}</a>)}
          </nav>
          <div className="as-nav-r">
            <Link href={t.other} className="as-lang" hrefLang={lang === "en" ? "fr" : "en"}>{t.otherLabel}</Link>
            <a href="#contact" onClick={go("#contact")} className="as-btn p sm">{t.navCta}</a>
          </div>
        </div>
      </header>

      <main>
        <section className="as-hero">
          <div className="as-wrap">
            <div className="as-badge"><HeartHandshake size={15} /> {t.badge}</div>
            <h1 className="as-h1">{t.h1a}<br /><span>{t.h1b}</span></h1>
            <p className="as-lead">{t.lead}</p>
            <div className="as-ctas">
              <a href="#contact" onClick={go("#contact")} className="as-btn p">{t.ctaA} <ArrowRight size={16} /></a>
              <a href="#tarif" onClick={go("#tarif")} className="as-btn g">{t.ctaB}</a>
            </div>
            <div className="as-facts">
              {t.facts.map(([a, b]) => <div key={b} className="as-fact"><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        <section id="tarif" className="as-sec alt">
          <div className="as-wrap">
            <div className="as-school">
              <div>
                <div className="as-tag">✦ {t.feeTag}</div>
                <h2 className="as-h2">{t.feeH}</h2>
                <p className="as-lead">{t.feeP}</p>
                <div className="as-price"><b>{t.feePrice}</b><span>{t.feeUnit}</span></div>
              </div>
              <div>
                <ul className="as-pts">
                  {t.feePts.map((p) => <li key={p}><CheckCircle size={17} color="#34D399" /> <span>{p}</span></li>)}
                </ul>
                <p className="as-priv" style={{ textAlign: "left", marginTop: 16 }}>{t.feeCond}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="metiers" className="as-sec">
          <div className="as-wrap">
            <div className="as-head center">
              <div className="as-tag">✦ {t.jobsTag}</div>
              <h2 className="as-h2">{t.jobsH}</h2>
              <p className="as-lead">{t.jobsP}</p>
            </div>
            <div className="as-grid c3">
              {jobs.map(({ icon: Icon, c, label, d }) => (
                <div key={label} className="as-card">
                  <div className="as-ico" style={{ background: `${c}18`, border: `1px solid ${c}40` }}><Icon size={20} color={c} strokeWidth={1.6} /></div>
                  <h3 style={{ color: c }}>{label}</h3><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="as-sec alt">
          <div className="as-wrap">
            <div className="as-grid c3">
              {t.why.map(({ icon: Icon, t: title, d }) => (
                <div key={title} className="as-card">
                  <div className="as-ico" style={{ background: "rgba(212,175,90,.12)", border: "1px solid rgba(212,175,90,.3)" }}><Icon size={20} color="#D4AF5A" strokeWidth={1.5} /></div>
                  <h3>{title}</h3><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="as-sec">
          <div className="as-wrap">
            <div className="as-head center">
              <div className="as-tag">✦ {t.stepsTag}</div>
              <h2 className="as-h2">{t.stepsH}</h2>
            </div>
            <div className="as-grid c4">
              {t.steps.map(([n, a, b]) => <div key={n} className="as-step"><i>{n}</i><b>{a}</b><span>{b}</span></div>)}
            </div>
          </div>
        </section>

        <section id="contact" className="as-sec alt">
          <div className="as-wrap">
            <div className="as-head center">
              <div className="as-tag">✦ {t.formTag}</div>
              <h2 className="as-h2">{t.formH}</h2>
              <p className="as-lead">{t.formP}</p>
            </div>
            {sent ? (
              <div className="as-form" style={{ textAlign: "center", padding: "44px 22px" }} role="status">
                <CheckCircle size={38} color="#22C55E" style={{ margin: "0 auto" }} />
                <h3 style={{ fontWeight: 700 }}>{t.okT}</h3>
                <p style={{ color: "#94A3B8" }}>{t.okP(f.firstName)}</p>
              </div>
            ) : (
              <form className="as-form" onSubmit={submit} noValidate>
                <div className="as-row">
                  <div><label htmlFor="as-fn">{t.fFirst}</label><input id="as-fn" autoComplete="given-name" value={f.firstName} onChange={set("firstName")} /></div>
                  <div><label htmlFor="as-ln">{t.fLast}</label><input id="as-ln" autoComplete="family-name" value={f.lastName} onChange={set("lastName")} /></div>
                </div>
                <div><label htmlFor="as-em">{t.fEmail}</label><input id="as-em" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={set("email")} /></div>
                <div><label htmlFor="as-org">{t.fOrg}</label><input id="as-org" autoComplete="organization" value={f.org} onChange={set("org")} /></div>
                <div>
                  <label htmlFor="as-tr">{t.fRole}</label>
                  <select id="as-tr" value={f.role} onChange={set("role")}>
                    <option value="">{t.fRolePh}</option>
                    {jobs.map((x) => <option key={x.label} value={x.label}>{x.label}</option>)}
                  </select>
                </div>
                <div><label htmlFor="as-msg">{t.fMsg}</label><textarea id="as-msg" rows={4} placeholder={t.msgPh} value={f.message} onChange={set("message")} /></div>
                {error && <div className="as-err" role="alert">{error}</div>}
                <button type="submit" className="as-btn p" disabled={sending} style={sending ? { opacity: .6, cursor: "not-allowed" } : undefined}>{sending ? t.sending : t.send}</button>
                <p className="as-priv">🔒 {t.privacy}</p>
              </form>
            )}
          </div>
        </section>

        <section className="as-sec">
          <div className="as-wrap">
            <div className="as-head center">
              <div className="as-tag">✦ {t.faqTag}</div>
              <h2 className="as-h2">{t.faqH}</h2>
            </div>
            <div className="as-faq">
              {t.faq.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>

      <footer className="as-foot">
        <div className="as-wrap as-foot-in">
          <div>
            <img src="/logo.png" alt="TalentFlux" style={{ height: 28, width: "auto", display: "block", marginBottom: 8 }} />
            <small>{t.footer} · © {new Date().getFullYear()} TalentFlux. {t.rights}</small>
          </div>
          <div className="as-foot-links">
            {t.links.map(([l, to]) => <Link key={to} href={to}>{l}</Link>)}
          </div>
        </div>
      </footer>
    </div>
  );
}
