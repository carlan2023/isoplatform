import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createRateLimiter } from "./rate-limit";
import { showTrainingPrices } from "./training-display";

const source = (path: string) => readFileSync(path, "utf8");

/** Source without block comments or whole-line // comments. */
function copyOf(path: string): string {
  return source(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

const TRAINING_PAGES = [
  "app/page.tsx",
  "app/pecb-training-uganda/page.tsx",
  "app/pecb-training-uganda/[slug]/page.tsx",
  "app/pecb-training-uganda/brochures/page.tsx",
  "lib/pecb-course-page.ts",
  "app/internal-audit-training/page.tsx",
  "app/internal-auditor-courses/page.tsx",
  "app/courses/[id]/page.tsx",
  "app/certifications/[slug]/page.tsx",
  "app/components/SiteNav.tsx",
  "app/components/Footer.tsx",
  "app/components/UgandaIsoLanding.tsx",
  "app/components/InstructorContact.tsx",
  "app/components/PecbCourseCards.tsx",
  "app/components/PecbEnrolForm.tsx",
  "app/components/PecbEnrolSection.tsx",
  "app/components/GetEnrolledButton.tsx",
  "app/components/form-kit.tsx",
  "app/components/ConsultForm.tsx",
  "lib/consult.ts",
  "lib/pecb.ts",
  "lib/pecb-courses.ts",
  "lib/pecb-enrol.ts",
  "lib/pecb-enrol-messages.ts",
  "lib/uganda-iso.ts",
  "lib/standards.ts",
  "app/layout.tsx",
  "public/llms.txt",
];

describe("training price flag", () => {
  it("hides prices unless SHOW_TRAINING_PRICES is exactly true", () => {
    expect(showTrainingPrices({})).toBe(false);
    expect(showTrainingPrices({ SHOW_TRAINING_PRICES: "1" })).toBe(false);
    expect(showTrainingPrices({ SHOW_TRAINING_PRICES: "false" })).toBe(false);
    expect(showTrainingPrices({ SHOW_TRAINING_PRICES: "true" })).toBe(true);
  });

  it("guards every page that can still show a course fee", () => {
    for (const page of [
      "app/courses/[id]/page.tsx",
      "app/internal-auditor-courses/page.tsx",
      "app/enroll/[id]/page.tsx",
    ]) {
      expect(source(page), page).toContain("showTrainingPrices()");
    }
  });

  it("keeps fees and checkout links off the homepage, nav and footer", () => {
    for (const page of [
      "app/page.tsx",
      "app/components/SiteNav.tsx",
      "app/components/Footer.tsx",
    ]) {
      const text = copyOf(page);
      expect(text, page).not.toMatch(/UGX|formatUgx|@\/lib\/pricing|#pricing/);
      expect(text, page).not.toMatch(/href=\{?[`"]\/enroll\//);
      expect(text, page).not.toMatch(/>\s*(Pay|Buy)\b/);
    }
  });
});

describe("public training copy", () => {
  it("has no em dashes, IRCA, Exemplar Global, IQS or AM QMS", () => {
    for (const page of TRAINING_PAGES) {
      const text = copyOf(page);
      expect(text, page).not.toContain("\u2014");
      expect(text, page).not.toMatch(/IRCA|Exemplar/i);
      expect(text, page).not.toMatch(/\bIQS\b/);
      expect(text, page).not.toMatch(/(^|[^N])\bAM QMS\b/);
    }
  });

  it("only offers a free consultation", () => {
    for (const page of TRAINING_PAGES) {
      const offers = copyOf(page).match(/\bfree\s+\w+/gi) ?? [];
      for (const offer of offers) {
        expect(offer.toLowerCase(), page).toMatch(/^free\s+consultation/);
      }
    }
  });

  it("gives every PECB course card a Get enrolled button and a pecb.com link", () => {
    const cards = source("app/components/PecbCourseCards.tsx");
    expect(cards).toContain("<GetEnrolledButton");
    expect(cards).toContain("course.pecbUrl");
    expect(source("app/pecb-training-uganda/page.tsx")).toContain("<PecbEnrolSection");
  });
});

describe("createRateLimiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect(limiter.limited("ip", 0)).toBe(false);
    expect(limiter.limited("ip", 10)).toBe(false);
    expect(limiter.limited("ip", 20)).toBe(true);
    expect(limiter.limited("other", 20)).toBe(false);
    expect(limiter.limited("ip", 1500)).toBe(false);
  });
});
