// Copy for the per-course PECB pages (/pecb-training-uganda/<slug>).
// Facts come only from PecbCourse.facts, which mirror the PECB brochure.

import { PECB_TRAINING_PATH } from "./pecb";
import { pecbCoursesFor, type PecbCourse } from "./pecb-courses";
import { SITE_NAME, abs } from "./site";

export type PecbCourseFaq = { q: string; a: string };

export type PecbCoursePageCopy = {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  localHeading: string;
  localBody: string;
  audienceHeading: string;
  examHeading: string;
  examBody: string;
  certificationHeading: string;
  certificationBody: string;
  relatedHeading: string;
  enrolHeading: string;
  enrolLead: string;
  faqs: PecbCourseFaq[];
};

export function pecbCoursePageCopy(course: PecbCourse): PecbCoursePageCopy {
  const { title, facts } = course;
  const metaDescription = facts
    ? `PECB ${title} course in Kampala and online: ${facts.courseDuration}, ${facts.examDuration} PECB exam, brochure (PDF). NAM QMS is a PECB training partner.`
    : `PECB ${title} course in Kampala and online with NAM QMS, a PECB training partner. PECB exam and certification. Get enrolled.`;

  const examBody = facts
    ? `After the training course you sit the PECB ${title} exam. The PECB brochure gives the course as ${facts.courseDuration} and the exam as ${facts.examDuration}. PECB runs the exam under its own Examination Rules and Policies, and NAM QMS guides you through the exam steps.`
    : `After the training course you sit the PECB ${title} exam. PECB runs the exam under its own Examination Rules and Policies, and NAM QMS guides you through the exam steps. See the course on pecb.com for the exam details.`;

  // Foundation and Transition brochures list one credential; the others grade several by experience.
  const singleCredential = course.level === "Foundation" || course.level === "Transition";
  const credentialChoice = facts
    ? singleCredential
      ? `the "${facts.credential}" credential`
      : `the "${facts.credential}" credential, or another credential in the brochure that matches your experience`
    : "";

  const certificationBody = facts
    ? `After you pass the exam, you can apply to PECB for ${credentialChoice}. PECB issues the certificate once you meet the requirements of the credential you apply for, as set out in the brochure. The course also earns an attestation of course completion worth ${facts.cpdCredits} CPD credits.`
    : `After you pass the exam, you can apply to PECB for the matching ${title} credential. PECB sets the requirements for each credential and issues the certificate once you meet them.`;

  const faqs: PecbCourseFaq[] = [];
  if (facts) {
    faqs.push({
      q: `How long is the PECB ${title} course and exam?`,
      a: `The official PECB brochure gives the course as ${facts.courseDuration} and the PECB exam as ${facts.examDuration}.`,
    });
  }
  faqs.push(
    {
      q: `How do I get the PECB ${title} certification?`,
      a: facts
        ? `Attend the course, pass the PECB exam, then apply to PECB for ${credentialChoice}. PECB issues the certificate once you meet the credential's requirements.`
        : `Attend the course, pass the PECB exam, then apply to PECB for the credential. PECB sets the requirements and issues the certificate.`,
    },
    {
      q: `Where can I take the ${title} course in Uganda?`,
      a: `NAM QMS delivers the PECB ${title} course in the classroom in Kampala and live online, to learners in Uganda, across Africa and in the Middle East. Get enrolled and we will confirm the next dates, the format and a quote.`,
    },
    {
      q: `Who runs the PECB ${title} exam?`,
      a: "PECB. NAM QMS delivers the training. Exams and certification are run by PECB and follow PECB's rules.",
    },
  );
  if (facts?.noPrerequisites) {
    faqs.push({
      q: `Are there prerequisites for the ${title} course?`,
      a: "The official PECB brochure states that there are no prerequisites to attend this course.",
    });
  }
  if (course.brochure) {
    faqs.push({
      q: `Where can I download the ${title} brochure?`,
      a: `Use the "Download ${title} brochure (PDF)" link on this page. It opens the official PECB brochure.`,
    });
  }

  const baseTitle = `PECB ${title} Training in Uganda`;
  const brandedTitle = `${baseTitle} | ${SITE_NAME}`;

  return {
    // Search results truncate titles past about 60 characters.
    metaTitle: brandedTitle.length <= 60 ? brandedTitle : baseTitle,
    metaDescription,
    h1: `PECB ${title} course in Uganda`,
    intro: `NAM QMS is a PECB training partner and delivers the PECB ${title} course as PECB-certified training, in the classroom in Kampala and live online. Exams and certification are run by PECB.`,
    localHeading: `${title} training in Kampala and live online`,
    localBody: `Learners in Uganda, across Africa and in the Middle East can take the ${title} course with NAM QMS. Get enrolled and we will confirm the next dates, the format and a quote. Pricing is by quote.`,
    audienceHeading: `Who should attend the ${title} course`,
    examHeading: `PECB ${title} exam`,
    examBody,
    certificationHeading: `${title} certification`,
    certificationBody,
    relatedHeading: `Other PECB ${course.standard} courses`,
    enrolHeading: `Get enrolled on PECB ${title}`,
    enrolLead: `Tell us your preferred format for the ${title} course. We will reply with the next dates and a quote.`,
    faqs,
  };
}

/** Other courses for the same standard, in level order. */
export function pecbRelatedCourses(course: PecbCourse): PecbCourse[] {
  return pecbCoursesFor(course.standardId).filter((item) => item.slug !== course.slug);
}

export function pecbCoursePageJsonLd(course: PecbCourse) {
  const copy = pecbCoursePageCopy(course);
  const faq = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: copy.faqs.map((item) => ({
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
        item: abs(PECB_TRAINING_PATH),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `PECB ${course.title}`,
        item: abs(course.path),
      },
    ],
  };
  return { faq, breadcrumb };
}
