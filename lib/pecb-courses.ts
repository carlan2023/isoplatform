// PECB courses NAM QMS offers as a PECB training partner. Every `pecbUrl` was
// checked against pecb.com (HTTP 200 on the course page itself). If PECB moves
// a page, link PECB_INDIVIDUALS_URL instead of guessing a new path.
//
// Keep this list factual: no dates, fees, durations, trainer names or
// accreditations. Those come from PECB or from the quote, not from this file.

import { PECB_TRAINING_PATH } from "./pecb";
import { SITE_NAME, SITE_URL, abs } from "./site";

export const PECB_INDIVIDUALS_URL =
  "https://pecb.com/en/education-and-certification-for-individuals";

export const PECB_ENROL_SECTION_ID = "get-enrolled";
export const PECB_COURSES_SECTION_ID = "courses";
/** Window event a "Get enrolled" button fires to preselect a course in the form. */
export const PECB_SELECT_COURSE_EVENT = "pecb-enrol:select-course";

export type PecbCourseLevel = "Foundation" | "Lead Implementer" | "Lead Auditor";

export type PecbCourse = {
  slug: string;
  standard: string;
  level: PecbCourseLevel;
  title: string;
  summary: string;
  pecbUrl: string;
};

type StandardInfo = {
  standard: string;
  /** Path segment on pecb.com, e.g. "iso-iec-27001". */
  pecbSegment: string;
  /** What the course covers, e.g. "a quality management system (QMS)". */
  system: string;
};

const STANDARDS: Record<string, StandardInfo> = {
  iso9001: {
    standard: "ISO 9001",
    pecbSegment: "iso-9001",
    system: "a quality management system (QMS)",
  },
  iso14001: {
    standard: "ISO 14001",
    pecbSegment: "iso-14001",
    system: "an environmental management system (EMS)",
  },
  iso45001: {
    standard: "ISO 45001",
    pecbSegment: "iso-45001",
    system: "an occupational health and safety management system",
  },
  iso27001: {
    standard: "ISO/IEC 27001",
    pecbSegment: "iso-iec-27001",
    system: "an information security management system (ISMS)",
  },
  iso22000: {
    standard: "ISO 22000",
    pecbSegment: "iso-22000",
    system: "a food safety management system (FSMS)",
  },
  iso42001: {
    standard: "ISO/IEC 42001",
    pecbSegment: "iso-iec-42001",
    system: "an artificial intelligence management system (AIMS)",
  },
  iso13485: {
    standard: "ISO 13485",
    pecbSegment: "iso-13485",
    system: "a quality management system for medical devices",
  },
};

const EXAM_NOTE = "After the course you can sit the PECB certification exam.";

function course(info: StandardInfo, level: PecbCourseLevel): PecbCourse {
  const levelSlug = level.toLowerCase().replace(/\s+/g, "-");
  const slug = `${info.pecbSegment}-${levelSlug}`;
  const summary =
    level === "Lead Auditor"
      ? `Learn to plan, conduct and lead audits of ${info.system} based on ${info.standard}. ${EXAM_NOTE}`
      : level === "Lead Implementer"
        ? `Learn to establish, implement, maintain and improve ${info.system} based on ${info.standard}. ${EXAM_NOTE}`
        : `An introduction to ${info.standard} and the key elements of ${info.system}. ${EXAM_NOTE}`;
  return {
    slug,
    standard: info.standard,
    level,
    title: `${info.standard} ${level}`,
    summary,
    pecbUrl: `${PECB_INDIVIDUALS_URL}/${info.pecbSegment}/${slug}`,
  };
}

export const PECB_COURSES: readonly PecbCourse[] = [
  course(STANDARDS.iso9001, "Lead Auditor"),
  course(STANDARDS.iso9001, "Lead Implementer"),
  course(STANDARDS.iso9001, "Foundation"),
  course(STANDARDS.iso14001, "Lead Auditor"),
  course(STANDARDS.iso14001, "Lead Implementer"),
  course(STANDARDS.iso45001, "Lead Auditor"),
  course(STANDARDS.iso45001, "Lead Implementer"),
  course(STANDARDS.iso27001, "Lead Auditor"),
  course(STANDARDS.iso27001, "Lead Implementer"),
  course(STANDARDS.iso22000, "Lead Auditor"),
  course(STANDARDS.iso22000, "Lead Implementer"),
  course(STANDARDS.iso42001, "Lead Auditor"),
  course(STANDARDS.iso42001, "Lead Implementer"),
  course(STANDARDS.iso13485, "Lead Auditor"),
  course(STANDARDS.iso13485, "Lead Implementer"),
];

/** The three ISO 9001 courses, shown first wherever space is short. */
export const PECB_FEATURED_COURSES = PECB_COURSES.filter(
  (item) => item.standard === "ISO 9001",
);

const bySlug = new Map(PECB_COURSES.map((item) => [item.slug, item]));

export function getPecbCourse(slug: unknown): PecbCourse | undefined {
  return typeof slug === "string" ? bySlug.get(slug.trim()) : undefined;
}

/** Courses grouped by standard, in catalogue order. */
export function pecbCoursesByStandard(): { standard: string; courses: PecbCourse[] }[] {
  const groups = new Map<string, PecbCourse[]>();
  for (const item of PECB_COURSES) {
    const list = groups.get(item.standard) ?? [];
    list.push(item);
    groups.set(item.standard, list);
  }
  return [...groups].map(([standard, courses]) => ({ standard, courses }));
}

/** Standard number from free text, e.g. "ISO 9001:2015 Lead Auditor" -> "9001". */
function standardNumber(text: string): string | undefined {
  const order = ["42001", "13485", "27001", "22000", "14001", "45001", "9001"];
  return order.find((token) => text.includes(token));
}

/** PECB courses for the standard named in a legacy course title or code. */
export function pecbCoursesForStandard(text: string | null | undefined): PecbCourse[] {
  const token = standardNumber(text ?? "");
  if (!token) return [];
  return PECB_COURSES.filter((item) => item.standard.endsWith(token));
}

/** The PECB course a legacy "<standard> Lead Auditor" listing maps to. */
export function pecbLeadAuditorFor(text: string | null | undefined): PecbCourse | undefined {
  return pecbCoursesForStandard(text).find((item) => item.level === "Lead Auditor");
}

/** Link that opens the enrolment form with `slug` preselected. */
export function pecbEnrolHref(slug?: string): string {
  const query = slug ? `?course=${encodeURIComponent(slug)}` : "";
  return `${PECB_TRAINING_PATH}${query}#${PECB_ENROL_SECTION_ID}`;
}

export const PECB_COURSES_HREF = `${PECB_TRAINING_PATH}#${PECB_COURSES_SECTION_ID}`;

/** ItemList of the PECB courses, without prices or dates. */
export function pecbCourseListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PECB courses delivered by NAM QMS",
    itemListElement: PECB_COURSES.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        name: `PECB ${item.title}`,
        description: item.summary,
        url: abs(PECB_COURSES_HREF),
        sameAs: item.pecbUrl,
        provider: {
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
    })),
  };
}
