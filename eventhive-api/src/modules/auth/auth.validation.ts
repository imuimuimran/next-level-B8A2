
import { z } from "zod";

// Signup validation
export const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),

  email: z.string().trim().email("Please provide a valid email"),

  password: z.string().min(1, "Password is required"),

  role: z
    .enum(["attendee", "organizer"])
    .default("attendee"),
});

// Login validation
export const loginSchema = z.object({
  email: z.string().trim().email("Please provide a valid email"),

  password: z.string().min(1, "Password is required"),
});

// TypeScript types inferred from the schemas
export type SignupInput = z.infer<typeof signupSchema>;

export type LoginInput = z.infer<typeof loginSchema>;
