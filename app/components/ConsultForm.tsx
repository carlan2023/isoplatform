"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  CONSULT_FIELD_ORDER,
  CONSULT_HONEYPOT_FIELD,
  CONSULT_LIMITS,
  CONSULT_STANDARD_GROUPS,
  validateConsult,
  type ConsultErrors,
  type ConsultField,
} from "@/lib/consult";
import { CONTACT } from "@/lib/site";
import {
  ErrorSummary,
  Field,
  FormAlert,
  Honeypot,
  Select,
  SubmitButton,
  SuccessPanel,
  controlClass,
  describe,
  focusLater,
  sans,
} from "@/app/components/form-kit";

type FormState = Record<ConsultField, string>;

const LABELS: Record<ConsultField, string> = {
  name: "Full name",
  company: "Company",
  email: "Work email",
  phone: "Phone / WhatsApp",
  standard: "Standard",
  message: "How can we help?",
};

const ALL_OPTIONS = CONSULT_STANDARD_GROUPS.flatMap((group) => group.options);

const validate = (form: FormState): ConsultErrors => {
  const result = validateConsult(form);
  return result.ok ? {} : result.errors;
};

export default function ConsultForm({
  defaultStandard = "",
}: {
  /** Preselect the standard dropdown (e.g. from a certification landing page). */
  defaultStandard?: string;
}) {
  const uid = useId();
  const id = (name: string) => `${uid}-${name}`;
  const [form, setForm] = useState<FormState>({
    name: "",
    company: "",
    email: "",
    phone: "",
    standard: ALL_OPTIONS.includes(defaultStandard) ? defaultStandard : "",
    message: "",
  });
  const [honeypot, setHoneypot] = useState("");
  const [errors, setErrors] = useState<ConsultErrors>({});
  const [showSummary, setShowSummary] = useState(false);
  const [alert, setAlert] = useState<{ title: string; detail: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState<{ note: string } | null>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) focusLater(() => successRef.current);
  }, [sent]);

  const update = (name: ConsultField, value: string) => {
    const next = { ...form, [name]: value };
    setForm(next);
    setAlert(null);
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: validate(next)[name] }));
  };

  const onBlur = (name: ConsultField) => {
    if (!form[name] && !errors[name]) return;
    setErrors((prev) => ({ ...prev, [name]: validate(form)[name] }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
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
    setLoading(true);
    try {
      const res = await fetch("/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          [CONSULT_HONEYPOT_FIELD]: honeypot,
          pageUri: window.location.href,
          pageName: document.title,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        note?: string;
        fieldErrors?: ConsultErrors;
      };
      if (res.ok) {
        setSent({ note: data.note ?? "" });
      } else if (res.status === 400 && data.fieldErrors) {
        setErrors(data.fieldErrors);
        setShowSummary(true);
        focusLater(() => summaryRef.current);
      } else {
        setAlert({
          title: res.status === 429 ? "Too many requests" : "Your enquiry wasn't sent",
          detail:
            data.error ||
            "Something went wrong on our side. Please try again in a moment. Your answers are still here.",
        });
        focusLater(() => alertRef.current);
      }
    } catch (err) {
      console.error("[consult] submit failed:", err);
      setAlert({
        title: "We couldn't reach our server",
        detail: "Check your connection and try again. Your answers are still here.",
      });
      focusLater(() => alertRef.current);
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SuccessPanel innerRef={successRef} title="Enquiry received">
        <p>
          {sent.note ||
            "Thank you. We'll be in touch within 24 hours. Check your inbox for a confirmation."}
        </p>
        <p>
          Need us sooner? Message us on{" "}
          <a
            href={CONTACT.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-teal-800 underline underline-offset-2"
          >
            WhatsApp {CONTACT.phoneDisplay}
          </a>
          .
        </p>
      </SuccessPanel>
    );
  }

  const input = (
    name: Exclude<ConsultField, "standard" | "message">,
    opts: {
      type?: string;
      autoComplete: string;
      inputMode?: "email" | "tel" | "text";
      placeholder?: string;
      required?: boolean;
    },
  ) => (
    <Field id={id(name)} label={LABELS[name]} required={opts.required} error={errors[name]}>
      <input
        id={id(name)}
        name={name}
        type={opts.type ?? "text"}
        autoComplete={opts.autoComplete}
        inputMode={opts.inputMode}
        placeholder={opts.placeholder}
        required={opts.required}
        aria-required={opts.required || undefined}
        maxLength={CONSULT_LIMITS[name]}
        value={form[name]}
        onChange={(e) => update(name, e.target.value)}
        onBlur={() => onBlur(name)}
        {...describe(id(name), { error: errors[name] })}
        className={controlClass(Boolean(errors[name]))}
        style={sans}
      />
    </Field>
  );

  const summaryItems = CONSULT_FIELD_ORDER.filter((name) => errors[name]).map((name) => ({
    id: id(name),
    label: LABELS[name],
    message: errors[name] as string,
  }));

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={loading}
      aria-label="Book a free consultation"
      className="relative space-y-4"
    >
      {showSummary && <ErrorSummary id={id("summary")} items={summaryItems} innerRef={summaryRef} />}
      {alert && (
        <FormAlert innerRef={alertRef} title={alert.title}>
          <p>{alert.detail}</p>
          <p className="mt-1">
            You can also message us on{" "}
            <a
              href={CONTACT.whatsapp}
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
        id={id(CONSULT_HONEYPOT_FIELD)}
        name={CONSULT_HONEYPOT_FIELD}
        value={honeypot}
        onChange={setHoneypot}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {input("name", { autoComplete: "name", required: true })}
        {input("company", { autoComplete: "organization", required: true })}
        {input("email", {
          type: "email",
          autoComplete: "email",
          inputMode: "email",
          placeholder: "name@company.com",
          required: true,
        })}
        {input("phone", {
          type: "tel",
          autoComplete: "tel",
          inputMode: "tel",
          placeholder: "+256 7XX XXXXXX",
        })}
      </div>

      <Field id={id("standard")} label={LABELS.standard} required error={errors.standard}>
        <Select
          id={id("standard")}
          name="standard"
          required
          aria-required
          value={form.standard}
          onChange={(e) => update("standard", e.target.value)}
          onBlur={() => onBlur("standard")}
          invalid={Boolean(errors.standard)}
          {...describe(id("standard"), { error: errors.standard })}
        >
          <option value="">Which standard are you pursuing?</option>
          {CONSULT_STANDARD_GROUPS.map((group) =>
            group.label ? (
              <optgroup key={group.label} label={group.label}>
                {group.options.map((option) => (
                  <option key={option}>{option}</option>
                ))}
              </optgroup>
            ) : (
              group.options.map((option) => <option key={option}>{option}</option>)
            ),
          )}
        </Select>
      </Field>

      <Field
        id={id("message")}
        label={LABELS.message}
        required
        hint="Your organisation, where you are in the certification journey and any deadlines."
        error={errors.message}
      >
        <textarea
          id={id("message")}
          name="message"
          rows={4}
          required
          aria-required
          maxLength={CONSULT_LIMITS.message}
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          onBlur={() => onBlur("message")}
          {...describe(id("message"), { error: errors.message, hint: true })}
          className={controlClass(Boolean(errors.message), "resize-y min-h-28")}
          style={sans}
        />
      </Field>

      <SubmitButton loading={loading} loadingLabel="Sending your enquiry" className="w-full">
        Send enquiry
      </SubmitButton>
      <p className="text-center text-xs leading-relaxed text-slate-500" style={sans}>
        Fields marked <span className="text-teal-700">*</span> are required. See our{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-slate-700">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
