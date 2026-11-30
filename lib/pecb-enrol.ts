// ---------------------------------------------------------------------------
// PECB "Get enrolled" request: fields and validation.
//
// Shared by the form (client) and POST /api/pecb-enrol (server), so this file
// must not import server-only modules. Emails and HubSpot fields live in
// lib/pecb-enrol-messages.ts.
// ---------------------------------------------------------------------------

import { getPecbCourse, type PecbCourse } from "./pecb-courses";
import { MAX_EMAIL_LENGTH, isValidEmail } from "./validation";

export const PECB_ENROL_HONEYPOT_FIELD = "website_url_confirm";

export const PECB_FORMATS = [
  { value: "online-live", label: "Online (live)" },
  { value: "on-site", label: "On-site" },
] as const;

export type PecbFormat = (typeof PECB_FORMATS)[number]["value"];

export const PECB_ENROL_LIMITS = {
  name: 120,
  email: MAX_EMAIL_LENGTH,
  phone: 30,
  organisation: 160,
  message: 2000,
} as const;

export type PecbEnrolment = {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  course: PecbCourse;
  format: PecbFormat;
  message: string;
};

export type PecbEnrolField =
  | "name"
  | "email"
  | "phone"
  | "organisation"
  | "course"
  | "format"
  | "message";

export type PecbEnrolValidation =
  | { ok: true; data: PecbEnrolment }
  | { ok: false; errors: Partial<Record<PecbEnrolField, string>> };

/** Digits with an optional leading +, and spaces, dashes, dots or brackets. */
export function isValidPhone(value: string): boolean {
  if (!/^\+?[\d\s\-().]+$/.test(value)) return false;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function formatLabel(format: PecbFormat): string {
  return PECB_FORMATS.find((item) => item.value === format)?.label ?? format;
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
  const errors: Partial<Record<PecbEnrolField, string>> = {};

  const name = text(body, "name");
  if (!name) errors.name = "Enter your full name.";
  else if (name.length > PECB_ENROL_LIMITS.name) errors.name = "Name is too long.";

  const email = text(body, "email");
  if (!email) errors.email = "Enter your email address.";
  else if (!isValidEmail(email)) errors.email = "Enter a valid email address.";

  const phone = text(body, "phone");
  if (!phone) errors.phone = "Enter a phone or WhatsApp number.";
  else if (phone.length > PECB_ENROL_LIMITS.phone || !isValidPhone(phone)) {
    errors.phone = "Enter a valid phone or WhatsApp number, e.g. +256 707 068533.";
  }

  const organisation = text(body, "organisation");
  if (!organisation) errors.organisation = "Enter your organisation, or Individual.";
  else if (organisation.length > PECB_ENROL_LIMITS.organisation) {
    errors.organisation = "Organisation name is too long.";
  }

  const course = getPecbCourse(body.course);
  if (!course) errors.course = "Choose a course from the list.";

  const formatValue = text(body, "format");
  const format = PECB_FORMATS.find((item) => item.value === formatValue)?.value;
  if (!format) errors.format = "Choose online (live) or on-site.";

  const message = text(body, "message");
  if (message.length > PECB_ENROL_LIMITS.message) {
    errors.message = `Message must be ${PECB_ENROL_LIMITS.message.toLocaleString()} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0 || !course || !format) {
    return { ok: false, errors };
  }
  return {
    ok: true,
    data: { name, email, phone, organisation, course, format, message },
  };
}
