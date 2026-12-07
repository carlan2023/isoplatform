import type { Metadata } from "next";
import Link from "next/link";
import Footer from "@/app/components/Footer";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import { PecbBrochureLink } from "@/app/components/PecbCourseCards";
import SiteNav from "@/app/components/SiteNav";
import { OG_IMAGE } from "@/lib/media";
import { PECB_TRADEMARK_NOTICE, PECB_TRAINING_PATH } from "@/lib/pecb";
import {
  PECB_BROCHURES_PATH,
  PECB_COURSES_WITH_BROCHURES,
  PECB_STANDARDS,
} from "@/lib/pecb-courses";
import { jsonLdHtml } from "@/lib/seo";
import { SITE_NAME, abs } from "@/lib/site";

const sans = { fontFamily: "system-ui, sans-serif" } as const;

const PECB_BROCHURES_TITLE = `PECB Course Brochures (PDF) | ${SITE_NAME}`;
const DESCRIPTION =
  "Download the official PECB course brochures (PDF) for the PECB courses NAM QMS delivers in Uganda: Lead Auditor, Lead Implementer, Foundation, Transition and more.";

export const metadata: Metadata = {
  title: { absolute: PECB_BROCHURES_TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PECB_BROCHURES_PATH },
  openGraph: {
    title: PECB_BROCHURES_TITLE,
    description: DESCRIPTION,
    url: abs(PECB_BROCHURES_PATH),
    siteName: SITE_NAME,
    type: "website",
    images: [
      { url: OG_IMAGE.src, width: OG_IMAGE.width, height: OG_IMAGE.height, alt: OG_IMAGE.alt },
    ],
  },
};

const GROUPS = PECB_STANDARDS.map((standard) => ({
  standard,
  courses: PECB_COURSES_WITH_BROCHURES.filter((item) => item.standardId === standard.id),
})).filter((group) => group.courses.length > 0);

function brochureListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PECB course brochures",
    itemListElement: PECB_COURSES_WITH_BROCHURES.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "DigitalDocument",
        name: `PECB ${item.title} brochure`,
        url: abs(item.brochure),
        encodingFormat: "application/pdf",
        about: { "@type": "Course", name: `PECB ${item.title}`, url: abs(item.path) },
      },
    })),
  };
}

export default function PecbBrochuresPage() {
  return (
    <main className="min-h-screen bg-white" style={{ fontFamily: "'Georgia', serif" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(brochureListJsonLd()) }}
      />
      <SiteNav />

      <section style={{ backgroundColor: "#ccfbf1" }}>
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-slate-900">
            PECB course brochures
          </h1>
          <p className="text-slate-700 text-lg leading-relaxed max-w-3xl mb-8" style={sans}>
            The official PECB brochure for each PECB course NAM QMS delivers in Kampala and
            live online. Each brochure gives the course agenda, the PECB exam and the
            PECB credentials. Exams and certification are run by PECB.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <GetEnrolledButton size="lg" />
            <Link
              href={PECB_TRAINING_PATH}
              className="font-medium underline underline-offset-4"
              style={{ ...sans, color: "#0f766e" }}
            >
              PECB training courses in Uganda
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-16 grid gap-6 md:grid-cols-2">
          {GROUPS.map(({ standard, courses }) => (
            <article key={standard.id} className="border border-slate-200 rounded-lg p-6">
              <h2 className="text-xl font-bold text-slate-900">{standard.standard}</h2>
              <p className="text-sm text-slate-500 mb-4" style={sans}>
                {standard.topic}
              </p>
              <ul className="space-y-3">
                {courses.map((item) => (
                  <li key={item.slug}>
                    <PecbBrochureLink course={item} visibleTitle />
                    <span className="text-sm text-slate-500" style={sans}>
                      {" "}
                      ·{" "}
                      <Link href={item.path} className="underline underline-offset-2">
                        PECB {item.title} course
                      </Link>
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section className="bg-white border-t border-slate-200">
        <div className="max-w-3xl mx-auto px-6 py-8">
          <p className="text-xs leading-relaxed text-slate-500" style={sans}>
            {PECB_TRADEMARK_NOTICE}
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
