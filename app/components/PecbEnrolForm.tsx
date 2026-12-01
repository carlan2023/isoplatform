"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, MessageCircle } from "lucide-react";
import {
  PECB_ENROL_FIELD_ORDER,
  PECB_ENROL_HONEYPOT_FIELD,
  PECB_ENROL_LIMITS,
  PECB_FORMATS,
  PECB_LEVEL_NOT_SURE,
  PECB_OTHER_STANDARD,
  PECB_STANDARD_OPTIONS,
  formatLabel,
  pecbLevelOptions,
  pecbRequestTitle,
  pecbLevelLabel,
  pecbSelectionFor,
  validatePecbEnrolment,
  type PecbEnrolErrors,
  type PecbEnrolField,
  type PecbFormat,
} from "@/lib/pecb-enrol";
import {
  PECB_INDIVIDUALS_URL,
  PECB_SELECT_COURSE_EVENT,
  findPecbCourse,
  getPecbStandard,
} from "@/lib/pecb-courses";
import { CONTACT } from "@/lib/site";
import {
  ChoiceCards,
  ErrorSummary,
  Field,
  FormAlert,
  FormSection,
  Honeypot,
  Select,
  SubmitButton,
  SuccessPanel,
  controlClass,
  describe,
  focusField,
  focusLater,
  sans,
} from "@/app/components/form-kit";

type FormState = Record<
  "name" | "email" | "phone" | "organisation" | "standard" | "otherStandard" | "level" | "format" | "message",
  string
>;

const EMPTY: FormState = {
  name: "",
  email: "",
  phone: "",
  organisation: "",
  standard: "",
  otherStandard: "",
  level: "",
  format: "",
  message: "",
};

const LABELS: Record<PecbEnrolField, string> = {
  name: "Full name",
  email: "Email",
  phone: "Phone / WhatsApp",
  organisation: "Organisation",
  standard: "ISO standard",
  otherStandard: "Which standard",
  level: "Course level",
  format: "Preferred format",
  message: "Message",
};

const WHATSAPP = `${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi NAM QMS, I'd like to enrol on a PECB course",
)}`;

function initialState(defaultCourse: string): FormState {
  const selection = pecbSelectionFor(defaultCourse);
  return selection ? { ...EMPTY, ...selection } : EMPTY;
}

/** Errors for the fields currently relevant to the form. */
function validate(form: FormState): PecbEnrolErrors {
  const result = validatePecbEnrolment(form);
  return result.ok ? {} : result.errors;
}

type Success = {
  reference: string;
  title: string;
  format: string;
  email: string;
  confirmationSent: boolean;
};

