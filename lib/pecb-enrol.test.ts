import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SendResendEmailParams } from "./email";
import type { HubSpotSubmitResult } from "./hubspot-forms";
import {
  PECB_ENROL_HONEYPOT_FIELD,
  PECB_STANDARD_OPTIONS,
  isPecbEnrolHoneypotTripped,
  isValidPhone,
  pecbLevelOptions,
  pecbRequestTitle,
  pecbSelectionFor,
  validatePecbEnrolment,
  type PecbEnrolment,
} from "./pecb-enrol";
import { PECB_COURSES } from "./pecb-courses";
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
  standard: "iso-9001",
  level: "lead-auditor",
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
    expect(data.course?.title).toBe("ISO 9001 Lead Auditor");
    expect(data.standardLabel).toBe("ISO 9001");
    expect(data.levelLabel).toBe("Lead Auditor");
    expect(data.format).toBe("online-live");
    expect(data.message).toBe("");
  });

  it("requires every field except the message", () => {
    const result = validatePecbEnrolment({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ["email", "format", "name", "organisation", "phone", "standard"].sort(),
    );
  });

  it("rejects unknown standards, formats and bad contact details", () => {
    const result = validatePecbEnrolment({
      ...VALID,
      standard: "iso-9001-2015",
      format: "classroom",
      email: "jane@",
      phone: "call me",
    });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.standard).toBeDefined();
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

  it("only accepts levels PECB offers for the chosen standard", () => {
    const result = validatePecbEnrolment({
      ...VALID,
      standard: "iso-iec-17025",
      level: "lead-auditor",
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.level).toBeDefined();
    expect(
      enrolment({ standard: "iso-iec-17025", level: "lead-assessor" }).course?.title,
    ).toBe("ISO/IEC 17025 Lead Assessor");
  });

  it("requires a level once a standard is chosen", () => {
    const result = validatePecbEnrolment({ ...VALID, level: "" });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(Object.keys(result.errors)).toEqual(["level"]);
  });

  it("accepts Not sure yet as a level", () => {
    const data = enrolment({ level: "not-sure" });
    expect(data.course).toBeNull();
    expect(pecbRequestTitle(data)).toBe("ISO 9001 (level not decided)");
  });

  it("asks which standard when Other is chosen", () => {
    const missing = validatePecbEnrolment({ ...VALID, standard: "other" });
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.errors.otherStandard).toBeDefined();

    const data = enrolment({ standard: "other", otherStandard: "ISO 50001", level: "lead-implementer" });
    expect(data.course).toBeNull();
    expect(data.standardLabel).toBe("ISO 50001");
    expect(pecbRequestTitle(data)).toBe("ISO 50001 Lead Implementer");
  });

  it("still accepts a course slug from older links", () => {
    const data = enrolment({ standard: "", level: "", course: "iso-14001-foundation" });
    expect(data.course?.slug).toBe("iso-14001-foundation");
  });
});

describe("standard and level options", () => {
  it("lists the PECB standards, then Other", () => {
    expect(PECB_STANDARD_OPTIONS.map((item) => item.label)).toEqual([
      "ISO 9001",
      "ISO 14001",
      "ISO 45001",
      "ISO 22000",
      "ISO/IEC 27001",
      "ISO/IEC 42001",
      "ISO 13485",
      "ISO/IEC 17025",
      "ISO 22301",
      "ISO 31000",
      "ISO/TS 31050",
      "ISO 37001",
      "ISO 18788",
      "ISO 21502",
      "ISO/IEC 20000",
      "ISO/IEC 27701",
      "Other standard",
    ]);
  });

  it("filters levels by standard", () => {
    expect(pecbLevelOptions("")).toEqual([]);
    expect(pecbLevelOptions("iso-9001").map((item) => item.label)).toEqual([
      "Foundation",
      "Transition",
      "Lead Implementer",
      "Lead Auditor",
      "Not sure yet",
    ]);
    expect(pecbLevelOptions("iso-iec-17025").map((item) => item.label)).toEqual([
      "Foundation",
      "Lead Implementer",
      "Lead Assessor",
      "Not sure yet",
    ]);
    expect(pecbLevelOptions("iso-31000").map((item) => item.label)).toEqual([
      "Foundation",
      "Risk Manager",
      "Lead Risk Manager",
      "Not sure yet",
    ]);
    expect(pecbLevelOptions("iso-21502").map((item) => item.label)).toEqual([
      "Lead Project Manager",
      "Not sure yet",
    ]);
    expect(pecbLevelOptions("other").map((item) => item.value)).toEqual([
      "foundation",
      "lead-implementer",
      "lead-auditor",
      "not-sure",
    ]);
  });

  it("maps a course slug to its standard and level for preselection", () => {
    expect(pecbSelectionFor("iso-iec-27001-lead-implementer")).toEqual({
      standard: "iso-iec-27001",
      level: "lead-implementer",
    });
    expect(pecbSelectionFor("nope")).toBeUndefined();
  });

  it("prefills and accepts every course from its ?course= slug", () => {
    for (const course of PECB_COURSES) {
      const selection = pecbSelectionFor(course.slug);
      expect(selection, course.slug).toBeDefined();
      expect(PECB_STANDARD_OPTIONS.map((item) => item.value)).toContain(selection!.standard);
      expect(pecbLevelOptions(selection!.standard).map((item) => item.value)).toContain(
        selection!.level,
      );
      const data = enrolment(selection);
      expect(data.course?.slug, course.slug).toBe(course.slug);
      expect(pecbRequestTitle(data)).toBe(course.title);
      expect(enrolment({ standard: "", level: "", course: course.slug }).course?.slug).toBe(
        course.slug,
      );
    }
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
    expect(fields.message).toContain("Standard: ISO 9001");
    expect(fields.message).toContain("Course level: Lead Auditor");
    expect(fields.message).toContain("Online (live)");
    expect(fields.message).toContain("iso-9001/iso-9001-lead-auditor");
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
