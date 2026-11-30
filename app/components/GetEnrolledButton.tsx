"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import {
  PECB_ENROL_SECTION_ID,
  PECB_SELECT_COURSE_EVENT,
  pecbEnrolHref,
} from "@/lib/pecb-courses";

/**
 * Opens the enrolment form with `course` preselected. On a page that has the
 * form it scrolls there in place; elsewhere it links to the PECB page form.
 */
export default function GetEnrolledButton({
  course,
  label = "Get enrolled",
  size = "sm",
  className = "",
  ariaLabel,
}: {
  course?: string;
  label?: string;
  size?: "sm" | "lg";
  className?: string;
  /** Accessible name when several buttons share the same visible label. */
  ariaLabel?: string;
}) {
  const href = pecbEnrolHref(course);

  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const section = document.getElementById(PECB_ENROL_SECTION_ID);
    if (!section) return;
    event.preventDefault();
    if (course) {
      window.dispatchEvent(new CustomEvent(PECB_SELECT_COURSE_EVENT, { detail: course }));
    }
    const url = new URL(window.location.href);
    if (course) url.searchParams.set("course", course);
    url.hash = PECB_ENROL_SECTION_ID;
    window.history.replaceState(window.history.state, "", url);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    section
      .querySelector<HTMLElement>("input:not([tabindex='-1']), select")
      ?.focus({ preventScroll: true });
  };

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`relative z-10 inline-flex items-center justify-center gap-1.5 text-white rounded-md font-medium transition-colors hover:bg-teal-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/30 ${
        size === "lg" ? "px-6 py-3" : "text-sm px-4 py-2"
      } ${className}`}
      style={{ backgroundColor: "#0d9488", fontFamily: "var(--font-geist-sans), sans-serif" }}
    >
      {label} <ArrowRight size={size === "lg" ? 16 : 14} aria-hidden="true" />
    </Link>
  );
}
