import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, ChevronDown, ExternalLink } from "lucide-react";
import Footer from "@/app/components/Footer";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import { PecbBrochureLink } from "@/app/components/PecbCourseCards";
import PecbEnrolSection from "@/app/components/PecbEnrolSection";
import SiteNav from "@/app/components/SiteNav";
import { OG_IMAGE } from "@/lib/media";
import { PECB_TRADEMARK_NOTICE, PECB_TRAINING_PATH } from "@/lib/pecb";
import {
  PECB_COURSES,
  PECB_EXAM_HREF,
  PECB_LEVEL_BLURB,
  getPecbCourse,
  pecbCourseJsonLd,
} from "@/lib/pecb-courses";
import {
  pecbCoursePageCopy,
  pecbCoursePageJsonLd,
  pecbRelatedCourses,
} from "@/lib/pecb-course-page";
import { jsonLdHtml } from "@/lib/seo";
import { SITE_NAME, abs } from "@/lib/site";

const sans = { fontFamily: "system-ui, sans-serif" } as const;

export const dynamicParams = false;

export function generateStaticParams() {
  return PECB_COURSES.map((course) => ({ slug: course.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const course = getPecbCourse(slug);
  if (!course) return {};
  const copy = pecbCoursePageCopy(course);
  return {
    title: { absolute: copy.metaTitle },
    description: copy.metaDescription,
    alternates: { canonical: course.path },
    openGraph: {
      title: copy.metaTitle,
      description: copy.metaDescription,
      url: abs(course.path),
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
    twitter: {
      card: "summary_large_image",
      title: copy.metaTitle,
      description: copy.metaDescription,
      images: [OG_IMAGE.src],
    },
  };
}

export default async function PecbCoursePage({ params }: Props) {
  const { slug } = await params;
  const course = getPecbCourse(slug);
  if (!course) notFound();

  const copy = pecbCoursePageCopy(course);
  const { faq, breadcrumb } = pecbCoursePageJsonLd(course);
  const courseLd = pecbCourseJsonLd(course);
  const related = pecbRelatedCourses(course);
  const facts = course.facts;

  const factRows = facts
    ? [
        { label: "Course duration", value: facts.courseDuration },
        { label: "PECB exam duration", value: facts.examDuration },
        { label: "Credential", value: facts.credential },
        { label: "CPD credits", value: String(facts.cpdCredits) },
        ...(facts.noPrerequisites ? [{ label: "Prerequisites", value: "None" }] : []),
      ]
    : [];

  return (
    <main className="min-h-screen bg-white" style={{ fontFamily: "'Georgia', serif" }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(courseLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(faq) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumb) }}
      />

      <SiteNav />

      <section style={{ backgroundColor: "#ccfbf1" }}>
        <div className="max-w-6xl mx-auto px-6 py-16 md:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-600" style={sans}>
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="underline underline-offset-2 hover:text-teal-700">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link
                  href={PECB_TRAINING_PATH}
                  className="underline underline-offset-2 hover:text-teal-700"
                >
                  PECB Training
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page">PECB {course.title}</li>
            </ol>
          </nav>
          <p className="text-sm font-medium mb-4" style={{ color: "#0f766e", ...sans }}>
            {course.standard} · PECB {course.level} · {PECB_LEVEL_BLURB[course.level]}
          </p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6 text-slate-900 max-w-4xl">
            {copy.h1}
          </h1>
          <p className="text-slate-700 text-lg leading-relaxed mb-4 max-w-3xl" style={sans}>
            {course.summary}
          </p>
          <p className="text-slate-600 leading-relaxed mb-8 max-w-3xl" style={sans}>
            {copy.intro}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <GetEnrolledButton
              course={course.slug}
              size="lg"
              ariaLabel={`Get enrolled: ${course.title}`}
            />
            <PecbBrochureLink course={course} visibleTitle className="text-base" />
            <a
              href={course.pecbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-base font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
              style={sans}
            >
              PECB {course.title} on pecb.com
              <ExternalLink size={14} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>
      </section>

      {factRows.length > 0 && (
        <section className="bg-white border-b border-slate-100">
          <div className="max-w-6xl mx-auto px-6 py-14">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              PECB {course.title} at a glance
            </h2>
            <p className="text-sm text-slate-500 mb-6" style={sans}>
              From the official PECB brochure.
            </p>
            <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {factRows.map((row) => (
                <div key={row.label} className="border border-slate-200 rounded-lg px-5 py-4">
                  <dt className="text-xs uppercase tracking-wide text-slate-500" style={sans}>
                    {row.label}
                  </dt>
                  <dd className="mt-1 font-semibold text-slate-900">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      <section className="border-b border-slate-100" style={{ backgroundColor: "#f8fafc" }}>
        <div className="max-w-6xl mx-auto px-6 py-14 grid md:grid-cols-2 gap-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">{copy.localHeading}</h2>
            <p className="text-slate-600 leading-relaxed" style={sans}>
              {copy.localBody}
            </p>
          </div>
          {facts && (
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">{copy.audienceHeading}</h2>
              <ul className="space-y-2">
                {facts.audience.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check size={16} className="mt-1 shrink-0 text-teal-700" aria-hidden="true" />
                    <span className="text-sm text-slate-700 leading-relaxed" style={sans}>
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            PECB {course.title} exam and certification
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <article className="border border-slate-200 rounded-lg p-6">
              <h3 className="font-bold text-slate-900 mb-2">{copy.examHeading}</h3>
              <p className="text-sm text-slate-700 leading-relaxed" style={sans}>
                {copy.examBody}
              </p>
            </article>
            <article className="border border-slate-200 rounded-lg p-6">
              <h3 className="font-bold text-slate-900 mb-2">{copy.certificationHeading}</h3>
              <p className="text-sm text-slate-700 leading-relaxed" style={sans}>
                {copy.certificationBody}
              </p>
            </article>
          </div>
          <p className="text-sm text-slate-500 mt-6" style={sans}>
            <Link
              href={PECB_EXAM_HREF}
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              How the PECB exam and PECB certification work
            </Link>
            {course.brochure && (
              <>
                {" "}
                · <PecbBrochureLink course={course} visibleTitle />
              </>
            )}
          </p>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-b border-slate-100" style={{ backgroundColor: "#f8fafc" }}>
          <div className="max-w-6xl mx-auto px-6 py-14">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{copy.relatedHeading}</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {related.map((item) => (
                <li key={item.slug} className="border border-slate-200 rounded-lg bg-white p-5">
                  <h3 className="font-bold text-slate-900">
                    <Link
                      href={item.path}
                      className="hover:text-teal-700 underline-offset-4 hover:underline"
                    >
                      PECB {item.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-slate-500 mb-2" style={sans}>
                    {PECB_LEVEL_BLURB[item.level]}
                  </p>
                  <PecbBrochureLink course={item} />
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-500 mt-6" style={sans}>
              <Link
                href={PECB_TRAINING_PATH}
                className="font-medium underline underline-offset-2"
                style={{ color: "#0f766e" }}
              >
                All PECB training courses in Uganda
              </Link>
            </p>
          </div>
        </section>
      )}

      <PecbEnrolSection
        heading={copy.enrolHeading}
        lead={copy.enrolLead}
        defaultCourse={course.slug}
      />

      <section className="bg-white border-b border-slate-100">
        <div className="max-w-3xl mx-auto px-6 py-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-8">
            PECB {course.title}: frequently asked questions
          </h2>
          <div className="space-y-3">
            {copy.faqs.map((item) => (
              <details key={item.q} className="group border border-slate-200 rounded-lg bg-slate-50">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-bold text-slate-900 [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className="shrink-0 text-teal-700 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed" style={sans}>
                  {item.a}
                </div>
              </details>
            ))}
          </div>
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
