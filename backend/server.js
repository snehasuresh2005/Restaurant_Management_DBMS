import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./db.js";
import ordersRouter from "./routes/orders.js";
import reservationRouter from "./routes/reservation.js";
import employeesRouter from "./routes/employees.js";
import menuRouter from "./routes/menu.js";
import customersRouter from "./routes/customers.js";
import restaurantsRouter from "./routes/restaurants.js";
import statsRouter from "./routes/stats.js";

// Load environment variables early
dotenv.config();

const app = express();
app.use(
  cors({
    origin: (origin, callback) => {
      const allowed = (process.env.CORS_ORIGIN || "*")
        .split(",")
        .map((s) => s.trim());
      if (allowed.includes("*") || !origin || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS not allowed for this origin: " + origin));
    },
    credentials: true,
  })
);
app.use(express.json());

// Health & root endpoints
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "Restaurant Management Backend running" });
});
app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "up" });
  } catch (err) {
    res.status(500).json({ status: "down", error: err.message });
  }
});

// API Routes
app.use("/api/orders", ordersRouter);
app.use("/api/reservations", reservationRouter);
app.use("/api/employees", employeesRouter);
app.use("/api/menu", menuRouter);
app.use("/api/customers", customersRouter);
app.use("/api/restaurants", restaurantsRouter);
app.use("/api/stats", statsRouter);

// 404 handler (after routes)
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal Server Error" });
});

const PORT = Number(process.env.PORT) || 5000;
const server = app.listen(PORT, () =>
  console.log(`Server listening on http://localhost:${PORT}`)
);

// Graceful shutdown
const shutdown = async (signal) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  try {
    await pool.end();
    console.log("Database connections closed.");
  } catch (e) {
    console.error("Error closing DB pool", e);
  }
  server.close(() => {
    console.log("HTTP server closed. Bye!");
    process.exit(0);
  });
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
