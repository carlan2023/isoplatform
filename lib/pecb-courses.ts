// PECB courses NAM QMS offers as a PECB training partner. Every `pecbUrl` was
// checked against pecb.com (HTTP 200 on the course or standard page itself).
// If PECB moves a page, link PECB_INDIVIDUALS_URL instead of guessing a path.
//
// Keep this list factual: no dates, fees, trainer names or accreditations.
// Course and exam durations, credentials, CPD credits and audiences come only
// from the official PECB brochure for that course (public/brochures/pecb).
// Courses without a supplied brochure carry no facts and no brochure link.

import { PECB_TRAINING_PATH } from "./pecb";
import { SITE_NAME, SITE_URL, abs } from "./site";

export const PECB_INDIVIDUALS_URL =
  "https://pecb.com/en/education-and-certification-for-individuals";

export const PECB_ENROL_SECTION_ID = "get-enrolled";
export const PECB_COURSES_SECTION_ID = "courses";
export const PECB_EXAM_SECTION_ID = "exam-and-certification";
/** Window event a "Get enrolled" button fires to preselect a course in the form. */
export const PECB_SELECT_COURSE_EVENT = "pecb-enrol:select-course";

export const PECB_BROCHURE_DIR = "/brochures/pecb";
export const PECB_BROCHURES_PATH = `${PECB_TRAINING_PATH}/brochures`;

export type PecbCourseLevel =
  | "Foundation"
  | "Transition"
  | "Risk Manager"
  | "Emerging Risks Manager"
  | "Lead Implementer"
  | "Lead Auditor"
  | "Lead Assessor"
  | "Lead Risk Manager"
  | "Lead Project Manager";

/** Foundation first, then the practitioner and lead roles, as PECB lays out its paths. */
export const PECB_LEVEL_ORDER: readonly PecbCourseLevel[] = [
  "Foundation",
  "Transition",
  "Risk Manager",
  "Emerging Risks Manager",
  "Lead Implementer",
  "Lead Auditor",
  "Lead Assessor",
  "Lead Risk Manager",
  "Lead Project Manager",
];

export const PECB_LEVEL_BLURB: Record<PecbCourseLevel, string> = {
  Foundation: "Introduction to the standard",
  Transition: "Move to the latest edition of the standard",
  "Risk Manager": "Apply the risk management process",
  "Emerging Risks Manager": "Identify and manage emerging risks",
  "Lead Implementer": "Implement and manage the system",
  "Lead Auditor": "Plan, conduct and lead audits",
  "Lead Assessor": "Plan and lead laboratory assessments",
  "Lead Risk Manager": "Lead a risk management framework and process",
  "Lead Project Manager": "Lead project teams and deliver projects",
};

/** Facts printed in the official PECB brochure for a course. */
export type PecbCourseFacts = {
  courseDuration: string;
  examDuration: string;
  /** The credential the brochure says you can apply for after the exam. */
  credential: string;
  cpdCredits: number;
  /** "Who should attend?" in the brochure. */
  audience: readonly string[];
  /** True when the brochure states there are no prerequisites. */
  noPrerequisites?: boolean;
};

export type PecbStandard = {
  /** Path segment on pecb.com, also used as the form value, e.g. "iso-iec-27001". */
  id: string;
  standard: string;
  /** Short topic for dropdowns, e.g. "Quality management". */
  topic: string;
  pecbUrl: string;
};

export type PecbCourse = {
  slug: string;
  standardId: string;
  standard: string;
  level: PecbCourseLevel;
  title: string;
  summary: string;
  pecbUrl: string;
  /** This course's page on the NAM QMS site. */
  path: string;
  /** Public URL path of the PECB brochure, when one was supplied. */
  brochure?: string;
  facts?: PecbCourseFacts;
};

type CourseInfo = {
  title?: string;
  summary?: string;
  /** pecb.com path below PECB_INDIVIDUALS_URL, when it differs from `<id>/<slug>`. */
  pecbPath?: string;
  /** File name in public/brochures/pecb. Defaults to `<slug>.pdf` when facts exist. */
  brochure?: string;
  facts?: PecbCourseFacts;
};

