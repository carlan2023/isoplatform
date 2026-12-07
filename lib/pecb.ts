// PECB partner page. NAM QMS delivers the training. PECB runs exams and
// certification. Do not attach PECB accreditations, logos, or prices here.

import { SITE_NAME, SITE_URL, abs } from "./site";

export const PECB_TRAINING_PATH = "/pecb-training-uganda";

export const PECB_META_TITLE =
  "PECB Training Courses, Exam & Certification in Uganda | NAM QMS";

export const PECB_META_DESCRIPTION =
  "PECB training in Uganda by NAM QMS, a PECB training partner: Lead Auditor, Lead Implementer and Foundation courses, PECB exam and certification. Get enrolled.";

export const PECB_HEADING =
  "PECB Training in Uganda, Africa and the Middle East";

export const PECB_INTRO =
  "NAM QMS is a PECB training partner and a PECB Authorized Training Reseller. We deliver PECB-certified training for ISO standards, in the classroom in Kampala and live online, to learners in Uganda, across Africa and in the Middle East.";

export const PECB_PARTNER_SINCE =
  "NAM QMS has been a PECB training partner since November 2026.";

export const PECB_COURSES_HEADING = "PECB training courses in Uganda";

export const PECB_COURSES_LEAD =
  "PECB Lead Auditor, Lead Implementer, Foundation and other PECB courses delivered by NAM QMS in Kampala and live online. Each course follows the official PECB course outline. Open a course for its details and the official PECB brochure (PDF), or get enrolled and we will confirm the next dates, the format and a quote.";

export const PECB_EXAM_HEADING = "PECB exam and certification";

export const PECB_EXAM_LEAD =
  "How the PECB exam and PECB certification work after a course with NAM QMS. Exams and certification are run by PECB, under PECB's own rules.";

/** Exam and certification facts, taken from the official PECB brochures. */
export const PECB_EXAM_POINTS = [
  {
    title: "How the PECB exam works",
    detail:
      "After the training course you sit the PECB certification exam for that course. PECB runs every exam under its Examination Rules and Policies. The course agenda in each brochure shows where the exam fits.",
  },
  {
    title: "PECB exam duration",
    detail:
      "Per the PECB brochures, Lead Auditor, Lead Implementer, Lead Risk Manager and Lead Project Manager exams take 3 hours. Risk Manager and Emerging Risks Manager exams take 2 hours. Foundation and Transition exams take 1 hour.",
  },
  {
    title: "PECB exam registration and schedule",
    detail:
      "Get enrolled on a course and NAM QMS confirms the course dates with you and guides you through the PECB exam steps. For exam types and languages, see the List of PECB Exams on pecb.com.",
  },
  {
    title: "How to get PECB certified",
    detail:
      "After you pass the exam, you apply to PECB for the credential that matches your experience. PECB issues the certificate once you meet that credential's requirements, as set out in the course brochure.",
  },
  {
    title: "PECB Lead Auditor certificate and credentials",
    detail:
      "Each PECB Lead Auditor brochure lists several credentials for the same exam, such as Provisional Auditor, Auditor, Lead Auditor and Senior Lead Auditor. They differ in the professional and audit experience PECB asks for.",
  },
  {
    title: "CPD credits",
    detail:
      "Each brochure states the CPD (Continuing Professional Development) credits on the attestation of course completion, for example 31 for a Lead Auditor or Lead Implementer course and 14 for a Foundation course.",
  },
] as const;

export const PECB_ENROL_HEADING = "Get enrolled";

export const PECB_TRADEMARK_NOTICE =
  "PECB is a registered trademark of the PECB Group and is used under license. NAM QMS is an independent training provider; this is not a PECB website.";

export const PECB_QUOTE_LEAD =
  "Tell us the course you're interested in and your preferred format. We will reply with the next dates and a quote.";

export const PECB_INCLUDED = [
  "PECB training courses of 2 to 5 days, delivered in the classroom or live online.",
  "Courses covering ISO standards and other management system frameworks.",
  "PECB course materials, as provided by PECB.",
  "Guidance on PECB exam and certification steps. Exams and certification are run by PECB, not by NAM QMS.",
] as const;

export const PECB_STEPS = [
  {
    n: "01",
    title: "Get enrolled",
    detail:
      "Send the enrolment form with the course you want and your preferred format (online live or on-site).",
  },
  {
    n: "02",
    title: "Receive your quote",
    detail: "We confirm the schedule, format and price. Pricing is by quote.",
  },
  {
    n: "03",
    title: "Confirm your place",
    detail: "Each learner is registered for the course.",
  },
  {
    n: "04",
    title: "Attend the training",
    detail:
      "Delivered by a PECB-approved trainer, in Kampala or live online.",
  },
  {
    n: "05",
    title: "PECB exam and certification",
    detail: "Handled by PECB under its own rules.",
  },
] as const;

export const PECB_AUDIENCE = [
  {
    title: "Individuals",
    desc: "Individuals building a career in quality, information security, risk, compliance or audit, who enrol in a course.",
  },
  {
    title: "Teams",
    desc: "Teams that want several staff trained together.",
  },
  {
    title: "Institutions",
    desc: "Institutions that also need help putting a management system in place can ask NAM QMS for implementation support, priced by quote.",
  },
] as const;

