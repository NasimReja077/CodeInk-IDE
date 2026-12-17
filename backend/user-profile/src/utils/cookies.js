import { config } from "../config/config.js";

// Must match the options the auth service uses when it sets the cookies,
// otherwise clearCookie will not remove them.
export const cookieOptions = () => ({
  httpOnly: true,
  secure: config.isProduction,
  sameSite: config.isProduction ? "none" : "lax",
  path: "/",
});

export const clearAuthCookies = (res) => {
  const options = cookieOptions();
  res.clearCookie("accessToken", options);
  res.clearCookie("refreshToken", options);
};
