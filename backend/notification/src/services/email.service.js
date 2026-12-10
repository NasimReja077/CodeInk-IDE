import { createTransporter, defaultEmailOptions } from "../config/mailer.config.js";
import { renderEmail } from "../templates/emailTemplates.js";

let transporter;

export const initializeEmailService = () => {
  if (!transporter) transporter = createTransporter();
};

export const deliverEmail = async ({ type, to, data }) => {
  const { subject, html, text } = renderEmail(type, data);
  initializeEmailService();
  const result = await transporter.sendMail({
    ...defaultEmailOptions(),
    to,
    subject,
    html,
    text,
  });
  console.log(`Email sent to ${to}: ${result.messageId}`);
  return result;
};
