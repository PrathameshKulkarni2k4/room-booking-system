import crypto from "crypto";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Booking } from "../models/booking.model.js";
import { sendNotification } from "../utils/notification.service.js";
import { ApiError } from "../utils/ApiError.js";

const verifySignature = (rawBody, signature, secret) => {
  if (!signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

// Razorpay webhook. The route mounts express.raw() so req.body is the exact
// bytes we must sign-verify. Nothing is trusted until the HMAC matches.
export const handlePaymentWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    throw new ApiError(500, "Payment webhook is not configured");
  }

  const rawBody = req.body; // Buffer
  const signature = req.headers["x-razorpay-signature"];

  if (!verifySignature(rawBody, signature, secret)) {
    throw new ApiError(400, "Invalid webhook signature");
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new ApiError(400, "Invalid webhook payload");
  }

  const entity = event?.payload?.payment?.entity ?? {};
  const bookingId = entity?.notes?.bookingId || event?.bookingId;
  if (!bookingId) {
    throw new ApiError(400, "Missing bookingId in webhook payload");
  }

  const statusMap = {
    "payment.captured": "completed",
    "payment.failed": "failed",
  };
  const paymentStatus = statusMap[event.event];

  // Only the two payment events change anything; anything else is a no-op.
  if (!paymentStatus) {
    return res.status(200).json({ success: true, ignored: true });
  }

  const booking = await Booking.findById(bookingId)
    .populate("user")
    .populate("room");
  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  // Idempotency: a replayed event must not re-write or re-notify.
  if (event.id) {
    if (booking.lastPaymentEventId === event.id) {
      return res.status(200).json({ success: true, idempotent: true });
    }
  } else if (booking.paymentStatus === paymentStatus) {
    return res.status(200).json({ success: true, idempotent: true });
  }

  // The paid amount must match the room's price.
  if (typeof entity.amount === "number" && booking.room) {
    const expected = Math.round(booking.room.price * 100);
    if (entity.amount !== expected) {
      return res.status(200).json({ success: false, ignored: true });
    }
  }

  booking.paymentStatus = paymentStatus;
  if (event.id) booking.lastPaymentEventId = event.id;
  await booking.save();

  if (!booking.user) {
    return res.status(200).json({ success: true });
  }

  await sendNotification(req.app.get("io"), {
    receiverId: booking.user._id,
    receiverModel: "User",
    message: `Payment ${paymentStatus} for booking ${booking._id}`,
    type: "payment",
    bookingId: booking._id,
    roomId: booking.room,
  });

  return res.status(200).json({ success: true });
});
