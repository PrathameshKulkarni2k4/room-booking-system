// Cookie options shared by every place that sets or clears the auth cookies.
// maxAge is derived from the same expiry strings the JWTs are signed with.

const UNIT_MS = {
  s: 1000,
  m: 60 * 1000,
  h: 60 * 60 * 1000,
  d: 24 * 60 * 60 * 1000,
};

const parseDuration = (value, fallbackMs) => {
  const match = /^(\d+)\s*([smhd])$/i.exec(String(value || "").trim());
  if (!match) return fallbackMs;
  return Number(match[1]) * UNIT_MS[match[2].toLowerCase()];
};

const baseOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
};

export const accessCookieOptions = () => ({
  ...baseOptions,
  maxAge: parseDuration(process.env.ACCESS_TOKEN_EXPIRY, 15 * 60 * 1000),
});

export const refreshCookieOptions = () => ({
  ...baseOptions,
  maxAge: parseDuration(
    process.env.REFRESH_TOKEN_EXPIRY,
    7 * 24 * 60 * 60 * 1000
  ),
});

// clearCookie ignores maxAge; it only needs the matching flags.
export const clearCookieOptions = () => ({ ...baseOptions });
