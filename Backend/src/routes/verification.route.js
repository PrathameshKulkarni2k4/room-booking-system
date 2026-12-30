import { Router } from "express";
import {
  sendVerificationCode,
  verifyCode,
} from "../controllers/verification.controller.js";
import {
  createRateLimiter,
  emailKey,
} from "../middlewares/rateLimit.middleware.js";

const router = Router();

const sendCodeLimiter = createRateLimiter({
  name: "verify-send",
  windowMs: 10 * 60 * 1000,
  max: 3,
  key: emailKey,
  message: "Too many code requests. Please wait a few minutes.",
});

const verifyCodeLimiter = createRateLimiter({
  name: "verify-check",
  windowMs: 10 * 60 * 1000,
  max: 10,
  key: emailKey,
  message: "Too many attempts. Please request a new code.",
});

router.route("/send-code").post(sendCodeLimiter, sendVerificationCode);
router.route("/verify-code").post(verifyCodeLimiter, verifyCode);

export default router;
