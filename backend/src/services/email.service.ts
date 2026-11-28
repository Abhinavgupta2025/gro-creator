import { env, isProduction } from "../config/env.js";
import { logger } from "../config/logger.js";

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface SendEmailResult {
  sent: boolean;
  id?: string;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Send a transactional email via Resend's REST API.
 * When `RESEND_API_KEY` is not set, skips the network call and logs in development.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  if (!env.RESEND_API_KEY) {
    logger.warn(
      {
        to: input.to,
        subject: input.subject,
        ...(isProduction ? {} : { text: input.text }),
      },
      "RESEND_API_KEY is not set — skipping outbound email"
    );
    return { sent: false, error: "RESEND_API_KEY is not configured" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        ...(input.text ? { text: input.text } : {}),
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      name?: string;
    };

    if (!response.ok) {
      const errorMsg = data.message || `Resend API responded with ${response.status}`;
      logger.error({ to: input.to, status: response.status, error: data }, "Resend email failed");
      return { sent: false, error: errorMsg };
    }

    logger.info({ to: input.to, emailId: data.id }, "Resend email sent");
    return { sent: true, id: data.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    logger.error({ to: input.to, err }, "Resend request threw an error");
    return { sent: false, error: message };
  }
}

export interface BrandApprovedEmailParams {
  to: string;
  contactPerson: string;
  businessName: string;
  reference: string;
  defaultPassword: string;
  loginUrl: string;
}

/**
 * Send a welcome email with login credentials when an admin converts a brand enquiry
 * into a full account.
 */
export async function sendBrandApprovedEmail(
  params: BrandApprovedEmailParams
): Promise<SendEmailResult> {
  const safeName = escapeHtml(params.contactPerson);
  const safeBiz = escapeHtml(params.businessName);
  const safeEmail = escapeHtml(params.to);
  const safeRef = escapeHtml(params.reference);
  const safeLoginUrl = escapeHtml(params.loginUrl);
  const safePassword = escapeHtml(params.defaultPassword);

  const html = `<!DOCTYPE html>
<html>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;line-height:1.6;max-width:560px;margin:0 auto;padding:24px;">
  <h2 style="margin-bottom:8px;">Welcome to the Grovyn Creator Network</h2>
  <p>Hi ${safeName},</p>
  <p>Great news! Your brand enquiry for <strong>${safeBiz}</strong> (<strong>${safeRef}</strong>) has been approved. Your brand account is ready.</p>
  <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:20px 0;">
    <p style="margin:0 0 8px 0;font-size:14px;color:#475569;">Your login credentials:</p>
    <p style="margin:4px 0;font-size:15px;"><strong>Email:</strong> ${safeEmail}</p>
    <p style="margin:4px 0;font-size:15px;"><strong>Default Password:</strong> <code style="background:#e2e8f0;padding:2px 6px;border-radius:4px;">${safePassword}</code></p>
  </div>
  <p style="font-size:14px;color:#475569;">Please sign in and change your password from your account settings.</p>
  <p style="margin:24px 0;">
    <a href="${safeLoginUrl}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600;">Sign in to your account</a>
  </p>
  <p style="font-size:14px;color:#475569;">Once logged in you can browse our creator network, create campaigns, and connect with creators across Chhattisgarh.</p>
  <p style="font-size:12px;color:#64748b;">If the button does not work, copy and paste this link: ${safeLoginUrl}</p>
</body>
</html>`;

  const text = [
    `Hi ${params.contactPerson},`,
    "",
    `Your brand enquiry for ${params.businessName} (${params.reference}) has been approved!`,
    "",
    `Email: ${params.to}`,
    `Default Password: ${params.defaultPassword}`,
    "",
    `Please sign in and change your password from your account settings.`,
    "",
    `Sign in here: ${params.loginUrl}`,
  ].join("\n");

  return sendEmail({
    to: params.to,
    subject: `Your Grovyn brand account for ${params.businessName} is ready`,
    html,
    text,
  });
}

export interface AccountApprovedEmailParams {
  to: string;
  fullName: string;
  reference: string;
  defaultPassword?: string;
  loginUrl: string;
}

/**
 * Send an approval email with login credentials (email + generated default password)
 * when an admin approves a creator application.
 */
export async function sendAccountApprovedEmail(
  params: AccountApprovedEmailParams
): Promise<SendEmailResult> {
  const safeName = escapeHtml(params.fullName);
  const safeEmail = escapeHtml(params.to);
  const safeRef = escapeHtml(params.reference);
  const safeLoginUrl = escapeHtml(params.loginUrl);

  const credentialsHtml = params.defaultPassword
    ? `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="margin:0 0 8px 0;font-size:14px;color:#475569;">Your login credentials:</p>
        <p style="margin:4px 0;font-size:15px;"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin:4px 0;font-size:15px;"><strong>Default Password:</strong> <code style="background:#e2e8f0;padding:2px 6px;border-radius:4px;">${escapeHtml(params.defaultPassword)}</code></p>
      </div>
      <p style="font-size:14px;color:#475569;">Please sign in using these credentials and change your password from your account settings.</p>
    `
    : `
      <p style="font-size:14px;color:#475569;">You can now sign in with your email (<strong>${safeEmail}</strong>) and your existing password.</p>
    `;

  const html = `<!DOCTYPE html>
<html>
<body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;line-height:1.6;max-width:560px;margin:0 auto;padding:24px;">
  <h2 style="margin-bottom:8px;">Your Grovyn account has been approved</h2>
  <p>Hi ${safeName},</p>
  <p>Great news! Your creator application (<strong>${safeRef}</strong>) has been approved by our team.</p>
  ${credentialsHtml}
  <p style="margin:24px 0;">
    <a href="${safeLoginUrl}" style="display:inline-block;background:#0f172a;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:6px;font-weight:600;">Sign in to your account</a>
  </p>
  <p style="font-size:12px;color:#64748b;">If the button does not work, copy and paste this link: ${safeLoginUrl}</p>
</body>
</html>`;

  const credentialsText = params.defaultPassword
    ? `Email: ${params.to}\nDefault Password: ${params.defaultPassword}\n\nPlease sign in and change your password from your account settings.`
    : `Sign in with your email (${params.to}) and your existing password.`;

  const text = [
    `Hi ${params.fullName},`,
    "",
    `Your creator application (${params.reference}) has been approved!`,
    "",
    credentialsText,
    "",
    `Sign in here: ${params.loginUrl}`,
  ].join("\n");

  return sendEmail({
    to: params.to,
    subject: "Your Grovyn creator account is approved",
    html,
    text,
  });
}