export default function PecbEnrolForm({
  defaultCourse = "",
}: {
  /** Course slug to preselect when the page URL has none. */
  defaultCourse?: string;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [form, setForm] = useState<FormState>(() => initialState(defaultCourse));
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<PecbEnrolErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [alert, setAlert] = useState<{ title: string; detail: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<Success | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const levels = useMemo(() => pecbLevelOptions(form.standard), [form.standard]);
  const isOther = form.standard === PECB_OTHER_STANDARD;
  const course = findPecbCourse(form.standard, form.level);
  const standard = getPecbStandard(form.standard);

  useEffect(() => {
    const select = (slug: unknown) => {
      const selection = pecbSelectionFor(slug);
      if (!selection) return;
      setForm((prev) => ({ ...prev, ...selection, otherStandard: "" }));
      setErrors((prev) => ({ ...prev, standard: undefined, level: undefined, otherStandard: undefined }));
    };
    const selectStandard = (value: unknown) => {
      if (!getPecbStandard(value)) return;
      setForm((prev) => ({ ...prev, standard: value as string, level: "", otherStandard: "" }));
    };
    const params = new URLSearchParams(window.location.search);
    if (params.get("course")) select(params.get("course"));
    else selectStandard(params.get("standard"));
    const onSelect = (event: Event) => {
      select((event as CustomEvent<string>).detail);
      setSuccess(null);
    };
    window.addEventListener(PECB_SELECT_COURSE_EVENT, onSelect);
    return () => window.removeEventListener(PECB_SELECT_COURSE_EVENT, onSelect);
  }, []);

  useEffect(() => {
    if (success) focusLater(() => successRef.current);
  }, [success]);

  const errorItems = PECB_ENROL_FIELD_ORDER.filter((name) => errors[name]).map((name) => ({
    id: name === "format" ? id("format") : id(name),
    label: LABELS[name],
    message: errors[name] as string,
  }));

  /** Re-checks one field against the whole form, as server validation would. */
  const recheck = (next: FormState, name: PecbEnrolField) => {
    setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }));
  };

  const update = (name: keyof FormState, value: string) => {
    const next = { ...form, [name]: value };
    if (name === "standard") {
      const allowed = pecbLevelOptions(value).map((item) => item.value);
      if (!allowed.includes(next.level)) next.level = "";
      if (value !== PECB_OTHER_STANDARD) next.otherStandard = "";
    }
    setForm(next);
    setAlert(null);
    if (errors[name as PecbEnrolField]) recheck(next, name as PecbEnrolField);
    if (name === "standard") {
      setErrors((prev) => ({
        ...prev,
        standard: prev.standard ? validate(next).standard : undefined,
        level: undefined,
        otherStandard: undefined,
      }));
    }
  };

  const onBlur = (name: PecbEnrolField) => {
    const value = form[name as keyof FormState];
    // Don't flag an empty optional-looking field the moment someone tabs past it.
    if (!value && !errors[name]) return;
    recheck(form, name);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setAlert(null);
    const found = validate(form);
    if (Object.keys(found).length > 0) {
      setErrors(found);
      setShowSummary(true);
      focusLater(() => summaryRef.current);
      return;
    }
    setErrors({});
    setShowSummary(false);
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
      setAlert({
        title: "We couldn't reach our server",
        detail: "Check your connection and try again. Your answers are still here.",
      });
      focusLater(() => alertRef.current);
      return;
    }

    const payload = (await res.json().catch(() => ({}))) as {
      success?: boolean;
      reference?: string;
      confirmationSent?: boolean;
      error?: string;
      fieldErrors?: PecbEnrolErrors;
    };
    setSubmitting(false);

    if (res.ok && payload.success && payload.reference) {
      const levelLabel = pecbLevelLabel(form.level);
      setSuccess({
        reference: payload.reference,
        title: pecbRequestTitle({
          course: course ?? null,
          standardLabel: isOther ? form.otherStandard.trim() : (standard?.standard ?? ""),
          level: form.level,
          levelLabel,
        }),
        format: formatLabel(form.format as PecbFormat),
        email: form.email.trim(),
        confirmationSent: payload.confirmationSent !== false,
      });
      return;
    }
    if (res.status === 400 && payload.fieldErrors) {
      setErrors(payload.fieldErrors);
      setShowSummary(true);
      focusLater(() => summaryRef.current);
      return;
    }
    setAlert({
      title: res.status === 429 ? "Too many requests" : "Your request wasn't sent",
      detail:
        payload.error ||
        "Something went wrong on our side. Please try again in a moment. Your answers are still here.",
    });
    focusLater(() => alertRef.current);
  };

  const startAnother = () => {
    setForm((prev) => ({ ...prev, standard: "", otherStandard: "", level: "", format: "", message: "" }));
    setSuccess(null);
    focusField(id("standard"));
  };

  if (success) {
    return (
      <SuccessPanel innerRef={successRef} title="Enrolment request received">
        <p>
          Thank you. Your reference is{" "}
          <strong className="font-mono tracking-wide text-slate-900">{success.reference}</strong>.
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-lg border border-teal-100 bg-white/70 px-4 py-3 text-sm">
          <dt className="text-slate-500">Course</dt>
          <dd className="font-medium text-slate-900">{success.title}</dd>
          <dt className="text-slate-500">Format</dt>
          <dd className="font-medium text-slate-900">{success.format}</dd>
        </dl>
        <p>Our team will contact you to confirm the next dates, the format and a quote.</p>
        <p>
          {success.confirmationSent ? (
            <>
              A confirmation is on its way to <strong>{success.email}</strong>. If you
              don&apos;t see it, check your spam folder.
            </>
          ) : (
            <>
              We couldn&apos;t send a confirmation email, but your request has reached
              us. Questions? Message us on{" "}
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-teal-800 underline underline-offset-2"
              >
                WhatsApp
              </a>
              .
            </>
          )}
        </p>
        <button
          type="button"
          onClick={startAnother}
          className="mt-1 inline-flex items-center rounded-lg border border-teal-300 bg-white px-4 py-2.5 text-sm font-medium text-teal-800 transition-colors hover:border-teal-500 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/20"
        >
          Enrol on another course
        </button>
      </SuccessPanel>
    );
  }

  const text = (
    name: "name" | "email" | "phone" | "organisation" | "otherStandard",
    options: {
      type?: string;
      autoComplete?: string;
      inputMode?: "email" | "tel" | "text";
      placeholder?: string;
      hint?: string;
      maxLength: number;
      className?: string;
    },
  ) => (
    <Field
      id={id(name)}
      label={LABELS[name]}
      required
      hint={options.hint}
      error={errors[name]}
      className={options.className}
    >
      <input
        id={id(name)}
        name={name}
        type={options.type ?? "text"}
        autoComplete={options.autoComplete}
        inputMode={options.inputMode}
        placeholder={options.placeholder}
        maxLength={options.maxLength}
        required
        aria-required
        value={form[name]}
        onChange={(e) => update(name, e.target.value)}
        onBlur={() => onBlur(name)}
        {...describe(id(name), { error: errors[name], hint: Boolean(options.hint) })}
        className={controlClass(Boolean(errors[name]))}
        style={sans}
      />
    </Field>
  );

  const levelHint = !form.standard
    ? undefined
    : form.standard === "iso-iec-17025"
      ? "PECB's ISO/IEC 17025 assessor course is called Lead Assessor. Not sure? Choose Not sure yet."
      : "Not sure which level fits? Choose Not sure yet and we will advise.";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      aria-label="Get enrolled on a PECB course"
      className="relative space-y-6"
    >
      {showSummary && (
        <ErrorSummary id={id("summary")} items={errorItems} innerRef={summaryRef} />
      )}
      {alert && (
        <FormAlert innerRef={alertRef} title={alert.title}>
          <p>{alert.detail}</p>
          <p className="mt-1">
            You can also message us on{" "}
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2"
            >
              WhatsApp {CONTACT.phoneDisplay}
            </a>
            .
          </p>
        </FormAlert>
      )}

      <Honeypot
        id={id(PECB_ENROL_HONEYPOT_FIELD)}
        name={PECB_ENROL_HONEYPOT_FIELD}
        value={honeypot}
        onChange={setHoneypot}
      />

      <FormSection title="Training">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id={id("standard")}
            label={LABELS.standard}
            required
            hint={standard?.topic}
            error={errors.standard}
          >
            <Select
              id={id("standard")}
              name="standard"
              required
              aria-required
              value={form.standard}
              onChange={(e) => update("standard", e.target.value)}
              onBlur={() => onBlur("standard")}
              invalid={Boolean(errors.standard)}
              {...describe(id("standard"), { error: errors.standard, hint: Boolean(standard) })}
            >
              <option value="">Choose a standard</option>
              {PECB_STANDARD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>

          {isOther &&
            text("otherStandard", {
              placeholder: "e.g. ISO 50001",
              hint: "Tell us the standard. We will confirm whether PECB offers a course for it.",
              maxLength: PECB_ENROL_LIMITS.otherStandard,
              className: "sm:order-last sm:col-span-2",
            })}

          <Field
            id={id("level")}
            label={LABELS.level}
            required
            hint={levelHint}
            error={errors.level}
          >
            <Select
              id={id("level")}
              name="level"
              required
              aria-required
              disabled={levels.length === 0}
              value={form.level}
              onChange={(e) => update("level", e.target.value)}
              onBlur={() => onBlur("level")}
              invalid={Boolean(errors.level)}
              {...describe(id("level"), { error: errors.level, hint: Boolean(levelHint) })}
            >
              <option value="">{levels.length === 0 ? "Choose a standard first" : "Choose a level"}</option>
              {levels.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <CoursePreview
          standard={form.standard}
          level={form.level}
          courseTitle={course?.title}
          courseSummary={course?.summary}
          pecbUrl={course?.pecbUrl ?? standard?.pecbUrl}
        />

        <ChoiceCards
          id={id("format")}
          name="format"
          legend={LABELS.format}
          required
          options={PECB_FORMATS}
          value={form.format}
          error={errors.format}
          onChange={(value) => update("format", value)}
        />
      </FormSection>

      <FormSection title="Your details">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {text("name", { autoComplete: "name", maxLength: PECB_ENROL_LIMITS.name })}
          {text("email", {
            type: "email",
            autoComplete: "email",
            inputMode: "email",
            placeholder: "name@example.com",
            maxLength: PECB_ENROL_LIMITS.email,
          })}
          {text("phone", {
            type: "tel",
            autoComplete: "tel",
            inputMode: "tel",
            placeholder: "+256 7XX XXXXXX",
            hint: "Include the country code. WhatsApp is fine.",
            maxLength: PECB_ENROL_LIMITS.phone,
          })}
          {text("organisation", {
            autoComplete: "organization",
            placeholder: "Company or institution",
            hint: "Enrolling yourself? Write Individual.",
            maxLength: PECB_ENROL_LIMITS.organisation,
          })}
        </div>
      </FormSection>

      <FormSection title="Anything else">
        <Field
          id={id("message")}
          label={LABELS.message}
          hint="Number of learners, preferred dates or any questions."
          error={errors.message}
          counter={
            <span
              aria-hidden="true"
              className={form.message.length > PECB_ENROL_LIMITS.message * 0.9 ? "text-amber-700" : undefined}
            >
              {form.message.length.toLocaleString("en")} / {PECB_ENROL_LIMITS.message.toLocaleString("en")}
            </span>
          }
        >
          <textarea
            id={id("message")}
            name="message"
            rows={4}
            maxLength={PECB_ENROL_LIMITS.message}
            value={form.message}
            onChange={(e) => update("message", e.target.value)}
            onBlur={() => onBlur("message")}
            {...describe(id("message"), { error: errors.message, hint: true })}
            className={controlClass(Boolean(errors.message), "resize-y min-h-28")}
            style={sans}
          />
        </Field>
      </FormSection>

      <div className="flex flex-col gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <SubmitButton loading={submitting} loadingLabel="Sending your request" className="w-full sm:w-auto">
          Send enrolment request
        </SubmitButton>
        <p className="text-xs leading-relaxed text-slate-500 sm:max-w-xs sm:text-right" style={sans}>
          Fields marked <span className="text-teal-700">*</span> are required. See our{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-slate-700">
            privacy policy
          </Link>
          . Prefer to chat?{" "}
          <a
            href={WHATSAPP}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 underline underline-offset-2 hover:text-slate-700"
          >
            <MessageCircle size={12} aria-hidden="true" />
            WhatsApp
          </a>
        </p>
      </div>
    </form>
  );
}

function CoursePreview({
  standard,
  level,
  courseTitle,
  courseSummary,
  pecbUrl,
}: {
  standard: string;
  level: string;
  courseTitle?: string;
  courseSummary?: string;
  pecbUrl?: string;
}) {
  if (!standard) return null;
  let title: string;
  let body: string;
  if (courseTitle && courseSummary) {
    title = `PECB ${courseTitle}`;
    body = courseSummary;
  } else if (standard === PECB_OTHER_STANDARD) {
    title = "Another PECB course";
    body = "Tell us the standard above and we will confirm the PECB course that fits.";
  } else if (level === PECB_LEVEL_NOT_SURE) {
    title = "Not sure which level?";
    body = "We will recommend a level based on your role and experience.";
  } else {
    return null;
  }
  const href = pecbUrl ?? PECB_INDIVIDUALS_URL;
  return (
    <div
      className="rounded-lg border border-teal-100 bg-teal-50/60 px-4 py-3.5"
      style={sans}
      aria-live="polite"
    >
      <p className="text-sm font-semibold text-slate-900">{title}</p>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{body}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-teal-700 underline underline-offset-4 hover:text-teal-800"
      >
        {courseTitle ? "Course details on pecb.com" : "PECB courses on pecb.com"}
        <ExternalLink size={13} aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </div>
  );
}
