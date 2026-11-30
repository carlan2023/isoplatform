import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import InternalAuditorEnrollForm from "@/app/components/InternalAuditorEnrollForm";
import { PecbCourseGrid } from "@/app/components/PecbCourseCards";
import PecbEnrolSection from "@/app/components/PecbEnrolSection";
import SiteNav from "@/app/components/SiteNav";
import {
  INTERNAL_AUDITOR_COURSE_TITLE,
  INTERNAL_AUDITOR_ENROLL_PATH,
} from "@/lib/group-enrollment";
import { OG_IMAGE } from "@/lib/media";
import { PECB_TRAINING_PATH } from "@/lib/pecb";
import { PECB_COURSES, PECB_COURSES_HREF } from "@/lib/pecb-courses";
import {
  formatUGX,
  INTERNAL_AUDITOR_GROUP_MIN,
  INTERNAL_AUDITOR_GROUP_PRICE,
  INTERNAL_AUDITOR_PRICE,
} from "@/lib/pricing";
import { jsonLdHtml } from "@/lib/seo";
import { SITE_NAME, SITE_URL, abs } from "@/lib/site";
import { showTrainingPrices } from "@/lib/training-display";

const TITLE = "Internal Auditor Course for Individuals";
const DESCRIPTION = `Internal auditor course for individuals from NAM QMS. ${formatUGX(INTERNAL_AUDITOR_PRICE)} per person, or ${formatUGX(INTERNAL_AUDITOR_GROUP_PRICE)} per person for groups of ${INTERNAL_AUDITOR_GROUP_MIN} or more. Pay the total with Mobile Money.`;

const PECB_TITLE = "Auditor Training for Individuals: PECB Lead Auditor Courses";
const PECB_DESCRIPTION =
  "Auditor training for individuals is PECB-certified training delivered by NAM QMS, a PECB training partner. Choose a PECB Lead Auditor course and get enrolled.";

const LEAD_AUDITOR_COURSES = PECB_COURSES.filter(
  (course) => course.level === "Lead Auditor",
);

export function generateMetadata(): Metadata {
  const pricesShown = showTrainingPrices();
  const title = `${pricesShown ? TITLE : PECB_TITLE} | NAM QMS`;
  const description = pricesShown ? DESCRIPTION : PECB_DESCRIPTION;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: abs(INTERNAL_AUDITOR_ENROLL_PATH) },
    openGraph: {
      title,
      description,
      url: abs(INTERNAL_AUDITOR_ENROLL_PATH),
      siteName: SITE_NAME,
      type: "website",
      images: [
        {
          url: OG_IMAGE.src,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: OG_IMAGE.alt,
        },
      ],
    },
  };
}

const sans = { fontFamily: "system-ui, sans-serif" } as const;

export default function InternalAuditorCoursesPage() {
  if (!showTrainingPrices()) return <PecbAuditorTrainingPage />;

  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: INTERNAL_AUDITOR_COURSE_TITLE,
    description: DESCRIPTION,
    url: abs(INTERNAL_AUDITOR_ENROLL_PATH),
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      price: INTERNAL_AUDITOR_PRICE,
      priceCurrency: "UGX",
      availability: "https://schema.org/InStock",
      url: abs(INTERNAL_AUDITOR_ENROLL_PATH),
    },
  };

  return (
    <main className="min-h-screen bg-slate-50" style={{ fontFamily: "'Georgia', serif" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(courseLd) }}
      />
      <SiteNav />

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: "#0d9488", ...sans }}
          >
            NAM QMS · Training for individuals
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-4">
            {TITLE}
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed" style={sans}>
            Training is for individuals. {formatUGX(INTERNAL_AUDITOR_PRICE)} per
            person. Groups of {INTERNAL_AUDITOR_GROUP_MIN} or more get 50% off:{" "}
            {formatUGX(INTERNAL_AUDITOR_GROUP_PRICE)} per person. Enter each
            participant, see the total, and pay it with MTN or Airtel Mobile
            Money.
          </p>
          <p className="text-sm text-slate-600 mt-4" style={sans}>
            Implementation is for organisations and is quoted. See{" "}
            <Link
              href="/internal-audit-training"
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              internal audit implementation for organisations
            </Link>
            . PECB courses are delivered separately. NAM QMS is a PECB partner.{" "}
            <Link
              href={PECB_TRAINING_PATH}
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              PECB training
            </Link>{" "}
            is by quote.
          </p>
        </div>
      </section>

      <section id="enroll" className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8 shadow-sm">
          <InternalAuditorEnrollForm />
        </div>
      </section>

      <Footer />
    </main>
  );
}

function PecbAuditorTrainingPage() {
  return (
    <main className="min-h-screen bg-slate-50" style={{ fontFamily: "'Georgia', serif" }}>
      <SiteNav />

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-3"
            style={{ color: "#0d9488", ...sans }}
          >
            NAM QMS · PECB training partner
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight mb-4">
            Auditor training for individuals
          </h1>
          <p className="text-slate-600 text-base sm:text-lg leading-relaxed" style={sans}>
            Training is for individuals, and it is now PECB-certified training
            delivered by NAM QMS. A PECB Lead Auditor course teaches you to
            plan, conduct and lead audits of a management system. Choose a
            course and get enrolled. We will confirm the next dates, the format
            and a quote.
          </p>
          <p className="text-sm text-slate-600 mt-4" style={sans}>
            Implementation is for organisations and is quoted. See{" "}
            <Link
              href="/internal-audit-training"
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              internal audit implementation for organisations
            </Link>
            . Lead Implementer and Foundation courses are on the{" "}
            <Link
              href={PECB_COURSES_HREF}
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              PECB training page
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-8">
            PECB Lead Auditor courses
          </h2>
          <PecbCourseGrid courses={LEAD_AUDITOR_COURSES} />
        </div>
      </section>

      <PecbEnrolSection lead="Tell us the course you're interested in and your preferred format. We will reply with the next dates and a quote." />

      <Footer />
    </main>
  );
}
