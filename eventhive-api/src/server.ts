import app from "./app.js";
import { env } from "./config/env.js";
import pool from "./config/db.js";

const startServer = async (): Promise<void> => {
  try {
    const result = await pool.query<{
      current_database: string;
      current_user: string;
    }>("SELECT current_database(), current_user");

    console.log("PostgreSQL connected successfully!");
    console.log("Database:", result.rows[0].current_database);
    console.log("User:", result.rows[0].current_user);

    const server = app.listen(env.PORT, () => {
      console.log(`EventHive server running on port ${env.PORT}`);
    });

    server.on("error", (error) => {
      console.error("Server startup error:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Unable to connect to PostgreSQL:", error);
    await pool.end();
    process.exit(1);
  }
};

void startServer();