type StandardInfo = Omit<PecbStandard, "pecbUrl"> & {
  /** What the course covers, e.g. "a quality management system (QMS)". */
  system: string;
  levels: readonly PecbCourseLevel[];
  /** pecb.com path below PECB_INDIVIDUALS_URL, when it differs from the id. */
  pecbPath?: string;
  courses?: Partial<Record<PecbCourseLevel, CourseInfo>>;
};

const EXAM_NOTE = "After the course you can sit the PECB certification exam.";
const MANAGEMENT_LEVELS = ["Lead Auditor", "Lead Implementer", "Foundation"] as const;

const LEAD = { courseDuration: "5 days", examDuration: "3 hours", cpdCredits: 31 } as const;
const FOUNDATION = {
  courseDuration: "2 days",
  examDuration: "1 hour",
  cpdCredits: 14,
  noPrerequisites: true,
} as const;
const TRANSITION = { courseDuration: "2 days", examDuration: "1 hour", cpdCredits: 14 } as const;

const STANDARD_INFO: readonly StandardInfo[] = [
  {
    id: "iso-9001",
    standard: "ISO 9001",
    topic: "Quality management",
    system: "a quality management system (QMS)",
    levels: [...MANAGEMENT_LEVELS, "Transition"],
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 9001 Lead Auditor",
          audience: [
            "Auditors seeking to perform and lead QMS audits",
            "Managers or consultants seeking to master the QMS audit process",
            "Individuals responsible for maintaining conformity to the requirements of ISO 9001 in an organization",
            "Technical experts seeking to prepare for QMS audits",
            "Expert advisors in quality management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 9001 Lead Implementer",
          audience: [
            "Managers and personnel responsible for implementing, maintaining, or improving a QMS based on ISO 9001 requirements",
            "Project managers and members of QMS implementation and operation teams",
            "Personnel responsible for product and service quality and the fulfillment of customer requirements",
            "Consultants and advisors supporting organizations in quality management and preparation for certification",
            "Professionals seeking in-depth knowledge of ISO 9001 requirements",
            "Individuals aspiring to pursue a career in quality management",
          ],
        },
      },
      Transition: {
        title: "ISO 9001:2026 Transition",
        summary: `Learn the differences between the previous and the new edition of ISO 9001 and how to move a quality management system (QMS) to the new edition. ${EXAM_NOTE}`,
        facts: {
          ...TRANSITION,
          credential: "PECB Certified ISO 9001:2026 Transition",
          audience: [
            "Individuals seeking to remain up to date with the requirements of ISO 9001",
            "Individuals seeking to understand the differences between ISO 9001:2015 and ISO 9001:2026",
            "Individuals responsible for transitioning a QMS from ISO 9001:2015 to ISO 9001:2026",
            "Managers, auditors, trainers, and consultants involved in maintaining or auditing a QMS",
            "Quality professionals wishing to update their ISO 9001 certificates",
          ],
        },
      },
    },
  },
  {
    id: "iso-14001",
    standard: "ISO 14001",
    topic: "Environmental management",
    system: "an environmental management system (EMS)",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-45001",
    standard: "ISO 45001",
    topic: "Occupational health and safety",
    system: "an occupational health and safety management system",
    levels: MANAGEMENT_LEVELS,
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 45001 Lead Auditor",
          audience: [
            "Auditors interested in performing and leading OH&S MS certification audits",
            "Managers or consultants interested in advancing their knowledge of the OH&S MS audit process",
            "Internal auditors and individuals responsible for maintaining conformity to the requirements of ISO 45001",
            "Technical experts interested in preparing for an OH&S MS audit",
            "Expert advisors in occupational health and safety management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 45001 Lead Implementer",
          audience: [
            "Individuals responsible for maintaining and improving the workplace safety",
            "Occupational health and safety officers, consultants, and advisors",
            "Individuals responsible for maintaining the conformity of OH&S MS to ISO 45001 requirements",
            "Members of OH&S teams",
            "Individuals aspiring to pursue a career as OH&S MS implementers, consultants, or officers",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certified ISO 45001 Foundation",
          audience: [
            "Managers and consultants seeking to get acquainted with the basic concepts of occupational health and safety",
            "Individuals that want to create safer and healthier workplaces in their organizations",
            "Individuals interested in getting acquainted with the main requirements of ISO 45001 for an OH&S MS",
            "Individuals interested in pursuing a career in occupational health and safety",
          ],
        },
      },
    },
  },
  {
    id: "iso-22000",
    standard: "ISO 22000",
    topic: "Food safety",
    system: "a food safety management system (FSMS)",
    levels: MANAGEMENT_LEVELS,
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 22000 Lead Auditor",
          audience: [
            "Auditors seeking to perform and lead FSMS audits",
            "Managers or consultants seeking to master the FSMS audit process",
            "Individuals responsible for maintaining conformity to the requirements of ISO 22000 in an organization",
            "Technical experts seeking to prepare for FSMS audits",
            "Expert advisors in food safety management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 22000 Lead Implementer",
          audience: [
            "Managers or consultants involved in food safety management",
            "Expert advisors seeking to master the implementation of a food safety management system",
            "Individuals responsible for maintaining conformance with ISO 22000 requirements",
            "FSMS team members",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "Certificate Holder in ISO 22000 Foundation",
          audience: [
            "Managers and advisors seeking knowledge about the basic concepts and principles of food safety management",
            "Professionals interested in understanding ISO 22000 requirements and their application",
            "Individuals involved in food production, handling, or safety-related responsibilities",
            "Individuals aiming to build a career in food safety management or ISO 22000 implementation",
          ],
        },
      },
    },
  },
  {
    id: "iso-iec-27001",
    standard: "ISO/IEC 27001",
    topic: "Information security",
    system: "an information security management system (ISMS)",
    levels: [...MANAGEMENT_LEVELS, "Transition"],
    courses: {
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 27001 Lead Implementer",
          audience: [
            "Managers or consultants involved in and/or concerned with the implementation of an information security management system in an organization",
            "Project managers, consultants, or expert advisers seeking to master the implementation of an information security management system",
            "Individuals responsible to maintain conformity with the ISMS requirements within an organization",
            "Members of the ISMS team",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certificate Holder in ISO/IEC 27001:2022 Foundation",
          audience: [
            "Managers and consultants seeking to know more about information security",
            "Professionals wishing to get acquainted with ISO/IEC 27001:2022 requirements for an ISMS",
            "Individuals engaged in or responsible for information security activities in their organization",
            "Individuals wishing to pursue a career in information security",
          ],
        },
      },
      Transition: {
        title: "ISO/IEC 27001:2022 Transition",
        summary: `Learn the differences between the previous and the current edition of ISO/IEC 27001 and how to move an information security management system (ISMS) to the current edition. ${EXAM_NOTE}`,
        brochure: "iso-iec-27001-2022-transition.pdf",
        facts: {
          ...TRANSITION,
          credential: "PECB Certified ISO/IEC 27001 Transition",
          audience: [
            "Individuals seeking to remain up to date with ISO/IEC 27001 requirements for an ISMS",
            "Individuals seeking to understand the differences between ISO/IEC 27001:2013 and ISO/IEC 27001:2022 requirements",
            "Individuals responsible for transitioning an ISMS from ISO/IEC 27001:2013 to ISO/IEC 27001:2022",
            "Managers, trainers, and consultants involved in maintaining an ISMS",
            "Professionals wishing to update their ISO/IEC 27001 certificates",
          ],
        },
      },
    },
  },
  {
    id: "iso-iec-42001",
    standard: "ISO/IEC 42001",
    topic: "Artificial intelligence management",
    system: "an artificial intelligence management system (AIMS)",
    levels: MANAGEMENT_LEVELS,
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 42001 Lead Auditor",
          audience: [
            "Individuals with a background in auditing, whether internal or external, seeking to specialize in auditing AI management systems",
            "Managers or consultants seeking to master the AI management system audit process",
            "Individuals responsible for maintaining conformity with the AI management system requirements in an organization",
            "Expert advisors in AI management",
            "Professionals involved in analyzing and understanding business requirements for AI implementation",
            "Individuals involved in the development and implementation of AI solutions and in designing the architecture of AI systems",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 42001 Lead Implementer",
          audience: [
            "Professionals responsible for overseeing and managing AI projects",
            "Consultants advising on AI implementation strategies",
            "Expert advisors and specialists aiming to master the practical implementation of AIMS in accordance with ISO/IEC 42001",
            "Individuals tasked with ensuring that AI projects adhere to AI requirements within an organization",
            "Members of AIMS implementation teams involved in the implementation of AI systems",
            "Executives and managers seeking to make informed decisions regarding AI implementation and its alignment with ISO/IEC 42001",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certificate Holder in ISO/IEC 42001 Foundation",
          audience: [
            "Professionals seeking to gain a fundamental understanding of the requirements of ISO/IEC 42001",
            "Managers and consultants seeking to learn more about artificial intelligence management",
            "Individuals involved in the management or implementation of AI systems",
            "Individuals tasked with overseeing AI-related projects",
          ],
        },
      },
    },
  },
  {
    id: "iso-13485",
    standard: "ISO 13485",
    topic: "Medical devices quality management",
    system: "a quality management system for medical devices",
    levels: MANAGEMENT_LEVELS,
  },
  {
    id: "iso-iec-17025",
    standard: "ISO/IEC 17025",
    topic: "Testing and calibration laboratories",
    system: "a laboratory management system",
    // PECB runs a Lead Assessor course for ISO/IEC 17025, not a Lead Auditor one.
    levels: ["Lead Assessor", "Lead Implementer", "Foundation"],
    courses: {
      "Lead Assessor": {
        summary: `Learn to plan and lead an ISO/IEC 17025 assessment and to assess how well a laboratory meets the standard's requirements. ${EXAM_NOTE}`,
      },
      Foundation: {
        summary: `An introduction to ISO/IEC 17025 and the requirements for the competence of testing and calibration laboratories. ${EXAM_NOTE}`,
      },
    },
  },
  {
    id: "iso-22301",
    standard: "ISO 22301",
    topic: "Business continuity",
    system: "a business continuity management system (BCMS)",
    levels: MANAGEMENT_LEVELS,
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 22301 Lead Auditor",
          audience: [
            "Auditors seeking to perform and lead business continuity management system (BCMS) audits",
            "Managers or consultants seeking to master the business continuity management system audit process",
            "Individuals responsible for maintaining conformity with the BCMS requirements in an organization",
            "Technical experts seeking to prepare for BCMS audits",
            "Expert advisors in business continuity management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 22301 Lead Implementer",
          audience: [
            "Managers and consultants involved in business continuity",
            "Individuals seeking to master the implementation of the business continuity management system",
            "Individuals responsible for ensuring and maintaining conformity with BCMS requirements within an organization",
            "Individuals carrying out roles and responsibilities related to the BCMS",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certificate Holder in ISO 22301 Foundation",
          audience: [
            "Managers and consultants seeking knowledge about the basic concepts and principles of business continuity",
            "Professionals wishing to get acquainted with ISO 22301 requirements for a BCMS",
            "Individuals engaged in or responsible for business continuity activities in their organizations",
            "Individuals wishing to pursue a career in business continuity management",
          ],
        },
      },
    },
  },
  {
    id: "iso-31000",
    standard: "ISO 31000",
    topic: "Risk management",
    system: "risk management",
    levels: ["Lead Risk Manager", "Risk Manager", "Foundation"],
    courses: {
      "Lead Risk Manager": {
        summary: `Learn to lead the implementation and management of a risk management framework and process based on the ISO 31000 guidelines. ${EXAM_NOTE}`,
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 31000 Lead Risk Manager",
          audience: [
            "Managers or consultants involved in and concerned with the implementation of a risk management program in an organization",
            "Project managers, consultants, or expert advisers seeking to master the implementation of a risk management framework and process",
            "Individuals responsible for risk management processes",
            "Individuals interested in risk management",
          ],
        },
      },
      "Risk Manager": {
        summary: `Learn to apply the risk management principles, framework and process of ISO 31000 in an organization. ${EXAM_NOTE}`,
        facts: {
          courseDuration: "3 days",
          examDuration: "2 hours",
          cpdCredits: 21,
          credential: "PECB Certified ISO 31000 Risk Manager",
          audience: [
            "Managers or consultants responsible for the effective management of risk in an organization",
            "Individuals seeking to gain knowledge about the risk management principles, framework, and process",
            "Individuals responsible for the creation and protection of value in their organizations",
            "Individuals interested in pursuing a career in risk management",
          ],
        },
      },
      Foundation: {
        summary: `An introduction to ISO 31000 and the principles, framework and process of risk management. ${EXAM_NOTE}`,
        facts: {
          ...FOUNDATION,
          credential: "PECB Certificate Holder in ISO 31000 Foundation",
          audience: [
            "Risk management professionals",
            "Individuals seeking to gain knowledge about the ISO 31000 guidelines for risk management principles, framework, and process",
            "Individuals responsible for the creation and protection of value in an organization",
            "Personnel tasked with managing the risks and opportunities in their area of responsibility",
            "Individuals interested in pursuing a career as a risk manager",
          ],
        },
      },
    },
  },
  {
    id: "iso-ts-31050",
    standard: "ISO/TS 31050",
    topic: "Emerging risk management",
    system: "emerging risks",
    levels: ["Emerging Risks Manager"],
    pecbPath: "iso-ts-31050-training-courses",
    courses: {
      "Emerging Risks Manager": {
        summary: `Learn to identify, assess and treat emerging risks and build resilience using the ISO/TS 31050 guidance. ${EXAM_NOTE}`,
        pecbPath: "iso-ts-31050-training-courses/certified-iso-ts-31050-emerging-risks-manager",
        facts: {
          courseDuration: "2 days",
          examDuration: "2 hours",
          cpdCredits: 21,
          credential: "ISO/TS 31050 Emerging Risks Manager",
          audience: [
            "Risk managers and professionals involved in emerging risk management",
            "Managers and decision-makers responsible for resilience, strategy, governance, or organizational planning",
            "Professionals involved in risk identification, assessment, treatment, monitoring, and reporting",
            "Business continuity, compliance, and governance professionals",
            "Consultants and advisors supporting organizations in managing uncertainty and emerging risks",
            "Individuals interested in applying ISO/TS 31050 guidance to strengthen risk intelligence and resilience",
          ],
        },
      },
    },
  },
  {
    id: "iso-37001",
    standard: "ISO 37001",
    topic: "Anti-bribery management",
    system: "an anti-bribery management system (ABMS)",
    levels: ["Lead Implementer", "Foundation", "Transition"],
    courses: {
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 37001 Lead Implementer",
          audience: [
            "Managers or consultants involved in anti-bribery management",
            "Individuals seeking to master the implementation of the ABMS",
            "Individuals responsible for maintaining conformity with the ISO 37001 requirements within an organization",
            "Individuals carrying out roles and responsibilities related to the ABMS",
            "Individuals wishing to contribute in maintaining organizational integrity by supporting ethical behavior",
            "Individuals aspiring to become anti-bribery consultants",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certificate Holder in ISO 37001 Foundation",
          audience: [
            "Managers and consultants wishing to get acquainted with the basic concepts and principles of anti-bribery management",
            "Managers responsible for practicing due diligence with regard to bribery risks",
            "Individuals wishing to contribute in maintaining the organizational integrity by supporting ethical behavior",
            "Managers and members of governance, risk management, and compliance teams",
            "Individuals aspiring to become anti-bribery consultants",
          ],
        },
      },
      Transition: {
        title: "ISO 37001:2025 Transition",
        summary: `Learn the differences between the previous and the new edition of ISO 37001 and how to move an anti-bribery management system (ABMS) to the new edition. ${EXAM_NOTE}`,
        pecbPath: "iso-37001/iso-37001-2025-transition",
        facts: {
          ...TRANSITION,
          credential: "PECB Certified ISO 37001:2025 Transition",
          audience: [
            "Individuals seeking to remain up to date with the requirements of ISO 37001 for an ABMS",
            "Individuals seeking to understand the differences between requirements of ISO 37001:2016 and ISO 37001:2025",
            "Individuals responsible for transitioning an ABMS from ISO 37001:2016 to ISO 37001:2025",
            "Managers, trainers, and consultants involved in maintaining an ABMS",
            "Professionals wishing to update their ISO 37001 certificates",
          ],
        },
      },
    },
  },
  {
    id: "iso-18788",
    standard: "ISO 18788",
    topic: "Security operations management",
    system: "a security operations management system (SOMS)",
    levels: MANAGEMENT_LEVELS,
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 18788 Lead Auditor",
          audience: [
            "Auditors seeking to perform and lead Security Operations Management System (SOMS) certification audits",
            "Managers or consultants seeking to master a Security Operations Management System audit process",
            "Individuals responsible for maintaining conformance with SOMS requirements",
            "Technical experts seeking to prepare for a Security Operations Management System audit",
            "Expert advisors in Security Operations Management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 18788 Lead Implementer",
          audience: [
            "Managers or consultants involved in Private Security Operations",
            "Expert advisors seeking to master the implementation of a Security Operations Management System",
            "Individuals responsible for maintaining conformance with SOMS requirements",
            "SOMS team members",
          ],
        },
      },
      Foundation: {
        facts: {
          ...FOUNDATION,
          credential: "PECB Certified ISO 18788 Foundation",
          audience: [
            "Individuals involved in Security Operations Management",
            "Individuals seeking to gain knowledge about the main processes of a Security Operations Management System (SOMS)",
            "Individuals interested in pursuing a career in Security Operations Management",
          ],
        },
      },
    },
  },
  {
    id: "iso-21502",
    standard: "ISO 21502",
    topic: "Project management",
    system: "project management",
    levels: ["Lead Project Manager"],
    courses: {
      "Lead Project Manager": {
        summary: `Learn to lead project teams and deliver projects using the project management guidance of ISO 21502. ${EXAM_NOTE}`,
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO 21502 Lead Project Manager",
          audience: [
            "Project managers",
            "Project sponsors",
            "Expert advisers",
            "Project team members",
            "Executives, managers, and directors involved in governance, direction, and audits of projects",
            "Individuals seeking to thoroughly understand project management",
            "Individuals aiming to start or advance their careers in project management",
          ],
        },
      },
    },
  },
  {
    id: "iso-iec-20000",
    standard: "ISO/IEC 20000",
    topic: "IT service management",
    system: "a service management system (SMS)",
    levels: ["Lead Auditor", "Lead Implementer"],
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 20000 Lead Auditor",
          audience: [
            "Auditors seeking to conduct and lead SMS audits",
            "Managers or consultants seeking to master the SMS audit process",
            "Individuals responsible for maintaining conformity to ISO/IEC 20000-1 requirements in an organization",
            "Technical experts seeking to prepare organizations for an SMS certification audit",
            "Expert advisors in service management",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 20000 Lead Implementer",
          audience: [
            "Managers or consultants involved in and concerned with the implementation of a service management system in an organization",
            "Managers and employees seeking to help their organization meet the service requirements and deliver value",
            "Project managers, consultants, or expert advisers seeking to master the implementation of a service management system based on the requirements of ISO/IEC 20000-1",
            "Individuals responsible for maintaining conformity with the ISO/IEC 20000-1 requirements in an organization",
            "Members of an SMS implementation team",
          ],
        },
      },
    },
  },
  {
    id: "iso-iec-27701",
    standard: "ISO/IEC 27701",
    topic: "Privacy information management",
    system: "a privacy information management system (PIMS)",
    levels: ["Lead Auditor", "Lead Implementer"],
    courses: {
      "Lead Auditor": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 27701 Lead Auditor",
          audience: [
            "Auditors seeking to perform and lead PIMS certification audits",
            "Managers or consultants seeking to master a PIMS audit process",
            "Individuals responsible for maintaining conformance with PIMS requirements",
            "Technical experts seeking to prepare for a PIMS audit",
            "Expert advisors in the protection of PII",
          ],
        },
      },
      "Lead Implementer": {
        facts: {
          ...LEAD,
          credential: "PECB Certified ISO/IEC 27701 Lead Implementer",
          audience: [
            "Managers and consultants involved in privacy and data management",
            "Expert advisors seeking to master the implementation of a PIMS within organizations",
            "Individuals responsible for maintaining conformance with data privacy requirements",
            "PIMS project implementation team members",
          ],
        },
      },
    },
  },
];

