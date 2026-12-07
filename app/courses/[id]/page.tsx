import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  Clock,
  Users,
  MapPin,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { withCurrentCohortSeats } from "@/lib/cohort-seats";
import { formatSeatsRemaining } from "@/lib/seats";
import { SITE_NAME, abs } from "@/lib/site";
import { courseSlug, coursePath, isUuid } from "@/lib/course-slug";
import {
  advertisedCourseStart,
  formatClassDate,
  toISODate,
} from "@/lib/schedule";
import { presentCourseCopy } from "@/lib/copy";
import { ogImageMetadata } from "@/lib/media";
import { courseJsonLd, jsonLdHtml } from "@/lib/seo";
import InstructorContact from "@/app/components/InstructorContact";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import { PecbCourseCard } from "@/app/components/PecbCourseCards";
import {
  PECB_COURSES_HREF,
  pecbCoursesForStandard,
  pecbLeadAuditorFor,
} from "@/lib/pecb-courses";
import { showTrainingPrices } from "@/lib/training-display";
import {
  INDIVIDUAL_PRICE,
  TEAM_PRICE,
  TEAM_MIN_SIZE,
  DEPOSIT_RATE,
  computePricing,
  formatUGX,
} from "@/lib/pricing";
import { ugandaIsoPageForCourse } from "@/lib/uganda-iso";

export const revalidate = 60;

/** Existing ISO 22000 lead-auditor course. Other courses keep their titles. */
function isIso22000Course(course: { title: string; standard: string | null }) {
  return /iso\s*22000/i.test(`${course.standard ?? ""} ${course.title}`);
}

type Course = {
  id: string;
  title: string;
  standard: string | null;
  description: string | null;
  start_date: string;
  duration_days: number;
  format: "in-person" | "virtual" | string;
  seats_total: number;
  seats_taken: number;
  is_active: boolean;
};

/**
 * Resolve a course from its URL segment: a legacy UUID or a title slug.
 * Slugs are matched against active courses (earliest start date wins if two
 * titles ever collide).
 */
