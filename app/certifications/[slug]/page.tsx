import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ShieldCheck,
  ArrowRight,
  Award,
  CheckCircle2,
  Building2,
} from "lucide-react";
import ConsultForm from "@/app/components/ConsultForm";
import Footer from "@/app/components/Footer";
import SiteNav from "@/app/components/SiteNav";
import { SITE_NAME, SITE_URL, CONTACT, abs } from "@/lib/site";
import { ogImageMetadata } from "@/lib/media";
import {
  STANDARDS,
  getStandard,
  allStandardSlugs,
  type Standard,
} from "@/lib/standards";
import { jsonLdHtml } from "@/lib/seo";
import { PECB_TRAINING_PATH } from "@/lib/pecb";
import { pecbEnrolHref, pecbLeadAuditorFor } from "@/lib/pecb-courses";
import { ugandaIsoPageForStandardSlug } from "@/lib/uganda-iso";

/** PECB Lead Auditor course per standard. Training is for individuals; these pages are not that course. */
const INDIVIDUAL_COURSES: Record<string, { href: string; label: string }> =
  Object.fromEntries(
    STANDARDS.flatMap((standard) => {
      const course = pecbLeadAuditorFor(standard.code);
      return course
        ? [
            [
              standard.slug,
              { href: pecbEnrolHref(course.slug), label: `PECB ${course.title} course` },
            ],
          ]
        : [];
    }),
  );

export const revalidate = 3600;

export function generateStaticParams() {
  return allStandardSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const standard = getStandard(slug);
  if (!standard) return {};
  const path = `/certifications/${standard.slug}`;
  return {
    // Plain string → the root layout's title template appends "| NAM QMS" once.
    // (Don't include the brand here or it double-brands.)
    title: standard.metaTitle,
    description: standard.metaDescription,
    keywords: standard.keywords,
    alternates: { canonical: path },
    openGraph: {
      title: `${standard.metaTitle} | ${SITE_NAME}`,
      description: standard.metaDescription,
      url: abs(path),
      siteName: SITE_NAME,
      type: "website",
      images: [ogImageMetadata],
    },
  };
}

