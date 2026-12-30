import crypto from "crypto";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// Temporary storage (replace with Redis in production)
const verificationCodes = new Map();

const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const SEND_TIMEOUT_MS = 10 * 1000;

const normalizeEmail = (email) =>
  String(email || "")
    .trim()
    .toLowerCase();

const generateVerificationCode = () =>
  crypto.randomInt(100000, 1000000).toString();

const pruneExpired = () => {
  const now = Date.now();
  for (const [email, record] of verificationCodes) {
    if (now > record.expires) verificationCodes.delete(email);
  }
};

// "RoomBuddy <you@gmail.com>" or a bare address -> { name, email }.
const parseSender = (value) => {
  const match = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(value || "");
  if (match) {
    return { name: match[1] || "RoomBuddy", email: match[2] };
  }
  return { name: "RoomBuddy", email: String(value || "").trim() };
};

// The code goes out over Brevo's HTTP API instead of SMTP: an HTTP call works
// on hosts that block outbound SMTP and cannot hang the request forever.
// Brevo's free plan allows 300 emails/day and needs only a verified sender
// address, not a domain.
const sendVerificationEmail = async (email, code) => {
  const apiKey = process.env.BREVO_API_KEY;
  const from = process.env.MAIL_FROM;

  if (!apiKey || !from) {
    throw new ApiError(500, "Email service is not configured");
  }

  let response;
  try {
    response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        sender: parseSender(from),
        to: [{ email }],
        subject: "Verify Your Email Address",
        htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Email Verification</h2>
        <p>Please use the following code to verify your email address:</p>
        <div style="background: #f4f4f4; padding: 10px; margin: 20px 0; font-size: 24px; font-weight: bold; text-align: center;">
          ${code}
        </div>
        <p>This code will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      </div>
    `,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
  } catch (error) {
    throw new ApiError(
      502,
      "Could not send the verification email. Please try again."
    );
  }

  if (!response.ok) {
    throw new ApiError(
      502,
      "Could not send the verification email. Please try again."
    );
  }
};

const sendVerificationCode = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);

  // Validate email format
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, "Please provide a valid email address");
  }

  pruneExpired();

  // Generate and store verification code
  const code = generateVerificationCode();
  verificationCodes.set(email, {
    code,
    expires: Date.now() + CODE_TTL_MS,
    verified: false,
    attempts: 0,
  });

  try {
    await sendVerificationEmail(email, code);
  } catch (error) {
    verificationCodes.delete(email);
    throw error;
  }

  return res
    .status(200)
    .json(new ApiResponse(200, null, "Verification code sent to your email"));
});

const verifyCode = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const code = String(req.body.code || "").trim();

  // Basic validation
  if (!email || !code) {
    throw new ApiError(400, "Both email and verification code are required");
  }

  const record = verificationCodes.get(email);

  // Check if verification was initiated
  if (!record) {
    throw new ApiError(
      400,
      "No verification request found for this email. Please request a new code."
    );
  }

  // Check if code expired
  if (Date.now() > record.expires) {
    verificationCodes.delete(email);
    throw new ApiError(
      400,
      "Verification code has expired. Please request a new one."
    );
  }

  // Verify code
  if (record.code !== code) {
    record.attempts += 1;
    if (record.attempts >= MAX_ATTEMPTS) {
      verificationCodes.delete(email);
      throw new ApiError(
        429,
        "Too many incorrect attempts. Please request a new code."
      );
    }
    throw new ApiError(400, "Incorrect verification code. Please try again.");
  }

  // Mark as verified; the record stays long enough for the signup that follows.
  verificationCodes.set(email, {
    ...record,
    verified: true,
    expires: Date.now() + CODE_TTL_MS,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, { email }, "Email verified successfully"));
});

// Add a helper function to check verification status (used in registerUser)
const isEmailVerified = (email) => {
  const record = verificationCodes.get(normalizeEmail(email));
  return record?.verified === true && Date.now() <= record.expires;
};

export { sendVerificationCode, verifyCode, isEmailVerified };
