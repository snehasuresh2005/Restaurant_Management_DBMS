import mysql from "mysql2/promise";
import dotenv from "dotenv";
dotenv.config();

// NOTE: Never commit real credentials; prefer .env file.
export const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASS || "password",
  database: process.env.DB_NAME || "restaurant_system",
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONN_LIMIT) || 10,
  queueLimit: 0,
});

// Optional: basic connectivity check at startup
try {
  await pool.query("SELECT 1");
  console.log("✅ Database connection established");
} catch (err) {
  console.error("❌ Database connection failed:", err.message);
}
