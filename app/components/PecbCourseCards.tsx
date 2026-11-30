import { ExternalLink } from "lucide-react";
import GetEnrolledButton from "@/app/components/GetEnrolledButton";
import type { PecbCourse } from "@/lib/pecb-courses";

const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;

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
        <h3 className="font-bold text-slate-900 text-lg mb-2">{course.title}</h3>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed flex-1" style={sans}>
          {course.summary}
        </p>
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
          <GetEnrolledButton course={course.slug} />
        </div>
      </div>
    </article>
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
