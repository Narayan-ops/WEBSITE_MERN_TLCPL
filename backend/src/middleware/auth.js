import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  const user = await User.findById(payload.id).select("-passwordHash");

  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Authentication required" });
  }

  req.user = user;
  next();
});

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Not allowed" });
    }
    next();
  };
}
