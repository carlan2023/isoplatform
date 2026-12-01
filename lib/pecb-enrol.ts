// ---------------------------------------------------------------------------
// PECB "Get enrolled" request: fields and validation.
//
// Shared by the form (client) and POST /api/pecb-enrol (server), so this file
// must not import server-only modules. Emails and HubSpot fields live in
// lib/pecb-enrol-messages.ts.
// ---------------------------------------------------------------------------

import {
  PECB_LEVEL_BLURB,
  PECB_LEVEL_ORDER,
  PECB_STANDARDS,
  findPecbCourse,
  getPecbCourse,
  getPecbStandard,
  pecbCoursesFor,
  pecbLevelSlug,
  type PecbCourse,
  type PecbCourseLevel,
} from "./pecb-courses";
import { MAX_EMAIL_LENGTH, isValidEmail } from "./validation";

export const PECB_ENROL_HONEYPOT_FIELD = "website_url_confirm";

export const PECB_OTHER_STANDARD = "other";
export const PECB_LEVEL_NOT_SURE = "not-sure";

export const PECB_FORMATS = [
  {
    value: "online-live",
    label: "Online (live)",
    description: "Live sessions you join online",
  },
  {
    value: "on-site",
    label: "On-site",
    description: "Face-to-face, in person",
  },
] as const;

export type PecbFormat = (typeof PECB_FORMATS)[number]["value"];

export const PECB_ENROL_LIMITS = {
  name: 120,
  email: MAX_EMAIL_LENGTH,
  phone: 30,
  organisation: 160,
  otherStandard: 120,
  message: 2000,
} as const;

export type PecbOption = { value: string; label: string; hint?: string };

/** Standard dropdown: the PECB standards, then Other. */
export const PECB_STANDARD_OPTIONS: readonly PecbOption[] = [
  ...PECB_STANDARDS.map((item) => ({
    value: item.id,
    label: item.standard,
    hint: item.topic,
  })),
  { value: PECB_OTHER_STANDARD, label: "Other standard" },
];

const NOT_SURE_OPTION: PecbOption = {
  value: PECB_LEVEL_NOT_SURE,
  label: "Not sure yet",
  hint: "We will advise",
};

const levelOption = (level: PecbCourseLevel): PecbOption => ({
  value: pecbLevelSlug(level),
  label: level,
  hint: PECB_LEVEL_BLURB[level],
});

const GENERIC_LEVELS: readonly PecbCourseLevel[] = [
  "Foundation",
  "Lead Implementer",
  "Lead Auditor",
];

/**
 * Levels offered for a standard: the PECB courses that exist for it, in
 * level order, plus "Not sure yet". Empty until a standard is chosen.
 */
export function pecbLevelOptions(standard: string): PecbOption[] {
  if (standard === PECB_OTHER_STANDARD) {
    return [...GENERIC_LEVELS.map(levelOption), NOT_SURE_OPTION];
  }
  if (!getPecbStandard(standard)) return [];
  return [
    ...pecbCoursesFor(standard).map((item) => levelOption(item.level)),
    NOT_SURE_OPTION,
  ];
}

export function pecbLevelLabel(level: string): string {
  if (level === PECB_LEVEL_NOT_SURE) return NOT_SURE_OPTION.label;
  return PECB_LEVEL_ORDER.find((item) => pecbLevelSlug(item) === level) ?? level;
}

/** Standard and level to preselect for a course slug, e.g. from a card. */
export function pecbSelectionFor(
  slug: unknown,
): { standard: string; level: string } | undefined {
  const course = getPecbCourse(slug);
  return course
    ? { standard: course.standardId, level: pecbLevelSlug(course.level) }
    : undefined;
}

export type PecbEnrolment = {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  /** Standard id, or PECB_OTHER_STANDARD. */
  standard: string;
  /** Display name, e.g. "ISO 9001" or the text typed for Other. */
  standardLabel: string;
  /** Level slug, or PECB_LEVEL_NOT_SURE. */
  level: string;
  levelLabel: string;
  /** The matching PECB course, when the standard and level name one. */
  course: PecbCourse | null;
  format: PecbFormat;
  message: string;
};

export type PecbEnrolField =
  | "name"
  | "email"
  | "phone"
  | "organisation"
  | "standard"
  | "otherStandard"
  | "level"
  | "format"
  | "message";

