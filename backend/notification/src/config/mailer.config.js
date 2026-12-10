import nodemailer from "nodemailer";

export const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  if (!user) throw new Error("EMAIL_USER is not configured");

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN must be configured for Gmail OAuth2",
    );
  }

  const port = Number(process.env.EMAIL_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port,
    secure: process.env.EMAIL_SECURE === "true" || port === 465,
    auth: {
      type: "OAuth2",
      user,
      clientId,
      clientSecret,
      refreshToken,
    },
    pool: true,
    maxConnections: 5,
    maxMessages: 100,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
};

export const defaultEmailOptions = () => ({
  from: {
    name: process.env.EMAIL_FROM_TEAM_NAME || "CodeInk AI",
    address: process.env.EMAIL_USER,
  },
});
