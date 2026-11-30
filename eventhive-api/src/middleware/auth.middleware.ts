
import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env.js";
import { AppError } from "../utils/app-error.js";

type UserRole = "attendee" | "organizer";

interface JwtPayload {
  id: number;
  role: UserRole;
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    return next(new AppError(401, "Authentication required"));
  }

  // Support both "Bearer <token>" and "<token>"
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice(7).trim()
    : authorization.trim();

  if (!token) {
    return next(new AppError(401, "Invalid or expired token"));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded === "string" ||
      typeof decoded.id !== "number" ||
      !Number.isInteger(decoded.id) ||
      decoded.id <= 0 ||
      (decoded.role !== "attendee" && decoded.role !== "organizer")
    ) {
      return next(new AppError(401, "Invalid or expired token"));
    }

    const user: JwtPayload = {
      id: decoded.id,
      role: decoded.role,
    };

    req.user = user;

    next();
  } catch {
    next(new AppError(401, "Invalid or expired token"));
  }
};