function summaryFor(info: StandardInfo, level: PecbCourseLevel): string {
  const custom = info.courses?.[level]?.summary;
  if (custom) return custom;
  switch (level) {
    case "Lead Auditor":
      return `Learn to plan, conduct and lead audits of ${info.system} based on ${info.standard}. ${EXAM_NOTE}`;
    case "Lead Implementer":
      return `Learn to establish, implement, maintain and improve ${info.system} based on ${info.standard}. ${EXAM_NOTE}`;
    default:
      return `An introduction to ${info.standard} and the key elements of ${info.system}. ${EXAM_NOTE}`;
  }
}

export function pecbLevelSlug(level: PecbCourseLevel): string {
  return level.toLowerCase().replace(/\s+/g, "-");
}

/** This course's page on the NAM QMS site, e.g. /pecb-training-uganda/iso-9001-lead-auditor. */
export function pecbCoursePath(slug: string): string {
  return `${PECB_TRAINING_PATH}/${slug}`;
}

function course(info: StandardInfo, level: PecbCourseLevel): PecbCourse {
  const slug = `${info.id}-${pecbLevelSlug(level)}`;
  const extra = info.courses?.[level];
  const brochureFile = extra?.brochure ?? (extra?.facts ? `${slug}.pdf` : undefined);
  return {
    slug,
    standardId: info.id,
    standard: info.standard,
    level,
    title: extra?.title ?? `${info.standard} ${level}`,
    summary: summaryFor(info, level),
    pecbUrl: `${PECB_INDIVIDUALS_URL}/${extra?.pecbPath ?? `${info.pecbPath ?? info.id}/${slug}`}`,
    path: pecbCoursePath(slug),
    ...(brochureFile ? { brochure: `${PECB_BROCHURE_DIR}/${brochureFile}` } : {}),
    ...(extra?.facts ? { facts: extra.facts } : {}),
  };
}

