// Shared building blocks for the public forms (PECB enrolment, consultation,
// certification application), so they look and behave the same: visible
// labels, hints and errors wired through aria-describedby, 16px controls on
// mobile (no iOS zoom), and clear loading, error and success states.

import type { ReactNode, Ref, SelectHTMLAttributes } from "react";
import { AlertCircle, ArrowRight, CheckCircle2, ChevronDown, Loader2 } from "lucide-react";

export const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;
export const TEAL = "#0d9488";

export const hintId = (id: string) => `${id}-hint`;
export const errorId = (id: string) => `${id}-error`;

/** aria props for a control with an optional hint and error. */
export function describe(
  id: string,
  { error, hint }: { error?: string; hint?: boolean },
): { "aria-invalid"?: true; "aria-describedby"?: string } {
  const ids = [hint ? hintId(id) : "", error ? errorId(id) : ""].filter(Boolean);
  return {
    "aria-invalid": error ? true : undefined,
    "aria-describedby": ids.length ? ids.join(" ") : undefined,
  };
}

export function controlClass(invalid: boolean, extra = ""): string {
  return [
    "block w-full rounded-lg border bg-white px-3.5 py-3 text-base sm:text-sm text-slate-900",
    "placeholder:text-slate-400 shadow-sm shadow-slate-900/[0.03] transition-colors",
    "focus:outline-none focus:ring-4",
    "disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400",
    invalid
      ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
      : "border-slate-300 hover:border-slate-400 focus:border-teal-600 focus:ring-teal-600/15",
    extra,
  ].join(" ");
}

export function RequiredMark({ required }: { required?: boolean }) {
  return required ? (
    <span className="text-teal-700" aria-hidden="true">
      {" "}
      *
    </span>
  ) : (
    <span className="font-normal text-slate-400"> (optional)</span>
  );
}

