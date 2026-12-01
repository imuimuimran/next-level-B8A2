import { Router } from "express";

import {
  createBooking,
  getBookings,
  cancelBooking,
} from "./booking.controller.js";

import { authenticate } from "../../middleware/auth.middleware.js";

const router = Router();

// POST /api/v1/bookings
router.post("/", authenticate, createBooking);

// GET /api/v1/bookings
router.get("/", authenticate, getBookings);

// PATCH /api/v1/bookings/:id/cancel
router.patch("/:id/cancel", authenticate, cancelBooking);

export default router;
