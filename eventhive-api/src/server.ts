import app from "./app.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, () => {
  console.log(
    `EventHive server running on port ${env.PORT}`
  );
});

// Handle unexpected server errors
server.on("error", (error) => {
  console.error("Server startup error:", error);
  process.exit(1);
});

