
import { z } from "zod";

// Create event validation
export const createEventSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),

  description: z.string().trim().min(1, "Description is required"),

  category: z.string().trim().min(1, "Category is required"),

  date: z.coerce.date(),

  location: z.string().trim().min(1, "Location is required"),

  total_seats: z
    .number()
    .int("Total seats must be an integer")
    .positive("Total seats must be greater than zero"),

  price: z
    .number()
    .nonnegative("Price cannot be negative"),
});

// Update event validation
export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, "Title cannot be empty").optional(),

    description: z
      .string()
      .trim()
      .min(1, "Description cannot be empty")
      .optional(),

    category: z
      .string()
      .trim()
      .min(1, "Category cannot be empty")
      .optional(),

    date: z.coerce.date().optional(),

    location: z
      .string()
      .trim()
      .min(1, "Location cannot be empty")
      .optional(),

    total_seats: z
      .number()
      .int("Total seats must be an integer")
      .positive("Total seats must be greater than zero")
      .optional(),

    price: z
      .number()
      .nonnegative("Price cannot be negative")
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided for update",
    }
  );

// Event ID validation
export const eventIdSchema = z.object({
  id: z.coerce
    .number()
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive integer"),
});

// Inferred TypeScript types
export type CreateEventInput = z.infer<typeof createEventSchema>;

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
