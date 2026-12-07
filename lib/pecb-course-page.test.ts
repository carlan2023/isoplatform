import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PECB_EXAM_POINTS, PECB_FAQS, pecbPublicText } from "./pecb";
import {
  PECB_COURSES,
  PECB_COURSES_WITH_BROCHURES,
  PECB_STANDARDS,
  getPecbCourse,
} from "./pecb-courses";
import {
  pecbCoursePageCopy,
  pecbCoursePageJsonLd,
  pecbRelatedCourses,
} from "./pecb-course-page";

const source = (file: string) => readFileSync(file, "utf8");

function copyText(slug: string): string {
  const copy = pecbCoursePageCopy(getPecbCourse(slug)!);
  return [
    ...Object.values(copy).filter((value): value is string => typeof value === "string"),
    ...copy.faqs.flatMap((item) => [item.q, item.a]),
  ].join("\n");
}

const FORBIDDEN = [
  /(^|[^N])\bAM QMS\b/,
  /\bIRCA\b|Exemplar|\bIQS\b/i,
  /UGX|USD|\$\s?\d/,
  /\u2014/,
  /\bfree\b/i,
  /\bpay\b/i,
  /accredit/i,
];

describe("PECB course pages", () => {
  it("gives every course its own title, H1, description and canonical path", () => {
    const titles = new Set<string>();
    const h1s = new Set<string>();
    for (const course of PECB_COURSES) {
      const copy = pecbCoursePageCopy(course);
      expect(copy.metaTitle).toMatch(
        new RegExp(`^PECB ${course.title.replace(/[/:.]/g, "\\$&")} Training in Uganda( \\| NAM QMS)?$`),
      );
      expect(copy.metaTitle.length, course.slug).toBeLessThanOrEqual(60);
      expect(copy.h1).toBe(`PECB ${course.title} course in Uganda`);
      expect(copy.metaDescription).toContain(`PECB ${course.title}`);
      expect(copy.metaDescription).toContain("PECB training partner");
      expect(copy.metaDescription.length, course.slug).toBeLessThanOrEqual(160);
      titles.add(copy.metaTitle);
      h1s.add(copy.h1);
    }
    expect(titles.size).toBe(PECB_COURSES.length);
    expect(h1s.size).toBe(PECB_COURSES.length);
    const page = source("app/pecb-training-uganda/[slug]/page.tsx");
    expect(page).toContain("canonical: course.path");
    expect(page).toContain("generateStaticParams");
    expect(page).toContain("dynamicParams = false");
    expect(page).toContain("defaultCourse={course.slug}");
    expect(page).toContain("course.pecbUrl");
    expect(page).toContain("PecbBrochureLink");
  });

  it("writes local, exam and certification phrases into the headings", () => {
    const copy = pecbCoursePageCopy(getPecbCourse("iso-9001-lead-auditor")!);
    expect(copy.localHeading).toBe("ISO 9001 Lead Auditor training in Kampala and live online");
    expect(copy.examHeading).toBe("PECB ISO 9001 Lead Auditor exam");
    expect(copy.certificationHeading).toBe("ISO 9001 Lead Auditor certification");
    expect(copy.faqs.map((item) => item.q)).toContain(
      "Where can I take the ISO 9001 Lead Auditor course in Uganda?",
    );
    expect(copy.faqs.map((item) => item.q)).toContain(
      "How do I get the PECB ISO 9001 Lead Auditor certification?",
    );
  });

  it("states brochure facts only for courses with a brochure", () => {
    const withFacts = copyText("iso-9001-lead-auditor");
    expect(withFacts).toContain("5 days");
    expect(withFacts).toContain("3 hours");
    expect(withFacts).toContain("PECB Certified ISO 9001 Lead Auditor");
    expect(withFacts).toContain("31 CPD credits");
    for (const slug of ["iso-iec-27001-lead-auditor", "iso-14001-foundation", "iso-iec-17025-lead-assessor"]) {
      const text = copyText(slug);
      expect(text, slug).not.toMatch(/\d+\s+(days?|hours?)|CPD|brochure/i);
    }
    expect(copyText("iso-9001-foundation")).not.toMatch(/prerequisites/i);
    expect(copyText("iso-22000-foundation")).toMatch(/no prerequisites/);
  });

  it("keeps every course page inside the copy rules", () => {
    for (const course of PECB_COURSES) {
      const text = copyText(course.slug);
      for (const pattern of FORBIDDEN) {
        expect(text, `${course.slug} ${pattern}`).not.toMatch(pattern);
      }
      expect(text).toMatch(/Exams and certification are run by PECB|run by PECB/);
      // Edition years in a standard's name (ISO/IEC 27001:2022) are not dates.
      expect(text.replace(/:(19|20)\d{2}\b/g, "")).not.toMatch(/\b(19|20)\d{2}\b/);
    }
  });

  it("links related courses for the same standard and emits FAQ and breadcrumb JSON-LD", () => {
    const course = getPecbCourse("iso-31000-risk-manager")!;
    expect(pecbRelatedCourses(course).map((item) => item.slug)).toEqual([
      "iso-31000-foundation",
      "iso-31000-lead-risk-manager",
    ]);
    const { faq, breadcrumb } = pecbCoursePageJsonLd(course);
    expect(faq.mainEntity.length).toBe(pecbCoursePageCopy(course).faqs.length);
    expect(breadcrumb.itemListElement.at(-1)?.item).toBe(
      "https://www.amqualitysystems.com/pecb-training-uganda/iso-31000-risk-manager",
    );
  });
});

