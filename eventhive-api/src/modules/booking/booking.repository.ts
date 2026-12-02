import pool from "../../config/db.js";
import { AppError } from "../../utils/app-error.js";
import type { CreateBookingInput } from "./booking.validation.js";

// Booking database record
export interface BookingRecord {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: "confirmed" | "cancelled";
  created_at: Date;
  updated_at: Date;
}

// Booking record with event information
export interface BookingWithEvent extends BookingRecord {
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
}

// Create a booking using a database transaction
export const createBooking = async (
  input: CreateBookingInput,
  attendeeId: number
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row to prevent simultaneous overbooking
    const eventResult = await client.query<{
      id: number;
      organizer_id: number;
      date: Date;
      price: string;
      available_seats: number;
    }>(
      `SELECT id, organizer_id, date, price, available_seats
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [input.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // An organizer cannot book their own event
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "You cannot book your own event");
    }

    // Do not allow booking after the event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book tickets for a past event");
    }

    // Check available seats
    if (input.tickets_booked > event.available_seats) {
      throw new AppError(400, "Not enough seats available");
    }

    // Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [input.tickets_booked, event.id]
    );

    // Calculate total price using PostgreSQL NUMERIC arithmetic
    const bookingResult = await client.query<BookingRecord>(
      `INSERT INTO bookings (
         event_id,
         attendee_id,
         tickets_booked,
         total_price,
         status
       )
       VALUES (
         $1,
         $2,
         $3::INT,
        ($4::NUMERIC * $3::INT)::NUMERIC(10, 2),
         'confirmed'
       )
       RETURNING *`,
      [
        event.id,
        attendeeId,
        input.tickets_booked,
        event.price,
      ]
    );

    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Retrieve bookings belonging to a specific user
export const findBookingsByAttendeeId = async (
  attendeeId: number
): Promise<BookingWithEvent[]> => {
  const result = await pool.query<BookingWithEvent>(
    `SELECT
       b.id,
       b.event_id,
       b.attendee_id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       b.updated_at,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     INNER JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId]
  );

  return result.rows;
};

// Cancel a booking and restore the event's available seats
export const cancelBooking = async (
  bookingId: number,
  attendeeId: number
): Promise<BookingRecord> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // First, check whether the booking exists
    const initialBookingResult = await client.query<{
      id: number;
      event_id: number;
      attendee_id: number;
    }>(
      `SELECT id, event_id, attendee_id
       FROM bookings
       WHERE id = $1`,
      [bookingId]
    );

    const initialBooking = initialBookingResult.rows[0];

    if (!initialBooking) {
      throw new AppError(404, "Booking not found");
    }

    // Check ownership before checking the event date
    if (initialBooking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    // Lock the event first. Booking creation and event updates
    // use the same event-first lock order.
    const eventResult = await client.query<{
      id: number;
      date: Date;
    }>(
      `SELECT id, date
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [initialBooking.event_id]
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // Lock the booking and recheck its current state
    const bookingResult = await client.query<BookingRecord>(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking has already been cancelled");
    }

    // Do not allow cancellation after the event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot cancel a booking after the event date");
    }

    // Change booking status
    const cancelledResult = await client.query<BookingRecord>(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId]
    );

    // Restore the seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, event.id]
    );

    await client.query("COMMIT");

    return cancelledResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
