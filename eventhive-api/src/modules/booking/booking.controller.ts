import type { Request, Response } from "express";

import { AppError } from "../../utils/app-error.js";

import {
  createBookingSchema,
  bookingIdSchema,
} from "./booking.validation.js";

import {
  createBooking as createBookingService,
  getMyBookings,
  cancelBooking as cancelBookingService,
} from "./booking.service.js";

// POST /api/v1/bookings
export const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = createBookingSchema.safeParse(req.body);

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

  const booking = await createBookingService(
    validation.data,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: booking,
  });
};

// GET /api/v1/bookings
export const getBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }

  const bookings = await getMyBookings(req.user.id);

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: bookings,
  });
};

// PATCH /api/v1/bookings/:id/cancel
export const cancelBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validation = bookingIdSchema.safeParse(req.params);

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

  const booking = await cancelBookingService(
    validation.data.id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Booking cancelled successfully",
    data: booking,
  });
};