async function getCourse(param: string): Promise<Course | null> {
  try {
    const supabase = getSupabaseAdmin();
    if (isUuid(param)) {
      const { data } = await supabase
        .from("courses")
        .select("*")
        .eq("id", param)
        .single();
      return data ? presentCourseCopy(data as Course) : null;
    }
    const { data } = await supabase
      .from("courses")
      .select("*")
      .eq("is_active", true)
      .order("start_date");
    const found =
      ((data as Course[] | null) ?? []).find(
        (c) => courseSlug(c.title) === param,
      ) ?? null;
    return found ? presentCourseCopy(found) : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourse(id);
  if (!course) {
    return {
      title: "Course not found",
      description: "This course is not listed.",
      robots: { index: false, follow: false },
    };
  }
  const path = coursePath(course);
  if (!showTrainingPrices()) {
    const standard = course.standard ?? "ISO";
    const title = `${course.title}: PECB Training in Uganda`;
    const description = `PECB-certified ${standard} training delivered by NAM QMS, a PECB training partner, in Kampala and live online. Get enrolled and we will confirm dates and a quote.`;
    // The PECB course page carries the same course, so it is the canonical URL.
    const canonical =
      pecbLeadAuditorFor(`${course.standard ?? ""} ${course.title}`)?.path ?? path;
    return {
      title,
      description,
      alternates: { canonical },
      openGraph: {
        title: `${title} | ${SITE_NAME}`,
        description,
        url: abs(canonical),
        siteName: SITE_NAME,
        type: "website",
        images: [ogImageMetadata],
      },
    };
  }
  const iso22000 = isIso22000Course(course);
  const title = iso22000
    ? `${course.title}: ISO 22000 training in Kampala for individuals`
    : `${course.title}: ${course.standard ?? "ISO"} Lead Auditor Training`;
  const description = iso22000
    ? `ISO 22000 training in Kampala for individuals. ${course.description ?? ""}`.trim()
    : (course.description ?? `${course.title}: ISO Lead Auditor training in East Africa.`);
  return {
    // The root layout's title template appends "| NAM QMS".
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} | ${SITE_NAME}`,
      description,
      url: abs(path),
      siteName: SITE_NAME,
      type: "website",
      images: [ogImageMetadata],
    },
  };
}

export default async function CoursePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const found = await getCourse(id);
  if (!found) notFound();
  const [course] = await withCurrentCohortSeats([found]);
  // Legacy /courses/<uuid> links: send visitors and Google to the slug URL.
  if (isUuid(id)) permanentRedirect(coursePath(course));
  if (!showTrainingPrices()) return <PecbCourseView course={course} />;

  const seatsLeft = course.seats_total - (course.seats_taken || 0);
  const organisationGuide = ugandaIsoPageForCourse(course);
  const isVirtual = course.format === "virtual";
  // Advertise the next first Monday. A stored start_date that has already
  // passed (Africa/Kampala) is rolled forward here, so the page stays correct
  // even when the daily cron has not rewritten the row yet.
  const nextStart = advertisedCourseStart(course.start_date);
  const startDate = formatClassDate(nextStart);
  const startDateISO = toISODate(nextStart);

  const courseLd = courseJsonLd({
    title: course.title,
    description: course.description,
    url: abs(coursePath(course)),
    format: course.format,
    startDate: startDateISO,
    durationDays: course.duration_days,
    seatsLeft,
    price: INDIVIDUAL_PRICE,
  });

  const facts = [
    { icon: <CalendarDays size={16} />, label: "Start Date", value: startDate },
    {
      icon: <Clock size={16} />,
      label: "Duration",
      value: `${course.duration_days} days`,
    },
    {
      icon: <MapPin size={16} />,
      label: "Format",
      value: isVirtual ? "Virtual / Online" : "In Person",
    },
    {
      icon: <Users size={16} />,
      label: "Seats Remaining",
      value: formatSeatsRemaining(seatsLeft),
    },
  ];

  const includes = [
    "Comprehensive course materials",
    "Practical mock audits and exercises",
    "Pre-exam coaching and support",
    "Certificate of completion",
    "6 months resource library access",
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdHtml(courseLd) }}
      />

      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/nam-qms-logo.png"
              alt="NAM Quality Management Systems"
              width={1280}
              height={586}
              priority
              className="h-10 w-auto"
            />
          </Link>
          <Link
            href="/#courses"
            className="text-sm text-slate-500 hover:text-teal-600 transition-colors flex items-center gap-1"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            <ArrowLeft size={14} /> All courses
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-10">
        {/* Main */}
        <div className="md:col-span-2">
          {course.standard && (
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-4"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                fontFamily: "var(--font-geist-sans), sans-serif",
              }}
            >
              {course.standard}
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            {course.title}
          </h1>
          <p
            className="text-slate-600 leading-relaxed mb-4"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            {course.description}
          </p>
          <p
            className="text-sm text-slate-600 leading-relaxed mb-8"
            style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
          >
            Training on this page is for individuals. Implementation is for
            organisations:{" "}
            <Link
              href={organisationGuide.path}
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              {organisationGuide.courseLinkLabel}
            </Link>
            .
          </p>

          <div className="grid sm:grid-cols-2 gap-4 mb-10">
            {facts.map((f) => (
              <div
                key={f.label}
                className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg p-4"
              >
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: "#f0fdfa", color: "#0d9488" }}
                >
                  {f.icon}
                </div>
                <div>
                  <div
                    className="text-xs text-slate-400 uppercase tracking-wide"
                    style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                  >
                    {f.label}
                  </div>
                  <div className="text-sm font-semibold text-slate-900">
                    {f.value}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <h2 className="text-xl font-bold text-slate-900 mb-4">
            {isIso22000Course(course)
              ? "What's included in ISO 22000 training in Kampala for individuals"
              : "What's included"}
          </h2>
          <ul className="space-y-2 mb-4">
            {includes.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <CheckCircle2 size={18} className="text-teal-600 shrink-0" />
                <span
                  className="text-sm text-slate-600"
                  style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
                >
                  {item}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sticky enroll / pricing */}
        <div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24">
            <div className="text-3xl font-bold text-slate-900 mb-1">
              {formatUGX(INDIVIDUAL_PRICE)}
            </div>
            <div
              className="text-sm text-slate-500 mb-5"
              style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
            >
              per person · {formatUGX(TEAM_PRICE)} for teams of {TEAM_MIN_SIZE}+
            </div>

            {seatsLeft > 0 ? (
              <Link
                href={`/enroll/${course.id}`}
                className="w-full flex items-center justify-center gap-2 text-white text-sm font-bold py-3.5 rounded-lg transition-colors"
                style={{
                  backgroundColor: "#0d9488",
                  fontFamily: "var(--font-geist-sans), sans-serif",
                }}
              >
                Enroll now <ArrowRight size={16} />
              </Link>
            ) : (
              <div
                className="w-full text-center text-sm font-semibold py-3.5 rounded-lg bg-slate-100 text-slate-400"
                style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
              >
                Fully booked
              </div>
            )}

            <div className="border-t border-slate-100 mt-5 pt-5 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
                  Minimum deposit ({Math.round(DEPOSIT_RATE * 100)}%)
                </span>
                <span className="font-bold" style={{ color: "#0d9488" }}>
                  {formatUGX(computePricing(1).minDeposit)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-400 pt-1" style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}>
                <ShieldCheck size={13} className="text-teal-600" /> Pay a deposit
                or in full via Mobile Money
              </div>
            </div>
          </div>

          <div className="mt-6">
            <InstructorContact courseTitle={course.title} />
          </div>
        </div>
      </div>
    </div>
  );
}

const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;

/** Public view while fees are hidden: the matching PECB courses, no checkout. */
function PecbCourseView({ course }: { course: Course }) {
  const organisationGuide = ugandaIsoPageForCourse(course);
  const pecbCourses = pecbCoursesForStandard(
    `${course.standard ?? ""} ${course.title}`,
  );
  const leadCourse = pecbCourses.find(
    (item) => item.level === "Lead Auditor" || item.level === "Lead Assessor",
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <Image
              src="/nam-qms-logo.png"
              alt="NAM Quality Management Systems"
              width={1280}
              height={586}
              priority
              className="h-10 w-auto"
            />
          </Link>
          <Link
            href={PECB_COURSES_HREF}
            className="text-sm text-slate-500 hover:text-teal-600 transition-colors flex items-center gap-1"
            style={sans}
          >
            <ArrowLeft size={14} /> All PECB courses
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-12 grid md:grid-cols-3 gap-10">
        <div className="md:col-span-2">
          {course.standard && (
            <div
              className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full border mb-4"
              style={{
                backgroundColor: "#f0fdfa",
                borderColor: "#99f6e4",
                color: "#0f766e",
                ...sans,
              }}
            >
              {course.standard}
            </div>
          )}
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            {course.title}
          </h1>
          <p className="text-slate-600 leading-relaxed mb-4" style={sans}>
            NAM QMS now delivers this training as PECB-certified training. NAM
            QMS is a PECB training partner. Choose the matching PECB course
            below and get enrolled. We will confirm the next dates, the format
            and a quote. Exams and certification are run by PECB.
          </p>
          {leadCourse && (
            <p className="text-slate-600 leading-relaxed mb-4" style={sans}>
              Full course details, the PECB exam and the official brochure:{" "}
              <Link
                href={leadCourse.path}
                className="font-medium underline underline-offset-2"
                style={{ color: "#0f766e" }}
              >
                PECB {leadCourse.title} course in Uganda
              </Link>
              .
            </p>
          )}
          <p className="text-sm text-slate-600 leading-relaxed mb-8" style={sans}>
            Training on this page is for individuals. Implementation is for
            organisations:{" "}
            <Link
              href={organisationGuide.path}
              className="font-medium underline underline-offset-2"
              style={{ color: "#0f766e" }}
            >
              {organisationGuide.courseLinkLabel}
            </Link>
            .
          </p>

          {pecbCourses.length > 0 ? (
            <div className="grid sm:grid-cols-2 gap-6">
              {pecbCourses.map((item) => (
                <PecbCourseCard key={item.slug} course={item} />
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-600" style={sans}>
              See the{" "}
              <Link
                href={PECB_COURSES_HREF}
                className="font-medium underline underline-offset-2"
                style={{ color: "#0f766e" }}
              >
                PECB courses delivered by NAM QMS
              </Link>
              .
            </p>
          )}
        </div>

        <div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 sticky top-24">
            <h2 className="font-bold text-slate-900 mb-2">Get enrolled</h2>
            <p className="text-sm text-slate-500 mb-5" style={sans}>
              Send an enrolment request for the PECB course. Pricing is by
              quote.
            </p>
            <GetEnrolledButton
              course={leadCourse?.slug}
              className="w-full"
            />
          </div>

          <div className="mt-6">
            <InstructorContact courseTitle={course.title} />
          </div>
        </div>
      </div>
    </div>
  );
}
