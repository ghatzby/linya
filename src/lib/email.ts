import { Resend } from "resend";
import { format } from "date-fns";
import type { ImportantDate, Profile } from "@/types/database";
import {
  OCCASION_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "@/types/database";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

interface ReminderEmailParams {
  recipients: Profile[];
  importantDate: ImportantDate & { creator?: Profile };
  occurrenceDate: Date;
  appUrl: string;
}

function buildEmailHtml({
  importantDate,
  occurrenceDate,
  appUrl,
}: Omit<ReminderEmailParams, "recipients">): string {
  const occasionLabel = OCCASION_LABELS[importantDate.occasion_type];
  const formattedDate = format(occurrenceDate, "EEEE, MMMM d, yyyy");

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin:0;padding:0;background:#faf8f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:linear-gradient(135deg,#fdf2f8 0%,#f5f3ff 50%,#eff6ff 100%);padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:520px;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
          <tr>
            <td style="padding:32px 32px 24px;background:linear-gradient(135deg,#f43f5e 0%,#a855f7 100%);">
              <p style="margin:0 0 8px;font-size:13px;color:rgba(255,255,255,0.8);letter-spacing:0.05em;text-transform:uppercase;">DateKeeper Reminder</p>
              <h1 style="margin:0;font-size:24px;font-weight:600;color:#ffffff;line-height:1.3;">${importantDate.title}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 24px;font-size:16px;color:#374151;line-height:1.6;">
                Hey there! Just a friendly heads-up — an important date is coming up soon. 💫
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">For</span><br>
                    <span style="font-size:15px;color:#111827;font-weight:500;">${importantDate.recipient || "—"}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">Occasion</span><br>
                    <span style="font-size:15px;color:#111827;font-weight:500;">${occasionLabel}</span>
                  </td>
                </tr>
                <tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">Date</span><br>
                    <span style="font-size:15px;color:#111827;font-weight:500;">${formattedDate}</span>
                  </td>
                </tr>
                ${
                  importantDate.action_items
                    ? `<tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">What to do</span><br>
                    <span style="font-size:15px;color:#111827;font-weight:500;">${importantDate.action_items}</span>
                  </td>
                </tr>`
                    : ""
                }
                ${
                  importantDate.notes
                    ? `<tr>
                  <td style="padding:12px 0;border-bottom:1px solid #f3f4f6;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">Notes</span><br>
                    <span style="font-size:15px;color:#111827;">${importantDate.notes}</span>
                  </td>
                </tr>`
                    : ""
                }
                <tr>
                  <td style="padding:12px 0;">
                    <span style="font-size:12px;color:#9ca3af;text-transform:uppercase;letter-spacing:0.05em;">Priority · Status</span><br>
                    <span style="font-size:15px;color:#111827;">${PRIORITY_LABELS[importantDate.priority]} · ${STATUS_LABELS[importantDate.status]}</span>
                  </td>
                </tr>
              </table>
              <a href="${appUrl}/dates/${importantDate.id}" style="display:inline-block;padding:14px 28px;background:linear-gradient(135deg,#f43f5e 0%,#a855f7 100%);color:#ffffff;text-decoration:none;border-radius:12px;font-size:15px;font-weight:600;">
                View in DateKeeper →
              </a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;background:#fafafa;text-align:center;">
              <p style="margin:0;font-size:12px;color:#9ca3af;">Sent with love from DateKeeper · Never forget what matters</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendReminderEmail(params: ReminderEmailParams) {
  const { recipients, importantDate, occurrenceDate } = params;
  const appUrl = params.appUrl || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const from = process.env.RESEND_FROM_EMAIL || "DateKeeper <onboarding@resend.dev>";

  const emails = recipients.map((r) => r.email).filter(Boolean);
  if (emails.length === 0) return { success: false, error: "No recipients" };

  if (!process.env.RESEND_API_KEY) {
    console.log("[DateKeeper] Email skipped (no RESEND_API_KEY):", {
      to: emails,
      title: importantDate.title,
      date: format(occurrenceDate, "yyyy-MM-dd"),
    });
    return { success: true, skipped: true };
  }

  const html = buildEmailHtml({ importantDate, occurrenceDate, appUrl });

  const resend = getResend();
  if (!resend) {
    return { success: true, skipped: true };
  }

  const { error } = await resend.emails.send({
    from,
    to: emails,
    subject: `Reminder: ${importantDate.title} — ${format(occurrenceDate, "MMM d")}`,
    html,
  });

  if (error) {
    console.error("[DateKeeper] Email error:", error);
    return { success: false, error: error.message };
  }

  return { success: true };
}
