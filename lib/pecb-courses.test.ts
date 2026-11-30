import { describe, expect, it } from "vitest";
import {
  PECB_COURSES,
  PECB_COURSES_HREF,
  PECB_FEATURED_COURSES,
  PECB_INDIVIDUALS_URL,
  PECB_STANDARDS,
  getPecbCourse,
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
    for (const course of PECB_COURSES) {
      expect(course.pecbUrl).toMatch(
        /^https:\/\/pecb\.com\/en\/education-and-certification-for-individuals\/iso-(iec-)?\d+\/iso-(iec-)?\d+-(lead-auditor|lead-implementer|lead-assessor|foundation)$/,
      );
      expect(course.pecbUrl.endsWith(`/${course.slug}`)).toBe(true);
    }
    expect(getPecbCourse("iso-9001-lead-auditor")?.pecbUrl).toBe(
      "https://pecb.com/en/education-and-certification-for-individuals/iso-9001/iso-9001-lead-auditor",
    );
  });

  it("has unique slugs and no dates, durations, fees or accreditation claims", () => {
    expect(new Set(PECB_COURSES.map((c) => c.slug)).size).toBe(PECB_COURSES.length);
    const text = PECB_COURSES.map((c) => `${c.title} ${c.summary}`).join("\n");
    expect(text).not.toMatch(/UGX|USD|\$|\bdays?\b|\bhours?\b|IRCA|Exemplar|IQS|\u2014/i);
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
  });

  it("covers the owner's standards with Foundation, Lead Implementer and Lead Auditor", () => {
    expect(PECB_STANDARDS.map((item) => item.standard)).toEqual([
      "ISO 9001",
      "ISO 14001",
      "ISO 45001",
      "ISO 22000",
      "ISO/IEC 27001",
      "ISO/IEC 42001",
      "ISO 13485",
      "ISO/IEC 17025",
    ]);
    for (const standard of PECB_STANDARDS) {
      expect(standard.pecbUrl).toBe(`${PECB_INDIVIDUALS_URL}/${standard.id}`);
      const levels = pecbCoursesFor(standard.id).map((item) => item.level);
      expect(levels, standard.id).toEqual(
        standard.id === "iso-iec-17025"
          ? ["Foundation", "Lead Implementer", "Lead Assessor"]
          : ["Foundation", "Lead Implementer", "Lead Auditor"],
      );
    }
    expect(PECB_COURSES).toHaveLength(24);
    expect(getPecbCourse("iso-iec-17025-lead-auditor")).toBeUndefined();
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
    const json = JSON.stringify(ld);
    expect(json).not.toMatch(/offers|price|UGX/i);
    expect(json).toContain("NAM QMS");
  });
});