describe("PECB main page copy", () => {
  it("names every standard in the FAQ answer about which courses are offered", () => {
    const answer = PECB_FAQS.find((item) => item.q === "Which PECB courses can I enrol on?")!.a;
    for (const standard of PECB_STANDARDS) {
      expect(answer, standard.standard).toContain(standard.standard);
    }
    for (const level of ["Risk Manager", "Lead Risk Manager", "Lead Project Manager", "Lead Assessor", "Emerging Risks Manager", "Transition"]) {
      expect(answer).toContain(level);
    }
  });

  it("adds exam and certification FAQs and headings", () => {
    const questions = PECB_FAQS.map((item) => item.q);
    expect(questions).toEqual(
      expect.arrayContaining([
        "How does the PECB exam work?",
        "How long is the PECB exam?",
        "How do I get PECB certified?",
        "Is NAM QMS a PECB authorized training partner?",
      ]),
    );
    expect(PECB_EXAM_POINTS.map((item) => item.title)).toEqual(
      expect.arrayContaining(["PECB exam registration and schedule", "How to get PECB certified"]),
    );
    const text = pecbPublicText();
    expect(text).not.toMatch(/\bfree\b/i);
    expect(text).not.toMatch(/\u2014/);
  });

  it("matches the exam durations it states to the brochure facts", () => {
    const durations = new Map<string, Set<string>>();
    for (const course of PECB_COURSES_WITH_BROCHURES) {
      const key = course.level.startsWith("Lead") ? "lead" : course.level;
      durations.set(key, (durations.get(key) ?? new Set()).add(course.facts.examDuration));
    }
    expect([...durations.get("lead")!]).toEqual(["3 hours"]);
    expect([...durations.get("Foundation")!]).toEqual(["1 hour"]);
    expect([...durations.get("Transition")!]).toEqual(["1 hour"]);
    expect([...durations.get("Risk Manager")!]).toEqual(["2 hours"]);
    expect([...durations.get("Emerging Risks Manager")!]).toEqual(["2 hours"]);
  });
});

describe("PECB discoverability", () => {
  it("lists course pages, the brochures page and every brochure in the sitemap", () => {
    const sitemap = source("app/sitemap.ts");
    expect(sitemap).toContain("PECB_COURSES.map");
    expect(sitemap).toContain("PECB_BROCHURES_PATH");
    expect(sitemap).toContain("PECB_COURSES_WITH_BROCHURES.map");
    expect(sitemap).toContain("abs(course.brochure)");
  });

  it("does not block the brochures or course pages from crawlers", () => {
    const robots = source("app/robots.ts");
    expect(robots).not.toMatch(/brochures|pecb|\.pdf/i);
    expect(source("next.config.ts")).not.toMatch(/X-Robots-Tag|noindex/i);
    expect(source("vercel.json")).not.toMatch(/X-Robots-Tag|noindex/i);
  });

  it("links the course pages, exam section and brochures from nav, footer and home page", () => {
    for (const file of ["app/components/SiteNav.tsx", "app/components/Footer.tsx", "app/page.tsx"]) {
      const text = source(file);
      expect(text, file).toContain("PECB_EXAM_HREF");
      expect(text, file).toContain("PECB_BROCHURES_PATH");
    }
    expect(source("app/page.tsx")).toContain("PECB_LEAD_AUDITOR_COURSES");
    expect(source("app/components/PecbCourseCards.tsx")).toContain("course.path");
    expect(source("public/llms.txt")).toContain("/pecb-training-uganda/iso-9001-lead-auditor");
  });

  it("points legacy lead auditor pages at the PECB course page", () => {
    const legacy = source("app/courses/[id]/page.tsx");
    expect(legacy).toContain("pecbLeadAuditorFor(`${course.standard ?? \"\"} ${course.title}`)?.path ?? path");
    expect(legacy).toContain("alternates: { canonical }");
    expect(legacy).toContain("url: abs(canonical)");
    expect(legacy).toContain("leadCourse.path");
  });
});
