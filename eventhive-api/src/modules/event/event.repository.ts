import pool from "../../config/db.js";

import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

import { AppError } from "../../utils/app-error.js";

export interface EventRecord {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRecord {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

// Create an event
export const createEvent = async (
  eventData: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      eventData.title,
      eventData.description,
      eventData.category,
      eventData.date,
      eventData.location,
      eventData.total_seats,
      eventData.price,
      organizerId,
    ]
  );

  return result.rows[0];
};

// Retrieve all events with optional search
export const findAllEvents = async (
  search?: string
): Promise<EventRecord[]> => {
  const result = await pool.query<EventRecord>(
    `SELECT *
     FROM events
     WHERE (
       $1::TEXT IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search ?? null]
  );

  return result.rows;
};

// Retrieve one event with organizer information
export const findEventById = async (
  id: number
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<EventWithOrganizer>(
    `SELECT
      e.*,
      json_build_object(
        'id', u.id,
        'name', u.name,
        'email', u.email
      ) AS organizer
     FROM events e
     INNER JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id]
  );

  return result.rows[0] ?? null;
};

// Update an event safely, including seat inventory
export const updateEvent = async (
  id: number,
  eventData: UpdateEventInput
): Promise<EventRecord | null> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row to prevent concurrent booking changes
    const eventResult = await client.query<EventRecord>(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    const existingEvent = eventResult.rows[0];

    if (!existingEvent) {
      await client.query("ROLLBACK");
      return null;
    }

    let availableSeats = existingEvent.available_seats;

    // Recalculate available seats only when total_seats is updated
    if (eventData.total_seats !== undefined) {
      const soldResult = await client.query<{ sold: string }>(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1
         AND status = 'confirmed'`,
        [id]
      );

      const soldTickets = Number(soldResult.rows[0].sold);

      if (eventData.total_seats < soldTickets) {
        throw new AppError(
          400,
          "Total seats cannot be less than confirmed tickets sold"
        );
      }

      availableSeats = eventData.total_seats - soldTickets;
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const fields = Object.entries(eventData).filter(
      ([key, value]) =>
        allowedFields.includes(key as (typeof allowedFields)[number]) &&
        value !== undefined
    );

    const values: unknown[] = [];

    const setClauses = fields.map(([key, value], index) => {
      values.push(value);
      return `${key} = $${index + 1}`;
    });

    if (eventData.total_seats !== undefined) {
      values.push(availableSeats);
      setClauses.push(`available_seats = $${values.length}`);
    }

    values.push(id);

    const result = await client.query<EventRecord>(
      `UPDATE events
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// Delete an event only when it has no confirmed bookings
export const deleteEvent = async (
  id: number
): Promise<boolean> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the event row
    const eventResult = await client.query(
      `SELECT id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (eventResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    // Check for confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [id]
    );

    if ((bookingResult.rowCount ?? 0) > 0) {
      throw new AppError(
        400,
        "Cannot delete an event with confirmed bookings"
      );
    }

    // Cancelled bookings will be deleted by ON DELETE CASCADE
    await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [id]
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};