export default async function CertificationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const standard = getStandard(slug);
  if (!standard) notFound();

  const path = `/certifications/${standard.slug}`;
  const applyHref = `/apply?standard=${encodeURIComponent(standard.slug)}`;
  const ugandaGuide = ugandaIsoPageForStandardSlug(standard.slug);
  const individualCourse = INDIVIDUAL_COURSES[standard.slug];
  const related = STANDARDS.filter(
    (s) => s.slug !== standard.slug && s.category === standard.category,
  );

  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `${standard.code}: ${standard.name}`,
    serviceType: `${standard.code} certification consulting`,
    provider: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
    },
    areaServed: [
      { "@type": "Country", name: "Uganda" },
      { "@type": "Place", name: "East Africa" },
    ],
    description: standard.metaDescription,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${standard.code} services`,
      itemListElement: standard.services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title },
      })),
    },
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: standard.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: abs("/") },
      {
        "@type": "ListItem",
        position: 2,
        name: "ISO Certification Consulting",
        item: abs("/iso-certification-consulting"),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: standard.code,
        item: abs(path),
      },
    ],
  };

  return (
    <main
      className="min-h-screen bg-white"
      style={{ fontFamily: "'Georgia', serif" }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(serviceLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(faqLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(breadcrumbLd) }}
      />

      <SiteNav />

      {/* HERO */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div
            className="text-xs text-slate-400 mb-6"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            <Link href="/" className="hover:text-teal-600">
              Home
            </Link>{" "}
            /{" "}
            <Link
              href="/iso-certification-consulting"
              className="hover:text-teal-600"
            >
              Consulting
            </Link>{" "}
            / <span className="text-slate-600">{standard.code}</span>
          </div>
          <div className="max-w-3xl">
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-6"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              <ShieldCheck size={12} /> {standard.category}
            </div>
            <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-6">
              {standard.heading}
            </h1>
            <p
              className="text-slate-500 text-lg leading-relaxed mb-8"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              {standard.intro}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href={applyHref}
                className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-md font-medium transition-colors hover:bg-teal-700"
                style={{
                  backgroundColor: "#0d9488",
                  fontFamily: "var(--font-geist-sans), sans-serif",
                }}
              >
                Apply for {standard.code} certification <ArrowRight size={16} />
              </Link>
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 text-sm underline underline-offset-4"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                Or chat with us on WhatsApp
              </a>
            </div>
            <p
              className="text-sm text-slate-600 mt-6"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Implementation is for organisations and is quoted.
              {individualCourse ? (
                <>
                  {" "}
                  Training is for individuals:{" "}
                  <Link
                    href={individualCourse.href}
                    className="font-medium underline underline-offset-2"
                    style={{ color: "#0f766e" }}
                  >
                    {individualCourse.label}
                  </Link>
                  .
                </>
              ) : (
                <>
                  {" "}
                  Training is for individuals:{" "}
                  <Link
                    href={PECB_TRAINING_PATH}
                    className="font-medium underline underline-offset-2"
                    style={{ color: "#0f766e" }}
                  >
                    PECB-certified training delivered by NAM QMS
                  </Link>
                  .
                </>
              )}
            </p>
            {ugandaGuide && (
              <p
                className="text-sm text-slate-600 mt-3"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                Certification readiness for organisations:{" "}
                <Link
                  href={ugandaGuide.path}
                  className="font-medium underline underline-offset-2"
                  style={{ color: "#0f766e" }}
                >
                  {ugandaGuide.courseLinkLabel}
                </Link>
                .
              </p>
            )}
          </div>
        </div>
      </section>

      {/* WHO IT'S FOR + BENEFITS */}
      <section className="bg-slate-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-start">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Building2 size={20} className="text-teal-600" />
              <h2 className="text-2xl font-bold text-slate-900">
                {`Who ${standard.code} implementation is for`}
              </h2>
            </div>
            <p
              className="text-slate-600 leading-relaxed"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              {standard.whoFor}
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Why get certified
            </h2>
            <ul className="space-y-3">
              {standard.benefits.map((b) => (
                <li key={b} className="flex items-start gap-3">
                  <CheckCircle2
                    size={18}
                    className="text-teal-600 shrink-0 mt-0.5"
                  />
                  <span
                    className="text-sm text-slate-600"
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {b}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            What our {standard.code} engagement covers
          </h2>
          <p
            className="text-slate-500 mb-12 max-w-2xl"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            A complete engagement, from the first gap analysis to keeping you
            compliant year after year.
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {standard.services.map((s) => (
              <div
                key={s.title}
                className="border border-slate-200 rounded-lg p-6 hover:border-teal-200 transition-colors"
              >
                <ShieldCheck size={22} className="text-teal-600 mb-4" />
                <h3 className="font-bold text-slate-900 mb-2">{s.title}</h3>
                <p
                  className="text-sm text-slate-500 leading-relaxed"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="bg-slate-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-3">
            The road to {standard.code}
          </h2>
          <p
            className="text-slate-500 mb-12 max-w-2xl"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            A clear, five-stage path. We stay with you through every stage.
          </p>
          <div className="space-y-4">
            {standard.process.map((step) => (
              <div
                key={step.n}
                className="flex items-start gap-6 bg-white border border-slate-200 rounded-lg p-6"
              >
                <div
                  className="text-2xl font-bold shrink-0"
                  style={{ color: "#0d9488" }}
                >
                  {step.n}
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 mb-1">
                    {step.title}
                  </h3>
                  <p
                    className="text-sm text-slate-500 leading-relaxed"
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* APPLY + QUICK QUESTION */}
      <section id="enquiry" className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-start">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Apply for {standard.code} certification
            </h2>
            <p
              className="text-slate-500 leading-relaxed mb-8"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Every engagement is fixed-scope, with no open-ended billing. Because
              cost depends on your size, systems and current maturity, we
              prepare a tailored quotation from your application. Apply online
              and we&apos;ll get back to you within 24 hours.
            </p>
            <div className="space-y-3 mb-8">
              {[
                "Accredited consultants and practising auditors",
                "Case studies from real East African industry",
                "Fixed-scope proposals, no open-ended billing",
              ].map((point) => (
                <div key={point} className="flex items-center gap-3">
                  <Award size={16} className="text-teal-600 shrink-0" />
                  <span
                    className="text-sm text-slate-600"
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {point}
                  </span>
                </div>
              ))}
            </div>
            <Link
              href={applyHref}
              className="inline-flex items-center gap-2 text-white px-8 py-4 rounded-md font-medium transition-colors hover:bg-teal-700"
              style={{
                backgroundColor: "#0d9488",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              Apply &amp; get a {standard.code} quotation{" "}
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-8">
            <h3 className="font-bold text-slate-900 text-lg mb-1">
              Just have a quick question?
            </h3>
            <p
              className="text-slate-500 text-sm mb-6"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Not ready to apply yet? Send us a message and we&apos;ll be in
              touch within 24 hours.
            </p>
            <ConsultForm defaultStandard={standard.enquiryLabel} />
          </div>
        </div>
      </section>

      {/* RELATED */}
      <section className="bg-slate-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-2xl font-bold text-slate-900 mb-8">
            Related standards
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((r: Standard) => (
              <Link
                key={r.slug}
                href={`/certifications/${r.slug}`}
                className="bg-white border border-slate-200 rounded-lg p-6 hover:border-teal-300 hover:shadow-sm transition-all"
              >
                <div className="text-lg font-bold text-slate-900 mb-1">
                  {r.code}
                </div>
                <div
                  className="text-sm text-slate-500 mb-3"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {r.name}
                </div>
                <span
                  className="inline-flex items-center gap-1 text-sm text-teal-600 font-medium"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  Learn more <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-12">
            {standard.code}: frequently asked questions
          </h2>
          <div className="space-y-4">
            {standard.faqs.map((f) => (
              <div
                key={f.q}
                className="bg-slate-50 border border-slate-200 rounded-lg p-6"
              >
                <h3 className="font-bold text-slate-900 mb-2">{f.q}</h3>
                <p
                  className="text-sm text-slate-500 leading-relaxed"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {f.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </main>
  );
}
