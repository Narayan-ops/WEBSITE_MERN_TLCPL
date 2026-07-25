import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { body } from "express-validator";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth } from "../middleware/auth.js";
import { issueCsrfToken } from "../middleware/csrf.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();
const tokenLifetimeMs = 24 * 60 * 60 * 1000;
const maxLoginFailures = 5;
const lockDurationMs = 15 * 60 * 1000;

router.post(
  "/login",
  loginLimiter,
  [
    body("email")
      .isEmail()
      .normalizeEmail({ gmail_remove_dots: false })
      .withMessage("A valid email is required"),
    body("password")
      .isString()
      .isLength({ min: 8, max: 128 })
      .withMessage("A valid password is required")
  ],
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (user.lockUntil && user.lockUntil > new Date()) {
      return res.status(429).json({ message: "Account temporarily locked. Try again later." });
    }

    const matches = await bcrypt.compare(password || "", user.passwordHash);
    if (!matches) {
      await User.findByIdAndUpdate(
        user._id,
        [
          {
            $set: {
              failedLoginAttempts: {
                $cond: {
                  if: {
                    $and: [{ $ne: ["$lockUntil", null] }, { $lte: ["$lockUntil", new Date()] }]
                  },
                  then: 0,
                  else: { $ifNull: ["$failedLoginAttempts", 0] }
                }
              }
            }
          },
          {
            $set: {
              failedLoginAttempts: { $add: ["$failedLoginAttempts", 1] }
            }
          },
          {
            $set: {
              lockUntil: {
                $cond: {
                  if: { $gte: ["$failedLoginAttempts", maxLoginFailures] },
                  then: new Date(Date.now() + lockDurationMs),
                  else: "$lockUntil"
                }
              }
            }
          }
        ],
        { new: true }
      );
      return res.status(401).json({ message: "Invalid credentials" });
    }

    await User.findByIdAndUpdate(user._id, { failedLoginAttempts: 0, lockUntil: null });
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      algorithm: "HS256",
      expiresIn: "1d"
    });
    const isProduction = process.env.NODE_ENV === "production";
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: isProduction ? "none" : "lax",
      secure: isProduction,
      maxAge: tokenLifetimeMs
    });

    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  })
);

router.post("/logout", (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: isProduction ? "none" : "lax",
    secure: isProduction
  });
  res.json({ message: "Logged out" });
});

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: req.user });
  })
);

router.get("/csrf", requireAuth, issueCsrfToken);

export default router;