export const PECB_FAQS = [
  {
    q: "Where can I get PECB training in Uganda?",
    a: "NAM QMS is a PECB training partner and a PECB Authorized Training Reseller that delivers PECB-certified training in Uganda, in the classroom in Kampala and live online.",
  },
  {
    q: "Which PECB courses can I enrol on?",
    a: "Foundation, Lead Implementer and Lead Auditor courses for ISO 9001, ISO 14001, ISO 45001, ISO 22000, ISO/IEC 27001, ISO/IEC 42001, ISO 13485, ISO 22301 and ISO 18788. Foundation, Lead Implementer and Lead Assessor courses for ISO/IEC 17025. Lead Implementer and Lead Auditor courses for ISO/IEC 20000 and ISO/IEC 27701. ISO 37001 Foundation, Lead Implementer and ISO 37001:2025 Transition. ISO 31000 Foundation, Risk Manager and Lead Risk Manager. ISO/TS 31050 Emerging Risks Manager, ISO 21502 Lead Project Manager, ISO 9001:2026 Transition and ISO/IEC 27001:2022 Transition. Each course has its own page and links to its official page on pecb.com. For another standard, choose Other in the enrolment form.",
  },
  {
    q: "Is NAM QMS a PECB authorized training partner?",
    a: "NAM QMS is a PECB training partner and a PECB Authorized Training Reseller. It delivers PECB-certified training in Kampala and live online.",
  },
  {
    q: "How does the PECB exam work?",
    a: "After the training course you sit the PECB certification exam for that course. PECB runs the exam under its Examination Rules and Policies. NAM QMS guides you through the exam steps.",
  },
  {
    q: "How long is the PECB exam?",
    a: "Per the PECB brochures, Lead Auditor, Lead Implementer, Lead Risk Manager and Lead Project Manager exams take 3 hours, Risk Manager and Emerging Risks Manager exams take 2 hours, and Foundation and Transition exams take 1 hour.",
  },
  {
    q: "How do I get PECB certified?",
    a: "Attend a PECB course, pass the PECB exam, then apply to PECB for the credential that matches your experience. PECB issues the certificate once you meet the credential's requirements.",
  },
  {
    q: "Which PECB credentials can I apply for after a Lead Auditor course?",
    a: "Each PECB Lead Auditor brochure lists credentials such as Provisional Auditor, Auditor, Lead Auditor and Senior Lead Auditor. They differ in the professional and audit experience PECB asks for.",
  },
  {
    q: "Can I download the PECB course brochures?",
    a: "Yes. Each course with an official PECB brochure has a Download brochure (PDF) link, and every brochure is listed on the PECB course brochures page.",
  },
  {
    q: "Can I take a PECB Lead Auditor course in Kampala?",
    a: "Yes, where PECB offers a Lead Auditor course for the standard you need. NAM QMS delivers it in Kampala or live online. Send the enrolment form and we will confirm the next dates.",
  },
  {
    q: "Do you offer PECB training outside Uganda?",
    a: "Yes. NAM QMS delivers PECB training to learners across Africa and the Middle East, live online or in the classroom by arrangement.",
  },
  {
    q: "How long are PECB training courses?",
    a: "Per the PECB brochures, Foundation and Transition courses take 2 days, the ISO 31000 Risk Manager course takes 3 days, and Lead Auditor, Lead Implementer and the other lead courses take 5 days. The ISO/TS 31050 Emerging Risks Manager course takes 2 days.",
  },
  {
    q: "How much does PECB training cost with NAM QMS?",
    a: "Pricing is by quote and depends on the course, format and number of learners. Send the enrolment form and we will reply with a quote.",
  },
  {
    q: "Who runs the PECB exam and issues the certificate?",
    a: "PECB. NAM QMS delivers the training. Exams and certification are PECB's and follow PECB's rules.",
  },
  {
    q: "Is NAM QMS a certification or accreditation body?",
    a: "No. NAM QMS is a training provider, a PECB training partner and a PECB Authorized Training Reseller. It does not certify or accredit organisations or people.",
  },
  {
    q: "Can you train our whole team?",
    a: "Yes. We can run a PECB course for a group of your staff, on-site or live online. Get enrolled with the course and mention the number of learners, and we will send a quote.",
  },
] as const;

/** Visible sentences, for tests that lock the partnership wording. */
export function pecbPublicText(): string {
  return [
    PECB_META_TITLE,
    PECB_META_DESCRIPTION,
    PECB_HEADING,
    PECB_INTRO,
    PECB_PARTNER_SINCE,
    PECB_COURSES_HEADING,
    PECB_COURSES_LEAD,
    PECB_EXAM_HEADING,
    PECB_EXAM_LEAD,
    PECB_ENROL_HEADING,
    PECB_QUOTE_LEAD,
    PECB_TRADEMARK_NOTICE,
    ...PECB_INCLUDED,
    ...PECB_EXAM_POINTS.flatMap((item) => [item.title, item.detail]),
    ...PECB_STEPS.flatMap((step) => [step.title, step.detail]),
    ...PECB_AUDIENCE.flatMap((item) => [item.title, item.desc]),
    ...PECB_FAQS.flatMap((item) => [item.q, item.a]),
  ].join("\n");
}

export function pecbPageJsonLd() {
  const pageUrl = abs(PECB_TRAINING_PATH);
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "PECB training",
    serviceType: "PECB training courses",
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: [
      { "@type": "Country", name: "Uganda" },
      { "@type": "Place", name: "Africa" },
      { "@type": "Place", name: "Middle East" },
    ],
    description: PECB_INTRO,
    url: pageUrl,
  };

  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PECB_FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: "PECB Training",
        item: pageUrl,
      },
    ],
  };

  return { service, faq, breadcrumb };
}
