
import type { Request, Response, NextFunction } from "express";

import { AppError } from "../utils/app-error.js";

type UserRole = "attendee" | "organizer";

export const authorize = (...allowedRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      return next(
        new AppError(401, "Authentication required")
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, "You are not authorized to perform this action")
      );
    }

    next();
  };
};
