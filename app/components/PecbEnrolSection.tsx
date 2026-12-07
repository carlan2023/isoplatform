import { Mail, MapPin, MessageCircle } from "lucide-react";
import PecbEnrolForm from "@/app/components/PecbEnrolForm";
import { PECB_ENROL_SECTION_ID } from "@/lib/pecb-courses";
import { CONTACT } from "@/lib/site";

const sans = { fontFamily: "var(--font-geist-sans), sans-serif" } as const;

const MAILTO = `mailto:${CONTACT.email}?subject=${encodeURIComponent(
  "PECB training: enrolment",
)}`;
const WHATSAPP = `${CONTACT.whatsapp}?text=${encodeURIComponent(
  "Hi NAM QMS, I'd like to enrol on a PECB course",
)}`;

export default function PecbEnrolSection({
  heading = "Get enrolled",
  lead,
  defaultCourse,
}: {
  heading?: string;
  lead: string;
  /** Course slug to preselect, e.g. on that course's own page. */
  defaultCourse?: string;
}) {
  return (
    <section
      id={PECB_ENROL_SECTION_ID}
      className="scroll-mt-24 border-b border-slate-100"
      style={{ backgroundColor: "#f0fdfa" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 md:py-20 grid lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4">
            {heading}
          </h2>
          <p className="text-slate-600 leading-relaxed mb-6" style={sans}>
            {lead}
          </p>
          <p className="text-sm text-slate-600 leading-relaxed mb-6" style={sans}>
            PECB-certified training delivered by NAM QMS. NAM QMS is a PECB
            training partner. Exams and certification are run by PECB.
          </p>
          <ul className="space-y-3 text-sm text-slate-700" style={sans}>
            <li>
              <a
                href={WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 hover:text-teal-700"
              >
                <MessageCircle size={16} className="text-teal-600 shrink-0" aria-hidden="true" />
                WhatsApp {CONTACT.phoneDisplay}
              </a>
            </li>
            <li>
              <a href={MAILTO} className="inline-flex items-center gap-3 hover:text-teal-700">
                <Mail size={16} className="text-teal-600 shrink-0" aria-hidden="true" />
                {CONTACT.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <MapPin size={16} className="text-teal-600 shrink-0" aria-hidden="true" />
              {CONTACT.location}
            </li>
          </ul>
        </div>
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 sm:p-8 shadow-sm">
          <PecbEnrolForm defaultCourse={defaultCourse} />
        </div>
      </div>
    </section>
  );
}
