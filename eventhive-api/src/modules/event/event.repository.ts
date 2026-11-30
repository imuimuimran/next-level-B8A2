import pool from "../../config/db.js";

import type { CreateEventInput, UpdateEventInput } from "./event.validation.js";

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

// Update an event using only permitted fields
export const updateEvent = async (
  id: number,
  eventData: UpdateEventInput
): Promise<EventRecord | null> => {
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

  if (fields.length === 0) {
    return null;
  }

  const values: unknown[] = [];
  const setClauses = fields.map(([key, value], index) => {
    values.push(value);
    return `${key} = $${index + 1}`;
  });

  values.push(id);

  const result = await pool.query<EventRecord>(
    `UPDATE events
     SET ${setClauses.join(", ")}
     WHERE id = $${values.length}
     RETURNING *`,
    values
  );

  return result.rows[0] ?? null;
};

// Delete an event
export const deleteEvent = async (
  id: number
): Promise<boolean> => {
  const result = await pool.query(
    `DELETE FROM events
     WHERE id = $1`,
    [id]
  );

  return (result.rowCount ?? 0) > 0;
};
