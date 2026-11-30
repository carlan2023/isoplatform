// Reference, HubSpot fields and emails for a PECB enrolment request.
// Server-only: imports the Resend wrapper.

import { escapeHtml } from "./email";
import { hubSpotFields, splitPersonName, type HubSpotField } from "./hubspot-forms";
import { formatLabel, type PecbEnrolment } from "./pecb-enrol";
import { SITE_LEGAL_NAME, SITE_NAME, CONTACT } from "./site";

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generatePecbEnrolReference(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const bytes = new Uint8Array(4);
  globalThis.crypto.getRandomValues(bytes);
  const suffix = Array.from(bytes, (b) => REF_ALPHABET[b % REF_ALPHABET.length]).join("");
  return `NAM-PECB-${y}${m}${d}-${suffix}`;
}

function summaryLines(data: PecbEnrolment, reference: string): string[] {
  return [
    `Reference: ${reference}`,
    `PECB course: ${data.course.title}`,
    `Preferred format: ${formatLabel(data.format)}`,
    `Organisation: ${data.organisation}`,
    `Phone / WhatsApp: ${data.phone}`,
    `PECB course page: ${data.course.pecbUrl}`,
  ];
}

export function pecbEnrolHubSpotFields(
  data: PecbEnrolment,
  reference: string,
): HubSpotField[] {
  const { firstname, lastname } = splitPersonName(data.name);
  const lines = [
    "PECB enrolment request",
    ...summaryLines(data, reference),
    data.message ? `\nMessage:\n${data.message}` : "",
  ];
  return hubSpotFields({
    email: data.email,
    firstname,
    lastname,
    phone: data.phone,
    company: data.organisation,
    message: lines.filter(Boolean).join("\n"),
  });
}

const oneLine = (value: string) => value.replace(/[\r\n]+/g, " ");

export function buildPecbEnrolStaffEmail(data: PecbEnrolment, reference: string) {
  const rows: [string, string][] = [
    ["Reference", reference],
    ["Name", data.name],
    ["Email", data.email],
    ["Phone / WhatsApp", data.phone],
    ["Organisation", data.organisation],
    ["PECB course", data.course.title],
    ["Preferred format", formatLabel(data.format)],
  ];
  const tableRows = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding: 6px 0; font-weight: 600; color: #1e293b; width: 160px;">${escapeHtml(label)}</td><td>${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const message = data.message
    ? `<div style="background: #f8fafc; border-radius: 8px; padding: 16px; margin-top: 20px;"><p style="font-family: system-ui, sans-serif; font-size: 14px; color: #475569; margin: 0;"><strong>Message:</strong><br/>${escapeHtml(data.message).replace(/\n/g, "<br/>")}</p></div>`
    : "";

  return {
    subject: `PECB enrolment request: ${oneLine(data.course.title)} (${oneLine(data.name)})`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1e293b;">
        <div style="border-left: 4px solid #0d9488; padding-left: 20px; margin-bottom: 32px;">
          <h1 style="margin: 0; font-size: 22px;">PECB enrolment request</h1>
          <p style="margin: 8px 0 0; color: #64748b; font-family: system-ui, sans-serif;">${escapeHtml(SITE_LEGAL_NAME)}</p>
        </div>
        <table style="width: 100%; font-family: system-ui, sans-serif; font-size: 14px; color: #475569;">${tableRows}</table>
        ${message}
        <p style="font-family: system-ui, sans-serif; font-size: 13px; color: #64748b; margin-top: 20px;">
          PECB course page: <a href="${escapeHtml(data.course.pecbUrl)}" style="color: #0d9488;">${escapeHtml(data.course.pecbUrl)}</a>
        </p>
      </div>
    `,
    text: [
      "PECB enrolment request",
      "",
      ...rows.map(([label, value]) => `${label}: ${value}`),
      data.message ? `\nMessage:\n${data.message}` : "",
      "",
      `PECB course page: ${data.course.pecbUrl}`,
    ]
      .filter((line) => line !== "")
      .join("\n"),
  };
}

export function buildPecbEnrolApplicantEmail(data: PecbEnrolment, reference: string) {
  const name = escapeHtml(data.name);
  const course = escapeHtml(data.course.title);
  return {
    subject: `We received your PECB enrolment request: ${oneLine(data.course.title)}`,
    html: `
      <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 40px 20px; color: #1e293b;">
        <div style="border-left: 4px solid #0d9488; padding-left: 20px; margin-bottom: 32px;">
          <h1 style="margin: 0; font-size: 22px;">Thank you, ${name}</h1>
          <p style="margin: 8px 0 0; color: #64748b; font-family: system-ui, sans-serif;">${escapeHtml(SITE_LEGAL_NAME)}</p>
        </div>
        <p style="font-family: system-ui, sans-serif; color: #475569;">
          We have received your enrolment request for <strong>${course}</strong>
          (${escapeHtml(formatLabel(data.format))}). Your reference is <strong>${escapeHtml(reference)}</strong>.
        </p>
        <p style="font-family: system-ui, sans-serif; color: #475569;">
          Our team will contact you to confirm the next dates, the format and a quote.
          You can also reach us on WhatsApp at
          <a href="${CONTACT.whatsapp}" style="color: #0d9488;">${escapeHtml(CONTACT.phoneDisplay)}</a>.
        </p>
        <p style="font-family: system-ui, sans-serif; color: #475569;">
          Best regards,<br/>
          <strong>${escapeHtml(SITE_LEGAL_NAME)}</strong><br/>
          ${escapeHtml(SITE_NAME)}, PECB training partner
        </p>
      </div>
    `,
    text: [
      `Thank you, ${data.name}.`,
      "",
      `We have received your enrolment request for ${data.course.title} (${formatLabel(data.format)}). Your reference is ${reference}.`,
      "Our team will contact you to confirm the next dates, the format and a quote.",
      `WhatsApp: ${CONTACT.phoneDisplay}`,
      "",
      SITE_LEGAL_NAME,
      `${SITE_NAME}, PECB training partner`,
    ].join("\n"),
  };
}
