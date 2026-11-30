import type { Request, Response } from "express";

import { AppError } from "../../utils/app-error.js";

import {
  createEventSchema,
  updateEventSchema,
  eventIdSchema,
} from "./event.validation.js";

import {
  createEvent as createEventService,
  getAllEvents,
  getEventById,
  updateEvent as updateEventService,
  deleteEvent as deleteEventService,
} from "./event.service.js";

// POST /api/v1/events
export const createEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = createEventSchema.safeParse(req.body);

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

  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const event = await createEventService(
    validation.data,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: event,
  });
};

// GET /api/v1/events
export const getEvents = async (
  req: Request,
  res: Response
): Promise<void> => {
  const searchValue = req.query.search;

  if (
    searchValue !== undefined &&
    typeof searchValue !== "string"
  ) {
    throw new AppError(400, "Search parameter must be a string");
  }

  const events = await getAllEvents(searchValue);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: events,
  });
};

// GET /api/v1/events/:id
export const getEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = eventIdSchema.safeParse(req.params);

  if (!validation.success) {
    throw new AppError(
      400,
      "Invalid event ID",
      validation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  const event = await getEventById(validation.data.id);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: event,
  });
};

// PATCH /api/v1/events/:id
export const updateEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const idValidation = eventIdSchema.safeParse(req.params);

  if (!idValidation.success) {
    throw new AppError(400, "Invalid event ID");
  }

  const bodyValidation = updateEventSchema.safeParse(req.body);

  if (!bodyValidation.success) {
    throw new AppError(
      400,
      "Validation failed",
      bodyValidation.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))
    );
  }

  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const event = await updateEventService(
    idValidation.data.id,
    req.user.id,
    bodyValidation.data
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: event,
  });
};

// DELETE /api/v1/events/:id
export const deleteEvent = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = eventIdSchema.safeParse(req.params);

  if (!validation.success) {
    throw new AppError(400, "Invalid event ID");
  }

  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  await deleteEventService(
    validation.data.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};
