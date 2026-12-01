import { z } from "zod";

// Create booking validation
export const createBookingSchema = z.object({
  event_id: z.number()
    .int("Event ID must be an integer")
    .positive("Event ID must be a positive integer"),

  tickets_booked: z.number()
    .int("Tickets booked must be an integer")
    .positive("At least one ticket must be booked"),
}).strict();

// Booking ID validation
export const bookingIdSchema = z.object({
  id: z.coerce.number()
    .int("Booking ID must be an integer")
    .positive("Booking ID must be a positive integer"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
