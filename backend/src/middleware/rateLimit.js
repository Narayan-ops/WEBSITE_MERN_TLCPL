import { rateLimit } from "express-rate-limit";

function limiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { message }
  });
}

export const loginLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many login attempts. Try again in 15 minutes."
});
export const inquiryLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: "Too many inquiries. Please try again later."
});
export const applicationLimiter = limiter({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: "Too many applications. Please try again later."
});
export const uploadLimiter = limiter({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: "Too many upload requests. Please try again later."
});
