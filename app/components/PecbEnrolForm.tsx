"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import {
  PECB_ENROL_HONEYPOT_FIELD,
  PECB_ENROL_LIMITS,
  PECB_FORMATS,
  isValidPhone,
  type PecbEnrolField,
} from "@/lib/pecb-enrol";
import {
  PECB_SELECT_COURSE_EVENT,
  getPecbCourse,
  pecbCoursesByStandard,
} from "@/lib/pecb-courses";
import { CONTACT } from "@/lib/site";

type FormState = {
  name: string;
  email: string;
  phone: string;
  organisation: string;
  course: string;
  format: string;
  message: string;
};

type Errors = Partial<Record<PecbEnrolField, string>>;

const EMPTY: FormState = {
  name: "",
  email: "",
  phone: "",
  organisation: "",
  course: "",
  format: "",
  message: "",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FIELD_ORDER: PecbEnrolField[] = [
  "name",
  "email",
  "phone",
  "organisation",
  "course",
  "format",
  "message",
];

const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;
const inputCls =
  "w-full border rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 bg-white";

function clientValidate(form: FormState): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your full name.";
  if (!form.email.trim()) errors.email = "Enter your email address.";
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (!form.phone.trim()) errors.phone = "Enter a phone or WhatsApp number.";
  else if (!isValidPhone(form.phone.trim())) {
    errors.phone = "Enter a valid phone or WhatsApp number, e.g. +256 707 068533.";
  }
  if (!form.organisation.trim()) {
    errors.organisation = "Enter your organisation, or Individual.";
  }
  if (!getPecbCourse(form.course)) errors.course = "Choose a course from the list.";
  if (!PECB_FORMATS.some((item) => item.value === form.format)) {
    errors.format = "Choose online (live) or on-site.";
  }
  return errors;
}

