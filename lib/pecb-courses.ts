// PECB courses NAM QMS offers as a PECB training partner. Every `pecbUrl` was
// checked against pecb.com (HTTP 200 on the course or standard page itself).
// If PECB moves a page, link PECB_INDIVIDUALS_URL instead of guessing a path.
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

export type PecbCourseLevel =
  | "Foundation"
  | "Lead Implementer"
  | "Lead Auditor"
  | "Lead Assessor";

/** Foundation first, then the two lead roles, as PECB lays out its paths. */
export const PECB_LEVEL_ORDER: readonly PecbCourseLevel[] = [
  "Foundation",
  "Lead Implementer",
  "Lead Auditor",
  "Lead Assessor",
];

export const PECB_LEVEL_BLURB: Record<PecbCourseLevel, string> = {
  Foundation: "Introduction to the standard",
  "Lead Implementer": "Implement and manage the system",
  "Lead Auditor": "Plan, conduct and lead audits",
  "Lead Assessor": "Plan and lead laboratory assessments",
};

export type PecbStandard = {
  /** Path segment on pecb.com, also used as the form value, e.g. "iso-iec-27001". */
  id: string;
  standard: string;
  /** Short topic for dropdowns, e.g. "Quality management". */
  topic: string;
  pecbUrl: string;
};

export type PecbCourse = {
  slug: string;
  standardId: string;
  standard: string;
  level: PecbCourseLevel;
  title: string;
  summary: string;
  pecbUrl: string;
};

type StandardInfo = Omit<PecbStandard, "pecbUrl"> & {
  /** What the course covers, e.g. "a quality management system (QMS)". */
  system: string;
  levels: readonly PecbCourseLevel[];
  summaries?: Partial<Record<PecbCourseLevel, string>>;
};

const EXAM_NOTE = "After the course you can sit the PECB certification exam.";
const MANAGEMENT_LEVELS = ["Lead Auditor", "Lead Implementer", "Foundation"] as const;

const STANDARD_INFO: readonly StandardInfo[] = [
  {
    id: "iso-9001",
    standard: "ISO 9001",
    topic: "Quality management",
    system: "a quality management system (QMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-14001",
    standard: "ISO 14001",
    topic: "Environmental management",
    system: "an environmental management system (EMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-45001",
    standard: "ISO 45001",
    topic: "Occupational health and safety",
    system: "an occupational health and safety management system",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-22000",
    standard: "ISO 22000",
    topic: "Food safety",
    system: "a food safety management system (FSMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-iec-27001",
    standard: "ISO/IEC 27001",
    topic: "Information security",
    system: "an information security management system (ISMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-iec-42001",
    standard: "ISO/IEC 42001",
    topic: "Artificial intelligence management",
    system: "an artificial intelligence management system (AIMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-13485",
    standard: "ISO 13485",
    topic: "Medical devices quality management",
    system: "a quality management system for medical devices",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-iec-17025",
    standard: "ISO/IEC 17025",
    topic: "Testing and calibration laboratories",
    system: "a laboratory management system",
    // PECB runs a Lead Assessor course for ISO/IEC 17025, not a Lead Auditor one.
    levels: ["Lead Assessor", "Lead Implementer", "Foundation"],
    summaries: {
      "Lead Assessor": `Learn to plan and lead an ISO/IEC 17025 assessment and to assess how well a laboratory meets the standard's requirements. ${EXAM_NOTE}`,
      Foundation: `An introduction to ISO/IEC 17025 and the requirements for the competence of testing and calibration laboratories. ${EXAM_NOTE}`,
    },
  },
];

function summaryFor(info: StandardInfo, level: PecbCourseLevel): string {
  const custom = info.summaries?.[level];
  if (custom) return custom;
  switch (level) {
    case "Lead Auditor":
      return `Learn to plan, conduct and lead audits of ${info.system} based on ${info.standard}. ${EXAM_NOTE}`;
    case "Lead Implementer":
      return `Learn to establish, implement, maintain and improve ${info.system} based on ${info.standard}. ${EXAM_NOTE}`;
    default:
      return `An introduction to ${info.standard} and the key elements of ${info.system}. ${EXAM_NOTE}`;
  }
}

export function pecbLevelSlug(level: PecbCourseLevel): string {
  return level.toLowerCase().replace(/\s+/g, "-");
}

function course(info: StandardInfo, level: PecbCourseLevel): PecbCourse {
  const slug = `${info.id}-${pecbLevelSlug(level)}`;
  return {
    slug,
    standardId: info.id,
    standard: info.standard,
    level,
    title: `${info.standard} ${level}`,
    summary: summaryFor(info, level),
    pecbUrl: `${PECB_INDIVIDUALS_URL}/${info.id}/${slug}`,
  };
}

/** Standards in dropdown order. */
export const PECB_STANDARDS: readonly PecbStandard[] = STANDARD_INFO.map(
  ({ id, standard, topic }) => ({
    id,
    standard,
    topic,
    pecbUrl: `${PECB_INDIVIDUALS_URL}/${id}`,
  }),
);

/** Every course, grouped by standard, lead roles first within a standard. */
export const PECB_COURSES: readonly PecbCourse[] = STANDARD_INFO.flatMap((info) =>
  info.levels.map((level) => course(info, level)),
);

/** The three ISO 9001 courses, shown first wherever space is short. */
export const PECB_FEATURED_COURSES = PECB_COURSES.filter(
  (item) => item.standardId === "iso-9001",
);

const bySlug = new Map(PECB_COURSES.map((item) => [item.slug, item]));
const standardsById = new Map(PECB_STANDARDS.map((item) => [item.id, item]));

export function getPecbCourse(slug: unknown): PecbCourse | undefined {
  return typeof slug === "string" ? bySlug.get(slug.trim()) : undefined;
}

export function getPecbStandard(id: unknown): PecbStandard | undefined {
  return typeof id === "string" ? standardsById.get(id.trim()) : undefined;
}

/** Courses for one standard, in level order (Foundation first). */
export function pecbCoursesFor(standardId: string): PecbCourse[] {
  return PECB_COURSES.filter((item) => item.standardId === standardId).sort(
    (a, b) => PECB_LEVEL_ORDER.indexOf(a.level) - PECB_LEVEL_ORDER.indexOf(b.level),
  );
}

export function findPecbCourse(
  standardId: string,
  level: string,
): PecbCourse | undefined {
  return getPecbCourse(`${standardId}-${level}`);
}

/** Courses grouped by standard, in catalogue order. */
export function pecbCoursesByStandard(): {
  standard: PecbStandard;
  courses: PecbCourse[];
}[] {
  return PECB_STANDARDS.map((standard) => ({
    standard,
    courses: PECB_COURSES.filter((item) => item.standardId === standard.id),
  }));
}

/** Standard number from free text, e.g. "ISO 9001:2015 Lead Auditor" -> "9001". */
function standardNumber(text: string): string | undefined {
  const order = ["42001", "13485", "17025", "27001", "22000", "14001", "45001", "9001"];
  return order.find((token) => text.includes(token));
}

/** PECB courses for the standard named in a legacy course title or code. */
export function pecbCoursesForStandard(text: string | null | undefined): PecbCourse[] {
  const token = standardNumber(text ?? "");
  if (!token) return [];
  return PECB_COURSES.filter((item) => item.standard.endsWith(token));
}

/** The PECB audit course a legacy "<standard> Lead Auditor" listing maps to. */
export function pecbLeadAuditorFor(text: string | null | undefined): PecbCourse | undefined {
  return pecbCoursesForStandard(text).find(
    (item) => item.level === "Lead Auditor" || item.level === "Lead Assessor",
  );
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