/** Standards in dropdown order. */
export const PECB_STANDARDS: readonly PecbStandard[] = STANDARD_INFO.map(
  ({ id, standard, topic, pecbPath }) => ({
    id,
    standard,
    topic,
    pecbUrl: `${PECB_INDIVIDUALS_URL}/${pecbPath ?? id}`,
  }),
);

/** Every course, grouped by standard, lead roles first within a standard. */
export const PECB_COURSES: readonly PecbCourse[] = STANDARD_INFO.flatMap((info) =>
  info.levels.map((level) => course(info, level)),
);

/** Courses with an official PECB brochure on this site. */
export const PECB_COURSES_WITH_BROCHURES = PECB_COURSES.filter(
  (item): item is PecbCourse & { brochure: string; facts: PecbCourseFacts } =>
    Boolean(item.brochure && item.facts),
);

/** The three ISO 9001 management system courses, shown first wherever space is short. */
export const PECB_FEATURED_COURSES = PECB_COURSES.filter(
  (item) => item.standardId === "iso-9001" && item.level !== "Transition",
);

/** One Lead Auditor (or, for ISO/IEC 17025, Lead Assessor) course per standard. */
export const PECB_LEAD_AUDITOR_COURSES = PECB_COURSES.filter(
  (item) => item.level === "Lead Auditor" || item.level === "Lead Assessor",
);

