import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CONSULT_HONEYPOT_FIELD,
  CONSULT_STANDARD_GROUPS,
  isConsultHoneypotTripped,
  validateConsult,
} from "./consult";
import { STANDARDS } from "./standards";

const VALID = {
  name: "Jane Akello",
  company: "Acme Uganda Ltd",
  email: "jane@acme.co.ug",
  phone: "",
  standard: "ISO 9001: Quality Management",
  message: "We want ISO 9001 by next year.",
};

describe("validateConsult", () => {
  it("accepts a complete enquiry with no phone", () => {
    const result = validateConsult(VALID);
    expect(result.ok).toBe(true);
  });

  it("reports each missing required field", () => {
    const result = validateConsult({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ["company", "email", "message", "name", "standard"].sort(),
    );
  });

  it("checks the email and an optional phone", () => {
    const result = validateConsult({ ...VALID, email: "jane@", phone: "abc" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.email).toBeDefined();
    expect(result.errors.phone).toBeDefined();
  });

  it("trips the honeypot only when filled", () => {
    expect(isConsultHoneypotTripped(VALID)).toBe(false);
    expect(isConsultHoneypotTripped({ ...VALID, [CONSULT_HONEYPOT_FIELD]: "x" })).toBe(true);
  });
});

describe("consultation form options", () => {
  it("offers every certification page's enquiry label so it can be preselected", () => {
    const options = CONSULT_STANDARD_GROUPS.flatMap((group) => group.options);
    for (const standard of Object.values(STANDARDS)) {
      expect(options, standard.code).toContain(standard.enquiryLabel);
    }
    expect(options.join("\n")).not.toContain("\u2014");
  });

  it("spam-protects /api/consult like /api/apply", () => {
    const route = readFileSync("app/api/consult/route.ts", "utf8");
    expect(route).toContain("isConsultHoneypotTripped");
    expect(route).toContain("limiter.limited(clientIp(req))");
    expect(route).toContain("fieldErrors");
  });
});