export default function PecbEnrolForm({
  defaultCourse = "",
}: {
  /** Course slug to preselect when the page URL has none. */
  defaultCourse?: string;
}) {
  const uid = useId();
  const fieldId = (name: string) => `${uid}-${name}`;
  const errorId = (name: string) => `${uid}-${name}-error`;
  const [form, setForm] = useState<FormState>({
    ...EMPTY,
    course: getPecbCourse(defaultCourse) ? defaultCourse : "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [banner, setBanner] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<{
    reference: string;
    course: string;
    email: string;
    confirmationSent: boolean;
  } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const groups = pecbCoursesByStandard();

  useEffect(() => {
    const select = (slug: unknown) => {
      if (!getPecbCourse(slug)) return;
      setForm((prev) => ({ ...prev, course: slug as string }));
      setErrors((prev) => ({ ...prev, course: undefined }));
    };
    select(new URLSearchParams(window.location.search).get("course"));
    const onSelect = (event: Event) => select((event as CustomEvent<string>).detail);
    window.addEventListener(PECB_SELECT_COURSE_EVENT, onSelect);
    return () => window.removeEventListener(PECB_SELECT_COURSE_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (success) successRef.current?.focus();
  }, [success]);

  const update = (name: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const focusFirstError = (found: Errors) => {
    const first = FIELD_ORDER.find((name) => found[name]);
    if (!first) return;
    const target =
      first === "format"
        ? document.getElementById(`${fieldId("format")}-0`)
        : document.getElementById(fieldId(first));
    target?.focus();
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setBanner("");
    const found = clientValidate(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      focusFirstError(found);
      return;
    }

    setSubmitting(true);
    let res: Response;
    try {
      res = await fetch("/api/pecb-enrol", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          [PECB_ENROL_HONEYPOT_FIELD]: honeypot,
          pageUri: window.location.href,
          pageName: document.title,
        }),
      });
    } catch {
      setSubmitting(false);
      setBanner(
        "We couldn't reach our server. Please check your connection and try again, or message us on WhatsApp.",
      );
      bannerRef.current?.focus();
      return;
    }

    const payload = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      reference?: string;
      confirmationSent?: boolean;
      error?: string;
      fieldErrors?: Errors;
    };
    setSubmitting(false);

    if (res.ok && payload.success && payload.reference) {
      setSuccess({
        reference: payload.reference,
        course: getPecbCourse(form.course)?.title ?? form.course,
        email: form.email.trim(),
        confirmationSent: payload.confirmationSent !== false,
      });
      return;
    }
    if (res.status === 400 && payload.fieldErrors) {
      setErrors(payload.fieldErrors);
      setBanner(payload.error || "Please correct the highlighted fields.");
      focusFirstError(payload.fieldErrors);
      return;
    }
    setBanner(
      payload.error ||
        "Something went wrong sending your request. Please try again, or message us on WhatsApp.",
    );
    bannerRef.current?.focus();
  };

  if (success) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        className="bg-teal-50 border border-teal-200 rounded-xl p-6 sm:p-8 focus:outline-none"
      >
        <div className="flex items-center gap-3 mb-4">
          <CheckCircle2 className="text-teal-600 shrink-0" size={28} aria-hidden="true" />
          <h3 className="text-2xl font-bold text-slate-900">Enrolment request received</h3>
        </div>
        <p className="text-slate-600 mb-3" style={sans}>
          Thank you. We have your request for <strong>{success.course}</strong>.
          Your reference is{" "}
          <strong className="text-slate-900 font-mono tracking-wide">{success.reference}</strong>.
        </p>
        <p className="text-slate-600 mb-3" style={sans}>
          Our team will contact you to confirm the next dates, the format and a
          quote.
        </p>
        <p className="text-slate-600" style={sans}>
          {success.confirmationSent ? (
            <>
              A confirmation is on its way to <strong>{success.email}</strong>.
              If you don&apos;t see it, check your spam folder.
            </>
          ) : (
            <>
              We couldn&apos;t send a confirmation email, but your request has
              reached us. Questions? Message us on{" "}
              <a
                href={CONTACT.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium underline underline-offset-2"
                style={{ color: "#0f766e" }}
              >
                WhatsApp
              </a>
              .
            </>
          )}
        </p>
      </div>
    );
  }

  const describedBy = (name: PecbEnrolField, hint?: string) =>
    [errors[name] ? errorId(name) : "", hint ?? ""].filter(Boolean).join(" ") || undefined;
  const borderFor = (name: PecbEnrolField) =>
    errors[name] ? "border-red-300" : "border-slate-200";
  const label = (name: PecbEnrolField, text: string, required = true) => (
    <label
      htmlFor={fieldId(name)}
      className="block text-sm font-medium text-slate-700 mb-1.5"
      style={sans}
    >
      {text}
      {required ? (
        <span className="text-teal-700" aria-hidden="true">
          {" "}
          *
        </span>
      ) : (
        <span className="text-slate-400 font-normal"> (optional)</span>
      )}
    </label>
  );
  const errorText = (name: PecbEnrolField) =>
    errors[name] ? (
      <p id={errorId(name)} className="mt-1.5 text-xs text-red-600" style={sans}>
        {errors[name]}
      </p>
    ) : null;

  const textInput = (
    name: "name" | "email" | "phone" | "organisation",
    text: string,
    options: {
      type?: string;
      autoComplete?: string;
      inputMode?: "email" | "tel" | "text";
      placeholder?: string;
      maxLength: number;
    },
  ) => (
    <div>
      {label(name, text)}
      <input
        id={fieldId(name)}
        name={name}
        type={options.type ?? "text"}
        autoComplete={options.autoComplete}
        inputMode={options.inputMode}
        placeholder={options.placeholder}
        maxLength={options.maxLength}
        required
        value={form[name]}
        onChange={(e) => update(name, e.target.value)}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={describedBy(name)}
        className={`${inputCls} ${borderFor(name)}`}
        style={sans}
      />
      {errorText(name)}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="relative space-y-5">
      {banner && (
        <div
          ref={bannerRef}
          tabIndex={-1}
          role="alert"
          className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 focus:outline-none"
          style={sans}
        >
          {banner}
        </div>
      )}

      <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={fieldId(PECB_ENROL_HONEYPOT_FIELD)}>Leave this field empty</label>
        <input
          id={fieldId(PECB_ENROL_HONEYPOT_FIELD)}
          name={PECB_ENROL_HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {textInput("name", "Full name", {
          autoComplete: "name",
          maxLength: PECB_ENROL_LIMITS.name,
        })}
        {textInput("email", "Email", {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          maxLength: PECB_ENROL_LIMITS.email,
        })}
        {textInput("phone", "Phone / WhatsApp", {
          type: "tel",
          autoComplete: "tel",
          inputMode: "tel",
          placeholder: "+256 7XX XXXXXX",
          maxLength: PECB_ENROL_LIMITS.phone,
        })}
        {textInput("organisation", "Organisation", {
          autoComplete: "organization",
          placeholder: "Company, institution or Individual",
          maxLength: PECB_ENROL_LIMITS.organisation,
        })}
      </div>

      <div>
        {label("course", "Course of interest")}
        <select
          id={fieldId("course")}
          name="course"
          required
          value={form.course}
          onChange={(e) => update("course", e.target.value)}
          aria-invalid={errors.course ? true : undefined}
          aria-describedby={describedBy("course")}
          className={`${inputCls} ${borderFor("course")}`}
          style={sans}
        >
          <option value="">Choose a PECB course</option>
          {groups.map((group) => (
            <optgroup key={group.standard} label={group.standard}>
              {group.courses.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.title}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        {errorText("course")}
      </div>

      <fieldset aria-describedby={describedBy("format")}>
        <legend className="block text-sm font-medium text-slate-700 mb-1.5" style={sans}>
          Preferred format
          <span className="text-teal-700" aria-hidden="true">
            {" "}
            *
          </span>
        </legend>
        <div className="flex flex-wrap gap-2" style={sans}>
          {PECB_FORMATS.map((item, index) => {
            const checked = form.format === item.value;
            return (
              <label
                key={item.value}
                htmlFor={`${fieldId("format")}-${index}`}
                className={`cursor-pointer select-none inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-teal-500/40 ${
                  checked
                    ? "border-teal-600 bg-teal-50 text-teal-800"
                    : errors.format
                      ? "border-red-300 bg-white text-slate-700"
                      : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                }`}
              >
                <input
                  id={`${fieldId("format")}-${index}`}
                  type="radio"
                  name="format"
                  value={item.value}
                  checked={checked}
                  onChange={(e) => update("format", e.target.value)}
                  className="accent-teal-600"
                />
                {item.label}
              </label>
            );
          })}
        </div>
        {errorText("format")}
      </fieldset>

      <div>
        {label("message", "Message", false)}
        <textarea
          id={fieldId("message")}
          name="message"
          rows={4}
          maxLength={PECB_ENROL_LIMITS.message}
          placeholder="Number of learners, preferred dates or any questions"
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy("message")}
          className={`${inputCls} ${borderFor("message")} resize-y`}
          style={sans}
        />
        {errorText("message")}
      </div>

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-white text-sm font-semibold px-6 py-3 rounded-lg transition-colors hover:bg-teal-700 disabled:opacity-50"
        style={{ backgroundColor: "#0d9488", ...sans }}
      >
        {submitting ? (
          "Sending..."
        ) : (
          <>
            Send enrolment request <ArrowRight size={15} aria-hidden="true" />
          </>
        )}
      </button>

      <p className="text-xs text-slate-500 leading-relaxed" style={sans}>
        Fields marked <span className="text-teal-700">*</span> are required. We
        use these details to reply to your request; see our{" "}
        <Link href="/privacy" className="underline underline-offset-2">
          privacy policy
        </Link>
        . Prefer to chat?{" "}
        <a
          href={`${CONTACT.whatsapp}?text=${encodeURIComponent(
            "Hi NAM QMS, I'd like to enrol on a PECB course",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 underline underline-offset-2"
        >
          <MessageCircle size={12} aria-hidden="true" />
          WhatsApp {CONTACT.phoneDisplay}
        </a>
      </p>
    </form>
  );
}