const bySlug = new Map(PECB_COURSES.map((item) => [item.slug, item]));
const standardsById = new Map(PECB_STANDARDS.map((item) => [item.id, item]));

export function getPecbCourse(slug: unknown): PecbCourse | undefined {
  return typeof slug === "string" ? bySlug.get(slug.trim()) : undefined;
}

export function getPecbStandard(id: unknown): PecbStandard | undefined {
  return typeof id === "string" ? standardsById.get(id.trim()) : undefined;
}

function byLevel(a: PecbCourse, b: PecbCourse): number {
  return PECB_LEVEL_ORDER.indexOf(a.level) - PECB_LEVEL_ORDER.indexOf(b.level);
}

/** Courses for one standard, in level order (Foundation first). */
export function pecbCoursesFor(standardId: string): PecbCourse[] {
  return PECB_COURSES.filter((item) => item.standardId === standardId).sort(byLevel);
}

export function findPecbCourse(
  standardId: string,
  level: string,
): PecbCourse | undefined {
  return getPecbCourse(`${standardId}-${level}`);
}

/** Courses grouped by standard, in catalogue order. */
export function pecbCoursesByStandard(): {
  standard: PecbStandard;
  courses: PecbCourse[];
}[] {
  return PECB_STANDARDS.map((standard) => ({
    standard,
    courses: PECB_COURSES.filter((item) => item.standardId === standard.id),
  }));
}

