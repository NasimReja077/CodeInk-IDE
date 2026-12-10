const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character],
  );

const appName = () => process.env.EMAIL_FROM_TEAM_NAME || "CodeInk AI";
const frontendUrl = () => (process.env.FRONTEND_URL || "").replace(/\/+$/, "");
const paragraph = (content) =>
  `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#374151;">${content}</p>`;
const button = (url, label) =>
  `<p style="margin:28px 0;text-align:center;"><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 26px;background:#4f46e5;border-radius:8px;color:#fff;text-decoration:none;font-weight:600;">${escapeHtml(label)}</a></p>`;

const layout = (title, body, preheader) => {
  const brand = appName();
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:24px;background:#f3f4f6;font-family:Arial,sans-serif;color:#111827;">
  <div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="600" style="max-width:100%;background:#fff;border-radius:12px;overflow:hidden;" cellpadding="0" cellspacing="0">
      <tr><td style="padding:28px;text-align:center;background:#312e81;color:#fff;">
        <div style="font-size:26px;font-weight:700;">${escapeHtml(brand)}</div>
        <div style="margin-top:8px;color:#e0e7ff;">Your browser-based cloud AI IDE</div>
      </td></tr>
      <tr><td style="padding:32px;">${body}</td></tr>
      <tr><td style="padding:20px 32px;background:#f9fafb;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
        &copy; ${new Date().getFullYear()} ${escapeHtml(brand)}
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
};

export const emailTemplates = {
  otp: ({ username, otp, expiresInMinutes = 5 }) => {
    const name = username || "there";
    const brand = appName();
    return {
      subject: `${otp} is your ${brand} verification code`,
      text: `Hi ${name},\n\nYour ${brand} verification code is ${otp}. It expires in ${expiresInMinutes} minutes. Never share this code with anyone.`,
      html: layout(
        "Verify your email address",
        paragraph(`Hi <strong>${escapeHtml(name)}</strong>,`) +
          paragraph(`Enter this code to verify your ${escapeHtml(brand)} account:`) +
          `<p style="padding:18px;text-align:center;background:#eef2ff;border:1px dashed #818cf8;border-radius:8px;font-size:32px;font-weight:700;letter-spacing:8px;color:#312e81;">${escapeHtml(otp)}</p>` +
          paragraph(`This code expires in <strong>${escapeHtml(expiresInMinutes)} minutes</strong>. Never share it.`),
        `Your ${brand} verification code expires in ${expiresInMinutes} minutes.`,
      ),
    };
  },
  welcome: ({ username }) => {
    const name = username || "there";
    const url = frontendUrl();
    const brand = appName();
    return {
      subject: `Welcome to ${brand}`,
      text: `Welcome to ${brand}, ${name}!\n\nYour account is verified. ${brand} is your browser-based cloud AI IDE. ${url ? `Get started: ${url}` : ""}`,
      html: layout(
        `Welcome to ${brand}`,
        paragraph(`Hi <strong>${escapeHtml(name)}</strong>,`) +
          paragraph(`Your email is verified. Start building in ${escapeHtml(brand)}, your browser-based cloud AI IDE—no local setup required.`) +
          (url ? button(url, `Open ${brand}`) : ""),
        `Your ${brand} account is ready.`,
      ),
    };
  },
  passwordReset: ({ username, resetUrl, expiresInMinutes = 30 }) => {
    const name = username || "there";
    const brand = appName();
    return {
      subject: `Reset your ${brand} password`,
      text: `Hi ${name},\n\nReset your ${brand} password within ${expiresInMinutes} minutes: ${resetUrl}\n\nIf you didn't request this, ignore this email.`,
      html: layout(
        "Reset your password",
        paragraph(`Hi <strong>${escapeHtml(name)}</strong>,`) +
          paragraph(`Use the link below within ${escapeHtml(expiresInMinutes)} minutes to reset your ${escapeHtml(brand)} password.`) +
          button(resetUrl, "Reset password") +
          paragraph(`If you didn't request this, ignore this message. Your password will not change.`),
        `Reset your ${brand} password.`,
      ),
    };
  },
  passwordResetSuccess: ({ username }) => {
    const name = username || "there";
    const url = frontendUrl();
    const brand = appName();
    return {
      subject: `Your ${brand} password was changed`,
      text: `Hi ${name},\n\nYour ${brand} password was changed. If this wasn't you, reset it immediately.${url ? `\n${url}/forgot-password` : ""}`,
      html: layout(
        "Password changed",
        paragraph(`Hi <strong>${escapeHtml(name)}</strong>,`) +
          paragraph(`Your ${escapeHtml(brand)} password was changed. If you did not make this change, reset it immediately.`) +
          (url ? button(`${url}/forgot-password`, "Secure my account") : ""),
        `Your ${brand} password was changed.`,
      ),
    };
  },
};

export const renderEmail = (type, data = {}) => {
  const template = emailTemplates[type];
  if (!template) throw new Error(`Unknown email template: ${type}`);
  return template(data);
};
