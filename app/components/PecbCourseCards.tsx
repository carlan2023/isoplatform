import Link from "next/link";
import { ExternalLink, FileDown } from "lucide-react";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import {
  PECB_LEVEL_BLURB,
  PECB_LEVEL_ORDER,
  type PecbCourse,
  type PecbStandard,
} from "@/lib/pecb-courses";

const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;

/** Opens the official PECB brochure. The link text names the course for screen readers and search. */
export function PecbBrochureLink({
  course,
  className = "",
  visibleTitle = false,
  size = "sm",
}: {
  course: Pick<PecbCourse, "title" | "brochure">;
  className?: string;
  size?: "sm" | "base";
  /** Show the course name in the visible text, not only to screen readers. */
  visibleTitle?: boolean;
}) {
  if (!course.brochure) return null;
  return (
    <a
      href={course.brochure}
      type="application/pdf"
      className={`inline-flex items-center gap-1 ${size === "base" ? "text-base" : "text-sm"} font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800 ${className}`}
      style={sans}
    >
      <FileDown size={size === "base" ? 14 : 13} aria-hidden="true" />
      <span>
        Download{" "}
        <span className={visibleTitle ? undefined : "sr-only"}>{course.title} </span>
        brochure (PDF)
      </span>
    </a>
  );
}

export function PecbCourseCard({ course }: { course: PecbCourse }) {
  return (
    <article className="flex flex-col border border-slate-200 rounded-lg overflow-hidden bg-white transition-all duration-200 hover:shadow-lg hover:border-teal-200">
      <div className="h-1 w-full" style={{ backgroundColor: "#0d9488" }} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span
            className="text-xs font-medium px-2 py-1 rounded border"
            style={{
              backgroundColor: "#f0fdfa",
              borderColor: "#99f6e4",
              color: "#0f766e",
              ...sans,
            }}
          >
            {course.standard}
          </span>
          <span className="text-xs text-slate-500" style={sans}>
            PECB {course.level}
          </span>
        </div>
        <h3 className="font-bold text-slate-900 text-lg mb-2">
          <Link href={course.path} className="hover:text-teal-700 hover:underline underline-offset-4">
            {course.title}
          </Link>
        </h3>
        <p className="text-slate-500 text-sm mb-4 leading-relaxed flex-1" style={sans}>
          {course.summary}
        </p>
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={course.path}
            className="text-sm font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
            style={sans}
          >
            Course details<span className="sr-only">: {course.title}</span>
          </Link>
          <PecbBrochureLink course={course} />
        </div>
        <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-3">
          <a
            href={course.pecbUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
            style={sans}
          >
            Course on pecb.com
            <ExternalLink size={13} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
          <GetEnrolledButton course={course.slug} ariaLabel={`Get enrolled: ${course.title}`} />
        </div>
      </div>
    </article>
  );
}

/** One card per standard, with a row per PECB course level. */
export function PecbStandardCourseGroups({
  groups,
}: {
  groups: readonly { standard: PecbStandard; courses: readonly PecbCourse[] }[];
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {groups.map(({ standard, courses }) => (
        <article
          key={standard.id}
          aria-labelledby={`pecb-${standard.id}`}
          className="flex flex-col overflow-hidden rounded-lg border border-slate-200 bg-white transition-shadow duration-200 hover:shadow-lg"
        >
          <div className="h-1 w-full" style={{ backgroundColor: "#0d9488" }} />
          <header className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-6 pb-4 pt-5">
            <div>
              <h3 id={`pecb-${standard.id}`} className="text-xl font-bold text-slate-900">
                {standard.standard}
              </h3>
              <p className="mt-0.5 text-sm text-slate-500" style={sans}>
                {standard.topic}
              </p>
            </div>
            <a
              href={standard.pecbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
              style={sans}
            >
              All {standard.standard} courses on pecb.com
              <ExternalLink size={12} aria-hidden="true" />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </header>
          <ul className="divide-y divide-slate-100">
            {[...courses]
              .sort((a, b) => PECB_LEVEL_ORDER.indexOf(a.level) - PECB_LEVEL_ORDER.indexOf(b.level))
              .map((course) => (
                <li
                  key={course.slug}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h4 className="font-semibold text-slate-900">
                      <Link
                        href={course.path}
                        className="hover:text-teal-700 hover:underline underline-offset-4"
                      >
                        <span className="sr-only">PECB {course.standard} </span>
                        {course.level}
                      </Link>
                    </h4>
                    <p className="text-sm text-slate-500" style={sans}>
                      {PECB_LEVEL_BLURB[course.level]}
                    </p>
                    <PecbBrochureLink course={course} className="mt-1" />
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <a
                      href={course.pecbUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
                      style={sans}
                      aria-label={`${course.title} on pecb.com (opens in a new tab)`}
                    >
                      pecb.com
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                    <GetEnrolledButton
                      course={course.slug}
                      ariaLabel={`Get enrolled: ${course.title}`}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

export function PecbCourseGrid({ courses }: { courses: readonly PecbCourse[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <PecbCourseCard key={course.slug} course={course} />
      ))}
    </div>
  );
}