/** Standard number from free text, e.g. "ISO 9001:2015 Lead Auditor" -> "9001". */
function standardNumber(text: string): string | undefined {
  const order = [
    "42001",
    "13485",
    "17025",
    "27701",
    "27001",
    "22301",
    "22000",
    "14001",
    "45001",
    "31050",
    "31000",
    "37001",
    "18788",
    "21502",
    "20000",
    "9001",
  ];
  return order.find((token) => text.includes(token));
}

/** PECB courses for the standard named in a legacy course title or code. */
export function pecbCoursesForStandard(text: string | null | undefined): PecbCourse[] {
  const token = standardNumber(text ?? "");
  if (!token) return [];
  return PECB_COURSES.filter((item) => item.standard.endsWith(token));
}

/** The PECB audit course a legacy "<standard> Lead Auditor" listing maps to. */
export function pecbLeadAuditorFor(text: string | null | undefined): PecbCourse | undefined {
  return pecbCoursesForStandard(text).find(
    (item) => item.level === "Lead Auditor" || item.level === "Lead Assessor",
  );
}

/** Link that opens the enrolment form with `slug` preselected. */
export function pecbEnrolHref(slug?: string): string {
  const query = slug ? `?course=${encodeURIComponent(slug)}` : "";
  return `${PECB_TRAINING_PATH}${query}#${PECB_ENROL_SECTION_ID}`;
}

