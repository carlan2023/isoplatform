import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SendResendEmailParams } from "./email";
import type { HubSpotSubmitResult } from "./hubspot-forms";
import {
  PECB_ENROL_HONEYPOT_FIELD,
  isPecbEnrolHoneypotTripped,
  isValidPhone,
  validatePecbEnrolment,
  type PecbEnrolment,
} from "./pecb-enrol";
import { deliverPecbEnrolment } from "./pecb-enrol-delivery";
import {
  buildPecbEnrolApplicantEmail,
  buildPecbEnrolStaffEmail,
  generatePecbEnrolReference,
  pecbEnrolHubSpotFields,
} from "./pecb-enrol-messages";

const VALID = {
  name: "Jane Akello",
  email: "jane@example.com",
  phone: "+256 707 068533",
  organisation: "Acme Uganda Ltd",
  course: "iso-9001-lead-auditor",
  format: "online-live",
  message: "Interested in the next intake.",
};

function enrolment(overrides: Record<string, unknown> = {}): PecbEnrolment {
  const result = validatePecbEnrolment({ ...VALID, ...overrides });
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.data;
}

describe("validatePecbEnrolment", () => {
  it("accepts a complete request and trims values", () => {
    const data = enrolment({ name: "  Jane Akello  ", message: "" });
    expect(data.name).toBe("Jane Akello");
    expect(data.course.title).toBe("ISO 9001 Lead Auditor");
    expect(data.format).toBe("online-live");
    expect(data.message).toBe("");
  });

  it("requires every field except the message", () => {
    const result = validatePecbEnrolment({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ["course", "email", "format", "name", "organisation", "phone"].sort(),
    );
  });

  it("rejects unknown courses, formats and bad contact details", () => {
    const result = validatePecbEnrolment({
      ...VALID,
      course: "iso-9001-lead-auditor-2015",
      format: "classroom",
      email: "jane@",
      phone: "call me",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.course).toBeDefined();
    expect(result.errors.format).toBeDefined();
    expect(result.errors.email).toBeDefined();
    expect(result.errors.phone).toBeDefined();
  });

  it("limits the message length", () => {
    const result = validatePecbEnrolment({ ...VALID, message: "x".repeat(2001) });
    expect(result.ok).toBe(false);
  });

  it("accepts on-site as a format", () => {
    expect(enrolment({ format: "on-site" }).format).toBe("on-site");
  });
});

describe("phone and honeypot checks", () => {
  it("accepts common phone formats", () => {
    expect(isValidPhone("+256 707 068533")).toBe(true);
    expect(isValidPhone("0707-068-533")).toBe(true);
    expect(isValidPhone("(0414) 123456")).toBe(true);
    expect(isValidPhone("12345")).toBe(false);
    expect(isValidPhone("+256 707 068533 ext")).toBe(false);
  });

  it("trips only when the hidden field has a value", () => {
    expect(isPecbEnrolHoneypotTripped({ ...VALID })).toBe(false);
    expect(isPecbEnrolHoneypotTripped({ ...VALID, [PECB_ENROL_HONEYPOT_FIELD]: " " })).toBe(
      false,
    );
    expect(
      isPecbEnrolHoneypotTripped({ ...VALID, [PECB_ENROL_HONEYPOT_FIELD]: "http://spam" }),
    ).toBe(true);
  });
});

describe("PECB enrolment messages", () => {
  const ref = "NAM-PECB-20261130-ABCD";

  it("generates a dated reference", () => {
    expect(generatePecbEnrolReference(new Date("2026-11-30T10:00:00Z"))).toMatch(
      /^NAM-PECB-20261130-[A-Z2-9]{4}$/,
    );
  });

  it("sends course, format and organisation to HubSpot", () => {
    const fields = Object.fromEntries(
      pecbEnrolHubSpotFields(enrolment(), ref).map((f) => [f.name, f.value]),
    );
    expect(fields.email).toBe("jane@example.com");
    expect(fields.firstname).toBe("Jane");
    expect(fields.lastname).toBe("Akello");
    expect(fields.company).toBe("Acme Uganda Ltd");
    expect(fields.message).toContain("ISO 9001 Lead Auditor");
    expect(fields.message).toContain("Online (live)");
    expect(fields.message).toContain(ref);
  });

  it("escapes user input in the staff email", () => {
    const email = buildPecbEnrolStaffEmail(enrolment({ name: "<b>Jane</b> Akello" }), ref);
    expect(email.html).not.toContain("<b>Jane</b>");
    expect(email.html).toContain("&lt;b&gt;");
    expect(email.subject).toContain("ISO 9001 Lead Auditor");
  });

  it("keeps the learner confirmation factual and on brand", () => {
    const email = buildPecbEnrolApplicantEmail(enrolment(), ref);
    const all = `${email.subject}\n${email.html}\n${email.text}`;
    expect(all).toContain("NAM QMS");
    expect(all).toContain(ref);
    expect(all).not.toMatch(/\u2014|IRCA|Exemplar|IQS|UGX|(^|[^N])AM QMS/);
  });
});

describe("deliverPecbEnrolment", () => {
  const ref = "NAM-PECB-20261130-ABCD";
  const ok = async () => ({ ok: true as const, id: "email_1" });
  const fail = async () => ({ ok: false as const, error: "down" });
  const hubOk = async (): Promise<HubSpotSubmitResult> => ({ ok: true, attempts: 1 });
  const hubFail = async (): Promise<HubSpotSubmitResult> => ({
    ok: false,
    status: 500,
    reason: "down",
  });

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
    vi.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("emails staff, submits to HubSpot and confirms to the learner", async () => {
    const sent: SendResendEmailParams[] = [];
    const result = await deliverPecbEnrolment(enrolment(), ref, {}, {
      sendEmail: async (params) => {
        sent.push(params);
        return ok();
      },
      submitHubSpot: hubOk,
    });
    expect(result).toEqual({
      delivered: true,
      staffEmailSent: true,
      hubSpotSubmitted: true,
      confirmationSent: true,
    });
    expect(sent).toHaveLength(2);
    expect(sent[0].replyTo).toBe("jane@example.com");
    expect(sent[1].to).toBe("jane@example.com");
  });

  it("counts as delivered when only HubSpot succeeds", async () => {
    let calls = 0;
    const result = await deliverPecbEnrolment(enrolment(), ref, {}, {
      sendEmail: async () => (calls++ === 0 ? fail() : ok()),
      submitHubSpot: hubOk,
    });
    expect(result.delivered).toBe(true);
    expect(result.staffEmailSent).toBe(false);
    expect(result.hubSpotSubmitted).toBe(true);
  });

  it("counts as delivered when only the staff email succeeds", async () => {
    const result = await deliverPecbEnrolment(enrolment(), ref, {}, {
      sendEmail: ok,
      submitHubSpot: async () => {
        throw new Error("network");
      },
    });
    expect(result.delivered).toBe(true);
    expect(result.hubSpotSubmitted).toBe(false);
  });

  it("fails, without confirming to the learner, when both channels fail", async () => {
    const sendEmail = vi.fn(fail);
    const result = await deliverPecbEnrolment(enrolment(), ref, {}, {
      sendEmail,
      submitHubSpot: hubFail,
    });
    expect(result.delivered).toBe(false);
    expect(result.confirmationSent).toBe(false);
    expect(sendEmail).toHaveBeenCalledTimes(1);
  });

  it("still delivers when the learner confirmation fails", async () => {
    let calls = 0;
    const result = await deliverPecbEnrolment(enrolment(), ref, {}, {
      sendEmail: async () => (calls++ === 0 ? ok() : fail()),
      submitHubSpot: hubOk,
    });
    expect(result.delivered).toBe(true);
    expect(result.confirmationSent).toBe(false);
  });
});
