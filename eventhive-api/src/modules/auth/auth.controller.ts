
import type { Request, Response } from "express";

import { AppError } from "../../utils/app-error.js";

import {
  signupSchema,
  loginSchema,
} from "./auth.validation.js";

import {
  signupUser,
  loginUser,
} from "./auth.service.js";

// POST /api/v1/auth/signup
export const signup = async (
  req: Request,
  res: Response
): Promise<void> => {
  // Validate request body
  const validation = signupSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      400,
      "Validation failed",
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  // Call signup service
  const user = await signupUser(validation.data);

  // Send response
  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: user,
  });
};

// POST /api/v1/auth/login
export const login = async (
  req: Request,
  res: Response
): Promise<void> => {
  // Validate request body
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      400,
      "Validation failed",
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  // Call login service
  const result = await loginUser(validation.data);

  // Send response
  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};
