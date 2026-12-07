import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ShieldCheck,
  Award,
  Globe,
  Phone,
  MessageCircle,
} from "lucide-react";
import { SITE_NAME, SITE_URL, CONTACT, FREE_CONSULTATION_PATH } from "@/lib/site";
import { SECURITY_STANDARDS } from "@/lib/standards";
import { IMG } from "@/lib/media";
import { UGANDA_ISO_STANDARDS } from "@/lib/uganda-iso";
import { UGANDA_ISO_HUB_PATH } from "@/lib/uganda-paths";
import { PECB_TRAINING_PATH } from "@/lib/pecb";
import {
  PECB_BROCHURES_PATH,
  PECB_COURSES_HREF,
  PECB_EXAM_HREF,
  PECB_FEATURED_COURSES,
  PECB_LEAD_AUDITOR_COURSES,
} from "@/lib/pecb-courses";
import { jsonLdHtml } from "@/lib/seo";
import Footer from "@/app/components/Footer";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import { PecbCourseGrid } from "@/app/components/PecbCourseCards";
import SiteNav from "@/app/components/SiteNav";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title:
      "Helping Businesses Get ISO Certified in Uganda & East Africa | NAM QMS",
    description:
      "End-to-end ISO 9001, 14001, 45001 & 22000 certification consulting for organisations across East Africa, plus PECB-certified training delivered by NAM QMS.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Helping Businesses Get ISO Certified in Uganda & East Africa | NAM QMS",
    description:
      "End-to-end ISO 9001, 14001, 45001 & 22000 certification consulting across East Africa, plus PECB-certified training delivered by NAM QMS.",
  },
};