export const PECB_COURSES_HREF = `${PECB_TRAINING_PATH}#${PECB_COURSES_SECTION_ID}`;
export const PECB_EXAM_HREF = `${PECB_TRAINING_PATH}#${PECB_EXAM_SECTION_ID}`;

/** Accessible, descriptive name for a brochure link, e.g. "ISO 9001 Lead Auditor brochure (PDF)". */
export function pecbBrochureLabel(item: Pick<PecbCourse, "title">): string {
  return `${item.title} brochure (PDF)`;
}

const PROVIDER = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
} as const;

/** "5 days" -> "P5D", "3 hours" -> "PT3H". */
function isoDuration(text: string): string | undefined {
  const match = /^(\d+)\s+(day|hour)s?$/.exec(text.trim());
  if (!match) return undefined;
  return match[2] === "day" ? `P${match[1]}D` : `PT${match[1]}H`;
}

/** Course structured data for one course, without prices or dates. */
export function pecbCourseJsonLd(item: PecbCourse) {
  const facts = item.facts;
  const timeRequired = facts ? isoDuration(facts.courseDuration) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${abs(item.path)}#course`,
    name: `PECB ${item.title}`,
    description: item.summary,
    url: abs(item.path),
    isBasedOn: item.pecbUrl,
    inLanguage: "en",
    provider: PROVIDER,
    ...(facts
      ? {
          educationalCredentialAwarded: facts.credential,
          ...(timeRequired ? { timeRequired } : {}),
          audience: { "@type": "Audience", audienceType: facts.audience.join("; ") },
        }
      : {}),
    ...(item.brochure
      ? {
          subjectOf: {
            "@type": "DigitalDocument",
            name: pecbBrochureLabel(item),
            url: abs(item.brochure),
            encodingFormat: "application/pdf",
          },
        }
      : {}),
  };
}

/** ItemList of the PECB courses, without prices or dates. */
export function pecbCourseListJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "PECB courses delivered by NAM QMS",
    itemListElement: PECB_COURSES.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        name: `PECB ${item.title}`,
        description: item.summary,
        url: abs(item.path),
        isBasedOn: item.pecbUrl,
        provider: PROVIDER,
      },
    })),
  };
}
