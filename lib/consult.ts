// ---------------------------------------------------------------------------
// Consultation enquiry: fields and validation, shared by ConsultForm (client)
// and POST /api/consult (server). Must not import server-only modules.
// ---------------------------------------------------------------------------

import { MAX_EMAIL_LENGTH, isValidEmail } from "./validation";
import { isValidPhone } from "./pecb-enrol";

export const CONSULT_HONEYPOT_FIELD = "website_url_confirm";

export const CONSULT_LIMITS = {
  name: 120,
  company: 160,
  email: MAX_EMAIL_LENGTH,
  phone: 30,
  standard: 120,
  message: 5000,
} as const;

/** Dropdown groups. Values match `enquiryLabel` in lib/standards.ts. */
export const CONSULT_STANDARD_GROUPS: readonly {
  label: string | null;
  options: readonly string[];
}[] = [
  {
    label: "Management systems",
    options: [
      "ISO 9001: Quality Management",
      "ISO 14001: Environmental Management",
      "ISO 45001: Occupational Health & Safety",
      "ISO 22000: Food Safety",
    ],
  },
  {
    label: "Information security & data protection",
    options: [
      "ISO 27001: Information Security",
      "ISO 27701: Privacy Information Management",
      "PCI DSS: Payment Card Security",
    ],
  },
  { label: null, options: ["Multiple standards", "Not sure yet"] },
];

export type ConsultField = "name" | "company" | "email" | "phone" | "standard" | "message";

export const CONSULT_FIELD_ORDER: readonly ConsultField[] = [
  "name",
  "company",
  "email",
  "phone",
  "standard",
  "message",
];

export type ConsultEnquiry = Record<ConsultField, string>;
export type ConsultErrors = Partial<Record<ConsultField, string>>;

function text(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  return typeof value === "string" ? value.trim() : "";
}

export function isConsultHoneypotTripped(input: unknown): boolean {
  if (!input || typeof input !== "object") return false;
  const value = (input as Record<string, unknown>)[CONSULT_HONEYPOT_FIELD];
  return typeof value === "string" && value.trim() !== "";
}

export function validateConsult(
  input: unknown,
): { ok: true; data: ConsultEnquiry } | { ok: false; errors: ConsultErrors } {
  const body =
    input && typeof input === "object" && !Array.isArray(input)
      ? (input as Record<string, unknown>)
      : {};
  const errors: ConsultErrors = {};
  const data: ConsultEnquiry = {
    name: text(body, "name"),
    company: text(body, "company"),
    email: text(body, "email"),
    phone: text(body, "phone"),
    standard: text(body, "standard"),
    message: text(body, "message"),
  };

  if (!data.name) errors.name = "Enter your full name.";
  else if (data.name.length > CONSULT_LIMITS.name) errors.name = "Name is too long.";

  if (!data.company) errors.company = "Enter your company or organisation.";
  else if (data.company.length > CONSULT_LIMITS.company) {
    errors.company = "Company name is too long.";
  }

  if (!data.email) errors.email = "Enter your work email.";
  else if (!isValidEmail(data.email)) {
    errors.email = "Enter an email address like name@company.com.";
  }

  if (data.phone && (data.phone.length > CONSULT_LIMITS.phone || !isValidPhone(data.phone))) {
    errors.phone = "Enter a phone number with 7 to 15 digits, or leave it blank.";
  }

  if (!data.standard) errors.standard = "Choose a standard, or Not sure yet.";
  else if (data.standard.length > CONSULT_LIMITS.standard) {
    errors.standard = "Choose a standard from the list.";
  }

  if (!data.message) {
    errors.message = "Tell us briefly about your organisation and what you need.";
  } else if (data.message.length > CONSULT_LIMITS.message) {
    errors.message = `Keep the message to ${CONSULT_LIMITS.message.toLocaleString("en")} characters or fewer.`;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, data };
}
