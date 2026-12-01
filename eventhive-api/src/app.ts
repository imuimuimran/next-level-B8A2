import express from "express";
import { AppError } from "./utils/app-error.js";
import errorHandler from "./middleware/error.middleware.js";
import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js";

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// API routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});

// Centralized error handling
app.use(errorHandler);

export default app;