export function FieldError({ id, children }: { id: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p
      id={errorId(id)}
      className="mt-1.5 flex items-start gap-1.5 text-[13px] leading-snug text-red-700"
      style={sans}
    >
      <AlertCircle size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

export function Field({
  id,
  label,
  required,
  hint,
  error,
  counter,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  error?: string;
  /** Shown right-aligned under the control, e.g. a character count. */
  counter?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-800"
        style={sans}
      >
        {label}
        <RequiredMark required={required} />
      </label>
      {children}
      {(hint || counter) && (
        <div className="mt-1.5 flex items-start justify-between gap-3 text-xs text-slate-500" style={sans}>
          {hint ? <p id={hintId(id)}>{hint}</p> : <span />}
          {counter}
        </div>
      )}
      <FieldError id={id}>{error}</FieldError>
    </div>
  );
}

/** Native select with the site's control styling and a chevron. */
export function Select({
  invalid,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { invalid: boolean }) {
  return (
    <div className="relative">
      <select
        {...props}
        className={controlClass(invalid, `appearance-none pr-10 ${className}`)}
        style={sans}
      >
        {children}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
    </div>
  );
}

export type ChoiceOption = { value: string; label: string; description?: string };

/** Radio group shown as cards; arrow keys move between options natively. */
export function ChoiceCards({
  id,
  name,
  legend,
  required,
  options,
  value,
  error,
  onChange,
  disabled,
}: {
  id: string;
  name: string;
  legend: ReactNode;
  required?: boolean;
  options: readonly ChoiceOption[];
  value: string;
  error?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={error ? errorId(id) : undefined}
      className="focus:outline-none"
    >
      <legend className="mb-1.5 block text-sm font-medium text-slate-800" style={sans}>
        {legend}
        <RequiredMark required={required} />
      </legend>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" style={sans}>
        {options.map((option, index) => {
          const checked = value === option.value;
          const optionId = `${id}-${index}`;
          return (
            <label
              key={option.value}
              htmlFor={optionId}
              className={`relative flex cursor-pointer select-none items-start gap-3 rounded-lg border px-4 py-3 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-teal-600/15 ${
                checked
                  ? "border-teal-600 bg-teal-50/70"
                  : error
                    ? "border-red-400 bg-white hover:border-red-500"
                    : "border-slate-300 bg-white hover:border-slate-400"
              } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
            >
              <input
                id={optionId}
                type="radio"
                name={name}
                value={option.value}
                checked={checked}
                disabled={disabled}
                required={required}
                onChange={(e) => onChange(e.target.value)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-teal-600"
              />
              <span className="min-w-0">
                <span className={`block text-sm font-medium ${checked ? "text-teal-900" : "text-slate-800"}`}>
                  {option.label}
                </span>
                {option.description && (
                  <span className="mt-0.5 block text-xs text-slate-500">{option.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      <FieldError id={id}>{error}</FieldError>
    </fieldset>
  );
}

/** A titled group of fields. */
export function FormSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <fieldset className="space-y-4 border-t border-slate-200 pt-6 first-of-type:border-t-0 first-of-type:pt-0">
      <legend className="float-left w-full">
        <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-teal-700" style={sans}>
          {title}
        </span>
        {description && (
          <span className="mt-1 block text-sm text-slate-500" style={sans}>
            {description}
          </span>
        )}
      </legend>
      <div className="clear-both space-y-4">{children}</div>
    </fieldset>
  );
}

export type SummaryItem = { id: string; label: string; message: string };
// Messages name their field ("Enter your full name."), so the summary lists
// only the message; `label` stays for callers that log or test the items.

/** Lists the problems after a failed submit, with links that focus each field. */
export function ErrorSummary({
  id,
  items,
  innerRef,
}: {
  id: string;
  items: readonly SummaryItem[];
  innerRef?: Ref<HTMLDivElement>;
}) {
  if (items.length === 0) return null;
  return (
    <div
      ref={innerRef}
      tabIndex={-1}
      role="alert"
      aria-labelledby={`${id}-title`}
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 focus:outline-none focus:ring-4 focus:ring-red-500/15"
      style={sans}
    >
      <p id={`${id}-title`} className="flex items-center gap-2 text-sm font-semibold text-red-800">
        <AlertCircle size={16} aria-hidden="true" />
        {items.length === 1
          ? "Please check 1 field"
          : `Please check ${items.length} fields`}
      </p>
      <ul className="mt-2 space-y-1 pl-6 text-sm text-red-700">
        {items.map((item) => (
          <li key={item.id} className="list-disc">
            <a
              href={`#${item.id}`}
              className="underline underline-offset-2 hover:text-red-900"
              onClick={(event) => {
                event.preventDefault();
                focusField(item.id);
              }}
            >
              {item.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Server or network problem, with an optional way out. */
export function FormAlert({
  innerRef,
  title,
  children,
}: {
  innerRef?: Ref<HTMLDivElement>;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div
      ref={innerRef}
      tabIndex={-1}
      role="alert"
      className="rounded-lg border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700 focus:outline-none focus:ring-4 focus:ring-red-500/15"
      style={sans}
    >
      <p className="flex items-center gap-2 font-semibold text-red-800">
        <AlertCircle size={16} aria-hidden="true" />
        {title}
      </p>
      {children && <div className="mt-1 pl-6">{children}</div>}
    </div>
  );
}

export function SubmitButton({
  loading,
  loadingLabel,
  children,
  className = "",
}: {
  loading: boolean;
  loadingLabel: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      aria-disabled={loading}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-7 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-teal-600/30 disabled:cursor-wait disabled:opacity-80 ${className}`}
      style={{ backgroundColor: TEAL, ...sans }}
    >
      {loading ? (
        <>
          <Loader2 size={16} className="animate-spin motion-reduce:animate-none" aria-hidden="true" />
          {loadingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight size={16} aria-hidden="true" />
        </>
      )}
    </button>
  );
}

export function SuccessPanel({
  innerRef,
  title,
  children,
}: {
  innerRef?: Ref<HTMLDivElement>;
  title: string;
  children: ReactNode;
}) {
  return (
    <div
      ref={innerRef}
      tabIndex={-1}
      role="status"
      aria-live="polite"
      className="rounded-xl border border-teal-200 bg-teal-50 p-6 focus:outline-none sm:p-8"
    >
      <div className="mb-4 flex items-center gap-3">
        <CheckCircle2 className="shrink-0 text-teal-600" size={28} aria-hidden="true" />
        <h3 className="text-2xl font-bold text-slate-900">{title}</h3>
      </div>
      <div className="space-y-3 text-slate-600" style={sans}>
        {children}
      </div>
    </div>
  );
}

/** Off-screen field bots fill in and people never see. */
export function Honeypot({
  id,
  name,
  value,
  onChange,
}: {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div aria-hidden="true" className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
      <label htmlFor={id}>Leave this field empty</label>
      <input
        id={id}
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

/** Scrolls a field into view and focuses it (first radio for a group). */
export function focusField(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el) return;
    const target =
      el.tagName === "FIELDSET"
        ? (el.querySelector<HTMLInputElement>("input:checked, input") ?? el)
        : el;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    target.focus({ preventScroll: true });
  });
}

/** Focuses a banner after it renders. */
export function focusLater(el: () => HTMLElement | null) {
  requestAnimationFrame(() => {
    const node = el();
    if (!node) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    node.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    node.focus({ preventScroll: true });
  });
}
