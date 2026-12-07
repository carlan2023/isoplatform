import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  PECB_BROCHURES_PATH,
  PECB_COURSES,
  PECB_COURSES_WITH_BROCHURES,
  PECB_LEAD_AUDITOR_COURSES,
  PECB_COURSES_HREF,
  PECB_FEATURED_COURSES,
  PECB_INDIVIDUALS_URL,
  PECB_STANDARDS,
  getPecbCourse,
  pecbBrochureLabel,
  pecbCourseJsonLd,
  pecbCoursesFor,
  pecbCourseListJsonLd,
  pecbCoursesByStandard,
  pecbCoursesForStandard,
  pecbEnrolHref,
  pecbLeadAuditorFor,
} from "./pecb-courses";

describe("PECB course list", () => {
  it("offers the three ISO 9001 courses first", () => {
    expect(PECB_FEATURED_COURSES.map((c) => c.title)).toEqual([
      "ISO 9001 Lead Auditor",
      "ISO 9001 Lead Implementer",
      "ISO 9001 Foundation",
    ]);
    expect(PECB_COURSES.slice(0, 3)).toEqual(PECB_FEATURED_COURSES);
  });

  it("links every course to its page on pecb.com", () => {
    expect(PECB_INDIVIDUALS_URL).toBe(
      "https://pecb.com/en/education-and-certification-for-individuals",
    );
    const verifiedElsewhere: Record<string, string> = {
      "iso-37001-transition": `${PECB_INDIVIDUALS_URL}/iso-37001/iso-37001-2025-transition`,
      "iso-ts-31050-emerging-risks-manager": `${PECB_INDIVIDUALS_URL}/iso-ts-31050-training-courses/certified-iso-ts-31050-emerging-risks-manager`,
    };
    for (const course of PECB_COURSES) {
      if (verifiedElsewhere[course.slug]) {
        expect(course.pecbUrl).toBe(verifiedElsewhere[course.slug]);
        continue;
      }
      expect(course.pecbUrl).toMatch(
        /^https:\/\/pecb\.com\/en\/education-and-certification-for-individuals\/iso-(iec-)?\d+\/iso-(iec-)?\d+-[a-z-]+$/,
      );
      expect(course.pecbUrl.endsWith(`/${course.standardId}/${course.slug}`)).toBe(true);
    }
    expect(getPecbCourse("iso-9001-lead-auditor")?.pecbUrl).toBe(
      "https://pecb.com/en/education-and-certification-for-individuals/iso-9001/iso-9001-lead-auditor",
    );
  });

  it("has unique slugs and no dates, durations, fees or accreditation claims", () => {
    expect(new Set(PECB_COURSES.map((c) => c.slug)).size).toBe(PECB_COURSES.length);
    const text = PECB_COURSES.map((c) => `${c.title} ${c.summary}`).join("\n");
    expect(text).not.toMatch(/UGX|USD|\$|\bdays?\b|\bhours?\b|IRCA|Exemplar|IQS|\u2014|\bfree\b/i);
    // Edition years in a standard's name (ISO 9001:2026) are not dates.
    expect(text.replace(/:(19|20)\d{2}\b/g, "")).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it("covers every standard with the real PECB level names", () => {
    const levels = Object.fromEntries(
      PECB_STANDARDS.map((standard) => [
        standard.standard,
        pecbCoursesFor(standard.id).map((item) => item.level),
      ]),
    );
    const management = ["Foundation", "Lead Implementer", "Lead Auditor"];
    expect(levels).toEqual({
      "ISO 9001": ["Foundation", "Transition", "Lead Implementer", "Lead Auditor"],
      "ISO 14001": management,
      "ISO 45001": management,
      "ISO 22000": management,
      "ISO/IEC 27001": ["Foundation", "Transition", "Lead Implementer", "Lead Auditor"],
      "ISO/IEC 42001": management,
      "ISO 13485": management,
      "ISO/IEC 17025": ["Foundation", "Lead Implementer", "Lead Assessor"],
      "ISO 22301": management,
      "ISO 31000": ["Foundation", "Risk Manager", "Lead Risk Manager"],
      "ISO/TS 31050": ["Emerging Risks Manager"],
      "ISO 37001": ["Foundation", "Transition", "Lead Implementer"],
      "ISO 18788": management,
      "ISO 21502": ["Lead Project Manager"],
      "ISO/IEC 20000": ["Lead Implementer", "Lead Auditor"],
      "ISO/IEC 27701": ["Lead Implementer", "Lead Auditor"],
    });
    for (const standard of PECB_STANDARDS) {
      expect(standard.pecbUrl).toBe(
        standard.id === "iso-ts-31050"
          ? `${PECB_INDIVIDUALS_URL}/iso-ts-31050-training-courses`
          : `${PECB_INDIVIDUALS_URL}/${standard.id}`,
      );
    }
    expect(PECB_COURSES).toHaveLength(44);
    expect(getPecbCourse("iso-iec-17025-lead-auditor")).toBeUndefined();
    expect(getPecbCourse("iso-31000-lead-auditor")).toBeUndefined();
    expect(getPecbCourse("iso-9001-transition")?.title).toBe("ISO 9001:2026 Transition");
    expect(getPecbCourse("iso-iec-27001-transition")?.title).toBe(
      "ISO/IEC 27001:2022 Transition",
    );
    expect(getPecbCourse("iso-37001-transition")?.title).toBe("ISO 37001:2025 Transition");
  });

  it("gives every course its own page under the PECB training path", () => {
    for (const course of PECB_COURSES) {
      expect(course.path).toBe(`/pecb-training-uganda/${course.slug}`);
    }
    expect(PECB_BROCHURES_PATH).toBe("/pecb-training-uganda/brochures");
    expect(PECB_COURSES.some((c) => c.slug === "brochures")).toBe(false);
  });

  it("groups courses by standard in list order", () => {
    const groups = pecbCoursesByStandard();
    expect(groups[0].standard.standard).toBe("ISO 9001");
    expect(groups.flatMap((g) => g.courses)).toHaveLength(PECB_COURSES.length);
  });

  it("matches courses from free-text standard names", () => {
    expect(pecbLeadAuditorFor("ISO 9001:2015 Lead Auditor")?.slug).toBe(
      "iso-9001-lead-auditor",
    );
    expect(pecbLeadAuditorFor("ISO/IEC 27001:2022")?.slug).toBe(
      "iso-iec-27001-lead-auditor",
    );
    expect(pecbCoursesForStandard("ISO 14001").map((c) => c.level)).toEqual([
      "Lead Auditor",
      "Lead Implementer",
      "Foundation",
    ]);
    expect(pecbLeadAuditorFor("ISO/IEC 17025:2017")?.slug).toBe(
      "iso-iec-17025-lead-assessor",
    );
    expect(pecbCoursesForStandard("ISO 22301:2019").map((c) => c.standard)).toEqual([
      "ISO 22301",
      "ISO 22301",
      "ISO 22301",
    ]);
    expect(pecbLeadAuditorFor("ISO/IEC 27701 Lead Auditor")?.slug).toBe(
      "iso-iec-27701-lead-auditor",
    );
    expect(pecbCoursesForStandard("PCI DSS")).toEqual([]);
    expect(pecbLeadAuditorFor(null)).toBeUndefined();
  });

  it("builds enrol links that preselect the course", () => {
    expect(pecbEnrolHref("iso-9001-foundation")).toBe(
      "/pecb-training-uganda?course=iso-9001-foundation#get-enrolled",
    );
    expect(pecbEnrolHref()).toBe("/pecb-training-uganda#get-enrolled");
    expect(PECB_COURSES_HREF).toBe("/pecb-training-uganda#courses");
  });

  it("publishes course structured data without prices", () => {
    const ld = pecbCourseListJsonLd();
    expect(ld.itemListElement).toHaveLength(PECB_COURSES.length);
    expect(ld.itemListElement[0].item.url).toBe(
      "https://www.amqualitysystems.com/pecb-training-uganda/iso-9001-lead-auditor",
    );
    const json = JSON.stringify(ld);
    expect(json).not.toMatch(/offers|price|UGX/i);
    expect(json).not.toContain("#courses");
    expect(json).toContain("NAM QMS");
    expect(ld.itemListElement[0].item.isBasedOn).toBe(PECB_COURSES[0].pecbUrl);
    expect(ld.itemListElement[0].item).not.toHaveProperty("sameAs");
  });

  it("publishes per-course structured data with brochure facts", () => {
    const ld = pecbCourseJsonLd(getPecbCourse("iso-9001-lead-auditor")!);
    expect(ld["@type"]).toBe("Course");
    expect(ld.url).toBe(
      "https://www.amqualitysystems.com/pecb-training-uganda/iso-9001-lead-auditor",
    );
    expect(ld.educationalCredentialAwarded).toBe("PECB Certified ISO 9001 Lead Auditor");
    expect(ld.timeRequired).toBe("P5D");
    expect(ld.isBasedOn).toBe(
      "https://pecb.com/en/education-and-certification-for-individuals/iso-9001/iso-9001-lead-auditor",
    );
    expect(ld).not.toHaveProperty("sameAs");
    expect(ld.subjectOf?.url).toBe(
      "https://www.amqualitysystems.com/brochures/pecb/iso-9001-lead-auditor.pdf",
    );
    const bare = pecbCourseJsonLd(getPecbCourse("iso-14001-lead-auditor")!);
    expect(bare).not.toHaveProperty("subjectOf");
    expect(bare).not.toHaveProperty("timeRequired");
    for (const course of PECB_COURSES) {
      expect(JSON.stringify(pecbCourseJsonLd(course))).not.toMatch(/offers|price|UGX/i);
    }
  });
});

describe("PECB brochures", () => {
  const dir = path.join(process.cwd(), "public/brochures/pecb");
  const files = readdirSync(dir).sort();

  it("serves every supplied brochure under a clean public name", () => {
    expect(files).toHaveLength(33);
    for (const file of files) {
      expect(file).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*\.pdf$/);
      expect(file).not.toMatch(/[-_](1p|4p|en)\.pdf$/);
      expect(readFileSync(path.join(dir, file)).subarray(0, 5).toString()).toBe("%PDF-");
    }
  });

  it("links each brochure from exactly one course, and only courses with a brochure", () => {
    expect(PECB_COURSES_WITH_BROCHURES).toHaveLength(33);
    const linked = PECB_COURSES_WITH_BROCHURES.map((c) => c.brochure.replace("/brochures/pecb/", "")).sort();
    expect(linked).toEqual(files);
    for (const course of PECB_COURSES_WITH_BROCHURES) {
      expect(existsSync(path.join(process.cwd(), "public", course.brochure))).toBe(true);
    }
    for (const slug of [
      "iso-iec-27001-lead-auditor",
      "iso-9001-foundation",
      "iso-14001-lead-auditor",
      "iso-14001-lead-implementer",
      "iso-14001-foundation",
      "iso-13485-lead-auditor",
      "iso-iec-17025-lead-assessor",
    ]) {
      expect(getPecbCourse(slug)?.brochure, slug).toBeUndefined();
    }
    expect(getPecbCourse("iso-iec-27001-transition")?.brochure).toBe(
      "/brochures/pecb/iso-iec-27001-2022-transition.pdf",
    );
    expect(getPecbCourse("iso-22000-foundation")?.brochure).toBe(
      "/brochures/pecb/iso-22000-foundation.pdf",
    );
  });

  it("names the course in every brochure link", () => {
    expect(pecbBrochureLabel(getPecbCourse("iso-9001-lead-auditor")!)).toBe(
      "ISO 9001 Lead Auditor brochure (PDF)",
    );
    const cards = readFileSync("app/components/PecbCourseCards.tsx", "utf8");
    expect(cards).toContain("Download");
    expect(cards).toContain("{course.title} </span>");
    expect(cards).toContain("brochure (PDF)");
  });

  it("keeps brochure facts consistent with the course type", () => {
    for (const course of PECB_COURSES_WITH_BROCHURES) {
      const { facts } = course;
      expect(facts.credential, course.slug).toContain(course.standard);
      expect(facts.audience.length, course.slug).toBeGreaterThan(0);
      if (course.level === "Foundation") {
        expect([facts.courseDuration, facts.examDuration, facts.cpdCredits]).toEqual(["2 days", "1 hour", 14]);
      }
      if (course.level === "Transition") {
        expect([facts.courseDuration, facts.examDuration]).toEqual(["2 days", "1 hour"]);
      }
      if (course.level.startsWith("Lead")) {
        expect([facts.courseDuration, facts.examDuration]).toEqual(["5 days", "3 hours"]);
      }
      const text = [facts.credential, ...facts.audience].join(" ");
      expect(text).not.toMatch(/\bfree\b|UGX|USD|\u2014|IRCA|Exemplar|IQS/i);
    }
  });

  it("lists one Lead Auditor or Lead Assessor course per standard that has one", () => {
    expect(PECB_LEAD_AUDITOR_COURSES.map((c) => c.slug)).toContain("iso-iec-17025-lead-assessor");
    expect(new Set(PECB_LEAD_AUDITOR_COURSES.map((c) => c.standardId)).size).toBe(
      PECB_LEAD_AUDITOR_COURSES.length,
    );
  });
});
