import {
  createBooking as createBookingRepository,
  findBookingsByAttendeeId,
  cancelBooking as cancelBookingRepository,
  type BookingRecord,
  type BookingWithEvent,
} from "./booking.repository.js";

import type { CreateBookingInput } from "./booking.validation.js";

// Create a booking
export const createBooking = async (
  input: CreateBookingInput,
  attendeeId: number
): Promise<BookingRecord> => {
  return createBookingRepository(input, attendeeId);
};

// Retrieve all bookings belonging to a user
export const getMyBookings = async (
  attendeeId: number
): Promise<BookingWithEvent[]> => {
  return findBookingsByAttendeeId(attendeeId);
};

// Cancel a booking
export const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<BookingRecord> => {
  return cancelBookingRepository(bookingId, attendeeId);
};
