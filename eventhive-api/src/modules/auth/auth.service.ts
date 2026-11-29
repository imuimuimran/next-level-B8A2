
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import { env } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";

import {
  createUser,
  findUserByEmail,
  type CreatedUser,
  type UserRole,
} from "./auth.repository.js";

import type { SignupInput, LoginInput } from "./auth.validation.js";

// Password hashing configuration
const SALT_ROUNDS = 10;

// Signup service
export const signupUser = async (
  input: SignupInput
): Promise<CreatedUser> => {
  const email = input.email.toLowerCase();

  // Check whether the email is already registered
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new AppError(409, "Email already exists");
  }

  // Hash the password before saving it
  const hashedPassword = await bcrypt.hash(
    input.password,
    SALT_ROUNDS
  );

  try {
    const newUser = await createUser({
      name: input.name,
      email,
      password: hashedPassword,
      role: input.role,
    });

    return newUser;
  } catch (error) {
    // Handle a duplicate email caused by a concurrent signup request
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already exists");
    }

    throw error;
  }
};

// Login response user information
export interface LoginUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// Login service
export const loginUser = async (
  input: LoginInput
): Promise<{
  token: string;
  user: LoginUser;
}> => {
  const email = input.email.toLowerCase();

  // Find the user
  const user = await findUserByEmail(email);

  // Use the same error message for unknown email and incorrect password
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  // Compare the submitted password with the stored hash
  const isPasswordValid = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  // Generate JWT containing the required payload
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};
