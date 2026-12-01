import { Router } from "express";

import {
  createEvent,
  getEvents,
  getEvent,
  updateEvent,
  deleteEvent,
} from "./event.controller.js";

import { authenticate } from "../../middleware/auth.middleware.js";
import { authorize } from "../../middleware/authorize.middleware.js";

const router = Router();

// POST /api/v1/events
// Only organizers can create events
router.post(
  "/",
  authenticate,
  authorize("organizer"),
  createEvent
);

// GET /api/v1/events
// Public route
router.get("/", getEvents);

// GET /api/v1/events/:id
// Public route
router.get("/:id", getEvent);

// PATCH /api/v1/events/:id
// Only organizers can update events
router.patch(
  "/:id",
  authenticate,
  authorize("organizer"),
  updateEvent
);

// DELETE /api/v1/events/:id
// Only organizers can delete events
router.delete(
  "/:id",
  authenticate,
  authorize("organizer"),
  deleteEvent
);

export default router;