export default function HomePage() {
  // Flagship business offer — indexed on the homepage so the higher-value
  // "get your company ISO certified" intent ranks from the root URL.
  const serviceLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "ISO Certification Consulting",
    serviceType: "ISO certification consulting",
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
    description:
      "We help businesses across Uganda and East Africa get ISO 9001, 14001, 45001 and 22000 certified: gap analysis, documentation, internal audits and certification-audit preparation, end to end.",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "ISO certification services",
      itemListElement: [
        "ISO gap analysis",
        "Management system documentation",
        "Internal auditor training",
        "Certification audit preparation",
        "Post-certification maintenance",
        "ISO 27001 information security certification",
        "ISO 27701 privacy certification",
        "PCI DSS compliance",
        "PECB training (ISO Lead Auditor, Lead Implementer and Foundation)",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name },
      })),
    },
  };

  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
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
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(websiteLd) }}
      />

      <SiteNav />

      {/* HERO */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-24 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-6"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              <ShieldCheck size={12} />
              ISO Certification for Businesses
            </div>
            <h1 className="text-5xl font-bold text-slate-900 leading-tight mb-6">
              Helping businesses get{" "}
              <span style={{ color: "#0d9488" }}>ISO certified</span> in Uganda
              & East Africa | NAM QMS
            </h1>
            <div className="flex flex-col items-start gap-4 mb-8">
              <Link
                href={FREE_CONSULTATION_PATH}
                className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-md font-medium transition-colors hover:bg-teal-700"
                style={{
                  backgroundColor: "#0d9488",
                  fontFamily: "var(--font-geist-sans), sans-serif",
                }}
              >
                Book a free consultation <ArrowRight size={16} />
              </Link>
              <div
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                <a
                  href={`tel:${CONTACT.phone}`}
                  className="inline-flex items-center gap-2 font-medium text-slate-800 hover:text-teal-700"
                >
                  <Phone size={16} aria-hidden="true" />
                  {CONTACT.phoneDisplay}
                </a>
                <a
                  href={CONTACT.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-medium hover:opacity-80"
                  style={{ color: "#128c4a" }}
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </div>
            <p
              className="text-slate-500 text-lg leading-relaxed mb-6"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              We take your organisation all the way to ISO 9001, 14001, 45001
              and 22000 certification: gap analysis, documentation, internal
              audits and certification-audit preparation, handled end to end.
              As a PECB training partner, we also deliver PECB-certified
              training for professionals.
            </p>
            <div
              className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-600"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              <Link href="/apply" className="underline underline-offset-4 hover:text-teal-700">
                Get your business certified
              </Link>
              <Link
                href="/iso-certification-consulting#how-it-works"
                className="underline underline-offset-4 hover:text-teal-700"
              >
                How it works
              </Link>
              <Link
                href="/internal-audit-training"
                className="underline underline-offset-4 hover:text-teal-700"
              >
                Internal Audit Training
              </Link>
              <a href="#training" className="underline underline-offset-4 hover:text-teal-700">
                PECB training
              </a>
            </div>
          </div>

          {/* Hero visual + standards panel — clickable cards into consulting */}
          <div className="space-y-4">
            <Image
              src={IMG.heroRoadmap.src}
              width={IMG.heroRoadmap.width}
              height={IMG.heroRoadmap.height}
              alt={IMG.heroRoadmap.alt}
              priority
              unoptimized
              sizes="(max-width: 768px) 100vw, 50vw"
              className="w-full h-auto rounded-xl border border-slate-200 shadow-sm"
            />
            <div className="grid grid-cols-2 gap-4">
              {[
                { code: "ISO 9001", label: "Quality Management", slug: "iso-9001" },
                { code: "ISO 14001", label: "Environmental", slug: "iso-14001" },
                { code: "ISO 45001", label: "Health & Safety", slug: "iso-45001" },
                { code: "ISO 22000", label: "Food Safety", slug: "iso-22000" },
              ].map((s) => (
                <Link
                  key={s.code}
                  href={`/certifications/${s.slug}`}
                  className="group block border border-slate-200 rounded-lg p-6 bg-white transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-teal-200"
                >
                  <div className="text-2xl font-bold text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
                    {s.code}
                  </div>
                  <div
                    className="text-sm text-slate-500"
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {s.label}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FOR BUSINESSES — consulting teaser (full detail lives on the
          dedicated /iso-certification-consulting page) */}
      <section
        id="consulting"
        className="border-b border-slate-100"
        style={{ backgroundColor: "#f0fdfa" }}
      >
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-6 bg-white"
              style={{
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              <ShieldCheck size={12} /> What we do for your business
            </div>
            <h2 className="text-4xl font-bold text-slate-900 leading-tight mb-4">
              End-to-end{" "}
              <span style={{ color: "#0d9488" }}>ISO certification</span>{" "}
              consulting
            </h2>
            <p
              className="text-slate-600 leading-relaxed mb-6"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              From your first gap analysis to a valid certificate, we manage the
              whole journey: ISO 9001, 14001, 45001 and 22000. Documentation,
              internal audits and certification-audit preparation, so your team
              can keep running the business.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/apply"
                className="inline-flex items-center gap-2 text-white px-6 py-3 rounded-md font-medium transition-colors hover:bg-teal-700"
                style={{
                  backgroundColor: "#0d9488",
                  fontFamily: "var(--font-geist-sans), sans-serif",
                }}
              >
                Apply for certification <ArrowRight size={16} />
              </Link>
              <Link
                href="/iso-certification-consulting"
                className="inline-flex items-center gap-2 bg-white border border-teal-200 text-teal-800 px-6 py-3 rounded-md font-medium transition-colors hover:border-teal-400"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                Explore consulting
              </Link>
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 text-sm underline underline-offset-4"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                Talk to us on WhatsApp
              </a>
            </div>
            <p
              className="text-sm text-slate-500 mt-5"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Handling sensitive or payment data? We also do{" "}
              <Link
                href="/certifications/iso-27001"
                className="text-teal-600 hover:underline font-medium"
              >
                ISO 27001
              </Link>
              ,{" "}
              <Link
                href="/certifications/iso-27701"
                className="text-teal-600 hover:underline font-medium"
              >
                ISO 27701
              </Link>{" "}
              and{" "}
              <Link
                href="/certifications/pci-dss"
                className="text-teal-600 hover:underline font-medium"
              >
                PCI DSS
              </Link>
              .
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {(
              [
                { label: "Gap analysis" },
                { label: "Documentation support" },
                {
                  label: "Internal auditor training",
                  href: "/internal-audit-training",
                },
                { label: "Certification audit prep" },
                { label: "Post-certification maintenance" },
                { label: "Integrated management systems" },
              ] as { label: string; href?: string }[]
            ).map((service) => {
              const className =
                "flex items-center gap-3 bg-white border border-teal-100 rounded-lg px-4 py-3";
              const body = (
                <>
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: "#0d9488" }}
                  />
                  <span
                    className={`text-sm font-medium ${
                      service.href
                        ? "text-teal-800 underline decoration-teal-300 underline-offset-2"
                        : "text-slate-700"
                    }`}
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {service.label}
                  </span>
                </>
              );
              return service.href ? (
                <Link
                  key={service.label}
                  href={service.href}
                  className={`${className} transition-colors hover:border-teal-400`}
                >
                  {body}
                </Link>
              ) : (
                <div key={service.label} className={className}>
                  {body}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CERTIFICATIONS — information-security & data-protection landing pages */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-12">
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-6"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              <ShieldCheck size={12} /> Information Security & Data Protection
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              ISO 27001, ISO 27701 &amp; PCI DSS
            </h2>
            <p
              className="text-slate-500 max-w-2xl"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Handling sensitive or payment data? We take organisations through
              information-security and data-protection certification, end to
              end.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {SECURITY_STANDARDS.map((s) => (
              <Link
                key={s.slug}
                href={`/certifications/${s.slug}`}
                className="group relative border border-slate-200 rounded-lg p-6 bg-white transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-teal-200"
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-4"
                  style={{ backgroundColor: "#f0fdfa" }}
                >
                  <ShieldCheck size={20} style={{ color: "#0d9488" }} />
                </div>
                <div className="text-xl font-bold text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
                  {s.code}
                </div>
                <div
                  className="text-sm font-medium text-slate-600 mb-3"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {s.name}
                </div>
                <p
                  className="text-sm text-slate-500 leading-relaxed mb-4"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {s.tagline}
                </p>
                <span
                  className="inline-flex items-center gap-1 text-sm text-teal-600 font-medium"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  Learn more{" "}
                  <ArrowRight
                    size={14}
                    className="group-hover:translate-x-0.5 transition-transform"
                  />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ORGANISATIONS IN UGANDA — per-standard readiness guides */}
      <section className="bg-slate-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-12 max-w-2xl">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              ISO certification in Uganda
            </h2>
            <p
              className="text-slate-500"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              Guides for institutions and organisations: in-house team training,
              a free consultation, and what has to be ready before a
              certification body audits.{" "}
              <Link
                href={UGANDA_ISO_HUB_PATH}
                className="text-teal-700 font-medium underline underline-offset-2"
              >
                Start with the overview
              </Link>
              .
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {UGANDA_ISO_STANDARDS.map((standard) => (
              <Link
                key={standard.path}
                href={standard.path}
                className="group block border border-slate-200 rounded-lg p-6 bg-white transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-teal-200"
              >
                <div className="text-xl font-bold text-slate-900 mb-1 group-hover:text-teal-700 transition-colors">
                  {standard.code}
                </div>
                <div
                  className="text-sm text-slate-500 mb-4"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {standard.name}
                </div>
                <span
                  className="inline-flex items-center gap-1 text-sm text-teal-600 font-medium"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  Read the guide <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRAINING: PECB-certified training for individuals and teams. */}
      <section id="training" className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20 grid md:grid-cols-2 gap-16 items-center">
          <div>
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-6"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              <Award size={12} /> PECB training partner
            </div>
            <h2 className="text-4xl font-bold text-slate-900 leading-tight mb-4">
              PECB-certified training{" "}
              <span style={{ color: "#0d9488" }}>delivered by NAM QMS</span>
            </h2>
            <p
              className="text-slate-600 leading-relaxed mb-6"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              NAM QMS is a PECB training partner. We deliver PECB ISO Lead
              Auditor, Lead Implementer and Foundation courses, starting with
              ISO 9001, in the classroom in Kampala and live online. Exams and
              certification are run by PECB.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <GetEnrolledButton size="lg" />
              <a
                href="#courses"
                className="text-slate-600 text-sm underline underline-offset-4"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                View PECB courses
              </a>
              <Link
                href={PECB_TRAINING_PATH}
                className="text-slate-600 text-sm underline underline-offset-4"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                How PECB training works
              </Link>
            </div>
          </div>

          <Image
            src={IMG.implementationTraining.src}
            width={IMG.implementationTraining.width}
            height={IMG.implementationTraining.height}
            alt={IMG.implementationTraining.alt}
            sizes="(max-width: 768px) 100vw, 40vw"
            className="w-full h-auto rounded-lg border border-slate-200 object-cover"
          />
        </div>
      </section>

      {/* WHY US */}
      <section id="why" className="bg-slate-50 border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold text-slate-900 mb-12 text-center">
            Why work with NAM Quality Management Systems?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Award size={22} className="text-teal-600" />,
                title: "PECB training partner",
                desc: "Training follows the official PECB courses. PECB runs the exams and issues the certifications.",
              },
              {
                icon: <Globe size={22} className="text-teal-600" />,
                title: "East Africa Focused",
                desc: "Consulting and training for organisations across Uganda and East Africa, on-site or live online.",
              },
              {
                icon: <ShieldCheck size={22} className="text-teal-600" />,
                title: "Free consultation",
                desc: "Not sure which standard or course fits? Book a free consultation and we will help you choose.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white border border-slate-200 rounded-lg p-6"
              >
                <div className="mb-4">{item.icon}</div>
                <h3 className="font-bold text-slate-900 mb-2">{item.title}</h3>
                <p
                  className="text-sm text-slate-500 leading-relaxed"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COURSES */}
      <section id="courses" className="scroll-mt-24 bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-12 max-w-3xl">
            <h2 className="text-3xl font-bold text-slate-900 mb-3">
              PECB training courses in Uganda
            </h2>
            <p
              className="text-slate-500"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              PECB-certified training delivered by NAM QMS in Kampala and live
              online. Each course has its own page, the official PECB brochure
              where available and a link to pecb.com. Get enrolled and we will
              confirm the next dates, the format and a quote.
            </p>
          </div>
          <PecbCourseGrid courses={PECB_FEATURED_COURSES} />
          <p
            className="text-sm text-slate-500 mt-8"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            PECB courses are also available for ISO 14001, ISO 45001, ISO
            22000, ISO/IEC 27001, ISO/IEC 42001, ISO 13485, ISO/IEC 17025, ISO
            22301, ISO 31000, ISO/TS 31050, ISO 37001, ISO 18788, ISO 21502,
            ISO/IEC 20000 and ISO/IEC 27701.{" "}
            <Link
              href={PECB_COURSES_HREF}
              className="text-teal-700 font-medium underline underline-offset-2"
            >
              See all PECB courses
            </Link>
            ,{" "}
            <Link
              href={PECB_EXAM_HREF}
              className="text-teal-700 font-medium underline underline-offset-2"
            >
              PECB exam and certification
            </Link>{" "}
            and{" "}
            <Link
              href={PECB_BROCHURES_PATH}
              className="text-teal-700 font-medium underline underline-offset-2"
            >
              PECB course brochures (PDF)
            </Link>
            .
          </p>
          <h3 className="text-lg font-bold text-slate-900 mt-10 mb-3">
            PECB Lead Auditor courses in Uganda
          </h3>
          <ul
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            {PECB_LEAD_AUDITOR_COURSES.map((course) => (
              <li key={course.slug}>
                <Link
                  href={course.path}
                  className="text-teal-700 underline underline-offset-2 hover:text-teal-800"
                >
                  {course.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />
    </main>
  );
}
