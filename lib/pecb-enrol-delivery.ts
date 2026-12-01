// Delivers a validated PECB enrolment request to the team.
//
// Two channels run together: the staff email (Resend -> NOTIFICATION_EMAIL)
// and the HubSpot form. The request counts as delivered when either one
// succeeds, so one provider being down does not lose the lead. The learner's
// confirmation email is sent only after delivery, and its failure is reported
// but never turns a delivered request into an error.

import {
  getResendFrom,
  getResendNotificationsFrom,
  getStaffInbox,
  sendResendEmail,
  type SendResendEmailParams,
  type SendResendEmailResult,
} from "./email";
import {
  hubSpotPecbEnrolFormId,
  logHubSpotResult,
  submitHubSpotForm,
  type HubSpotPageContext,
  type HubSpotSubmitResult,
} from "./hubspot-forms";
import {
  buildPecbEnrolApplicantEmail,
  buildPecbEnrolStaffEmail,
  pecbEnrolHubSpotFields,
} from "./pecb-enrol-messages";
import type { PecbEnrolment } from "./pecb-enrol";

export type PecbEnrolDeliveryDeps = {
  sendEmail?: (params: SendResendEmailParams) => Promise<SendResendEmailResult>;
  submitHubSpot?: typeof submitHubSpotForm;
};

export type PecbEnrolDeliveryResult = {
  delivered: boolean;
  staffEmailSent: boolean;
  hubSpotSubmitted: boolean;
  confirmationSent: boolean;
};

export async function deliverPecbEnrolment(
  data: PecbEnrolment,
  reference: string,
  context: HubSpotPageContext,
  deps: PecbEnrolDeliveryDeps = {},
): Promise<PecbEnrolDeliveryResult> {
  const sendEmail = deps.sendEmail ?? sendResendEmail;
  const submitHubSpot = deps.submitHubSpot ?? submitHubSpotForm;

  const staffEmail = buildPecbEnrolStaffEmail(data, reference);
  const [staff, hubspot] = await Promise.all([
    sendEmail({
      from: getResendNotificationsFrom(),
      to: getStaffInbox(),
      replyTo: data.email,
      subject: staffEmail.subject,
      html: staffEmail.html,
      text: staffEmail.text,
    }),
    submitHubSpot({
      formId: hubSpotPecbEnrolFormId(),
      missingEnvName: "HUBSPOT_PECB_ENROL_FORM_ID",
      fields: pecbEnrolHubSpotFields(data, reference),
      context,
    }).catch(
      (error: unknown): HubSpotSubmitResult => ({
        ok: false,
        status: 0,
        reason: error instanceof Error ? error.message : String(error),
      }),
    ),
  ]);

  logHubSpotResult("pecb-enrol", hubspot);
  if (!staff.ok) {
    console.error("[pecb-enrol] staff email failed:", reference, staff.error);
  }

  const delivered = staff.ok || hubspot.ok;
  if (!delivered) {
    return {
      delivered,
      staffEmailSent: false,
      hubSpotSubmitted: false,
      confirmationSent: false,
    };
  }

  const applicant = buildPecbEnrolApplicantEmail(data, reference);
  const reply = await sendEmail({
    from: getResendFrom(),
    to: data.email,
    subject: applicant.subject,
    html: applicant.html,
    text: applicant.text,
  });
  if (!reply.ok) {
    console.error("[pecb-enrol] confirmation email failed:", reference, reply.error);
  }

  return {
    delivered,
    staffEmailSent: staff.ok,
    hubSpotSubmitted: hubspot.ok,
    confirmationSent: reply.ok,
  };
}
