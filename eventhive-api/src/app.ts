
import express from "express";
import { AppError } from "./utils/app-error.js";
import errorHandler from "./middleware/error.middleware.js";

const app = express();

// Parse incoming JSON request bodies
app.use(express.json());

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});

// Centralized error handling
app.use(errorHandler);

export default app;
