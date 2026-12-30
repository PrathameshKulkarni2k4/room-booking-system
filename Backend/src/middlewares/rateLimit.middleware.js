import { ApiError } from "../utils/ApiError.js";

// Fixed-window limiter kept in memory. The API runs as a single instance on
// Render, so a per-process store is enough; move to Redis when it is scaled out.

const buckets = new Map();

const sweep = (now) => {
  if (buckets.size < 1000) return;
  for (const [key, entry] of buckets) {
    if (entry.resetAt <= now) buckets.delete(key);
  }
};

export const createRateLimiter = ({
  name,
  windowMs,
  max,
  key = (req) => req.ip,
  message = "Too many requests. Please try again later.",
}) => {
  return (req, res, next) => {
    const now = Date.now();
    sweep(now);

    const bucketKey = `${name}:${key(req)}`;
    let entry = buckets.get(bucketKey);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(bucketKey, entry);
    }

    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", Math.ceil((entry.resetAt - now) / 1000));
      return next(new ApiError(429, message));
    }

    return next();
  };
};

// Key used by the OTP routes: per IP and per email address.
export const emailKey = (req) =>
  `${req.ip}:${String(req.body?.email || "")
    .trim()
    .toLowerCase()}`;
