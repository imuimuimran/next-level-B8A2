import { AppError } from "../../utils/app-error.js";

import {
  createEvent as createEventRepository,
  findAllEvents,
  findEventById,
  updateEvent as updateEventRepository,
  deleteEvent as deleteEventRepository,
  type EventRecord,
  type EventWithOrganizer,
} from "./event.repository.js";

import type {
  CreateEventInput,
  UpdateEventInput,
} from "./event.validation.js";

// Create a new event
export const createEvent = async (
  input: CreateEventInput,
  organizerId: number
): Promise<EventRecord> => {
  return createEventRepository(input, organizerId);
};

// Retrieve all events
export const getAllEvents = async (
  search?: string
): Promise<EventRecord[]> => {
  return findAllEvents(search);
};

// Retrieve a single event
export const getEventById = async (
  id: number
): Promise<EventWithOrganizer> => {
  const event = await findEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

// Update an event
export const updateEvent = async (
  id: number,
  organizerId: number,
  input: UpdateEventInput
): Promise<EventRecord> => {
  // Check whether the event exists and retrieve its owner
  const existingEvent = await findEventById(id);

  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  // Verify organizer ownership
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(
      403,
      "You are not authorized to update this event"
    );
  }

  const updatedEvent = await updateEventRepository(id, input);

  if (!updatedEvent) {
    throw new AppError(404, "Event not found");
  }

  return updatedEvent;
};

// Delete an event
export const deleteEvent = async (
  id: number,
  organizerId: number
): Promise<void> => {
  // Check whether the event exists and retrieve its owner
  const existingEvent = await findEventById(id);

  if (!existingEvent) {
    throw new AppError(404, "Event not found");
  }

  // Verify organizer ownership
  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError(
      403,
      "You are not authorized to delete this event"
    );
  }

  const deleted = await deleteEventRepository(id);

  if (!deleted) {
    throw new AppError(404, "Event not found");
  }
};
