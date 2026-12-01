// ---------------------------------------------------------------------------
// POST /api/pecb-enrol: PECB "Get enrolled" request.
//
// Validates the request, then emails the staff inbox and posts it to HubSpot
// (see lib/pecb-enrol-delivery.ts). Spam protection matches /api/apply: a
// hidden honeypot field and a per-IP rate limit.
//
// Env: NOTIFICATION_EMAIL, RESEND_API_KEY, RESEND_FROM,
//      RESEND_NOTIFICATIONS_FROM, HUBSPOT_PECB_ENROL_FORM_ID (optional).
// ---------------------------------------------------------------------------

import { NextRequest, NextResponse } from "next/server";
import { pageContextFrom } from "@/lib/hubspot-forms";
import {
  isPecbEnrolHoneypotTripped,
  validatePecbEnrolment,
} from "@/lib/pecb-enrol";
import { generatePecbEnrolReference } from "@/lib/pecb-enrol-messages";
import { deliverPecbEnrolment } from "@/lib/pecb-enrol-delivery";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";
import { readJsonObject } from "@/lib/validation";

const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

export async function POST(req: NextRequest) {
  try {
    const body = await readJsonObject(req);
    if (!body) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    if (isPecbEnrolHoneypotTripped(body)) {
      return NextResponse.json({
        success: true,
        reference: generatePecbEnrolReference(),
      });
    }

    const result = validatePecbEnrolment(body);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: "Please correct the highlighted fields.",
          fieldErrors: result.errors,
        },
        { status: 400 },
      );
    }

    if (limiter.limited(clientIp(req))) {
      return NextResponse.json(
        {
          error:
            "Too many requests from your connection. Please wait a few minutes or message us on WhatsApp.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(limiter.windowMs / 1000) },
        },
      );
    }

    const reference = generatePecbEnrolReference();
    const delivery = await deliverPecbEnrolment(
      result.data,
      reference,
      pageContextFrom({
        pageUri: body.pageUri,
        pageName: body.pageName,
        referer: req.headers.get("referer"),
        hutk: req.cookies.get("hubspotutk")?.value,
      }),
    );

    if (!delivery.delivered) {
      return NextResponse.json(
        {
          error:
            "We couldn't send your enrolment request just now. Please try again, or message us on WhatsApp.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({
      success: true,
      reference,
      confirmationSent: delivery.confirmationSent,
    });
  } catch (e) {
    console.error("[pecb-enrol]", e);
    return NextResponse.json(
      {
        error:
          "Could not send your enrolment request. Please try again or message us on WhatsApp.",
      },
      { status: 500 },
    );
  }
}