export const PECB_ENROL_FIELD_ORDER: readonly PecbEnrolField[] = [
  "name",
  "email",
  "phone",
  "organisation",
  "standard",
  "otherStandard",
  "level",
  "format",
  "message",
];

export type PecbEnrolErrors = Partial<Record<PecbEnrolField, string>>;

export type PecbEnrolValidation =
  | { ok: true; data: PecbEnrolment }
  | { ok: false; errors: PecbEnrolErrors };

/** Digits with an optional leading +, and spaces, dashes, dots or brackets. */
export function isValidPhone(value: string): boolean {
  if (!/^\+?[\d\s\-().]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function formatLabel(format: PecbFormat): string {
  return PECB_FORMATS.find((item) => item.value === format)?.label ?? format;
}

/** One-line description of what was asked for, e.g. "ISO 9001 Lead Auditor". */
export function pecbRequestTitle(
  data: Pick<PecbEnrolment, "course" | "standardLabel" | "level" | "levelLabel">,
): string {
  if (data.course) return data.course.title;
  if (data.level === PECB_LEVEL_NOT_SURE) {
    return `${data.standardLabel} (level not decided)`;
  }
  return `${data.standardLabel} ${data.levelLabel}`;
}

function text(input: Record<string, unknown>, key: string): string {
  const value = input[key];
  return typeof value === "string" ? value.trim() : "";
}

export function isPecbEnrolHoneypotTripped(input: unknown): boolean {
  if (!input || typeof input !== "object") return false;
  const value = (input as Record<string, unknown>)[PECB_ENROL_HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}

export function validatePecbEnrolment(input: unknown): PecbEnrolValidation {
  const body =
    input && typeof input === "object" && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {};
  const errors: PecbEnrolErrors = {};

  const name = text(body, "name");
  if (!name) errors.name = "Enter your full name.";
  else if (name.length > PECB_ENROL_LIMITS.name) errors.name = "Name is too long.";

  const email = text(body, "email");
  if (!email) errors.email = "Enter your email address.";
  else if (!isValidEmail(email)) {
    errors.email = "Enter an email address like name@example.com.";
  }

  const phone = text(body, "phone");
  if (!phone) errors.phone = "Enter a phone or WhatsApp number.";
  else if (phone.length > PECB_ENROL_LIMITS.phone || !isValidPhone(phone)) {
    errors.phone = "Enter a phone number with 7 to 15 digits, e.g. +256 707 068533.";
  }

  const organisation = text(body, "organisation");
  if (!organisation) {
    errors.organisation = "Enter your organisation, or write Individual.";
  } else if (organisation.length > PECB_ENROL_LIMITS.organisation) {
    errors.organisation = "Organisation name is too long.";
  }

  // Older links and clients send a course slug only.
  const fromSlug = pecbSelectionFor(body.course);
  const standard = text(body, "standard") || fromSlug?.standard || "";
  const level = text(body, "level") || fromSlug?.level || "";

  const known = getPecbStandard(standard);
  const isOther = standard === PECB_OTHER_STANDARD;
  let standardLabel = known?.standard ?? "";
  if (!known && !isOther) {
    errors.standard = "Choose the ISO standard you want training in.";
  }

  if (isOther) {
    const other = text(body, "otherStandard");
    if (!other) errors.otherStandard = "Tell us which standard, e.g. ISO 50001.";
    else if (other.length > PECB_ENROL_LIMITS.otherStandard) {
      errors.otherStandard = "Standard name is too long.";
    }
    standardLabel = other;
  }

  const levels = pecbLevelOptions(standard);
  if (levels.length > 0) {
    if (!level) errors.level = "Choose a course level, or Not sure yet.";
    else if (!levels.some((item) => item.value === level)) {
      errors.level = "Choose one of the levels offered for this standard.";
    }
  }

  const formatValue = text(body, "format");
  const format = PECB_FORMATS.find((item) => item.value === formatValue)?.value;
  if (!format) errors.format = "Choose online (live) or on-site.";

  const message = text(body, "message");
  if (message.length > PECB_ENROL_LIMITS.message) {
    errors.message = `Keep the message to ${PECB_ENROL_LIMITS.message.toLocaleString("en")} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0 || !format) return { ok: false, errors };

  const course = known ? (findPecbCourse(standard, level) ?? null) : null;
  return {
    ok: true,
    data: {
      name,
      email,
      phone,
      organisation,
      standard,
      standardLabel,
      level,
      levelLabel: pecbLevelLabel(level),
      course,
      format,
      message,
    },
  };
}
