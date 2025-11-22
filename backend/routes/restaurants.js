// backend/routes/restaurants.js
import express from "express";
import { pool } from "../db.js";

const router = express.Router();

// Get all restaurants
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT restaurantID, name, address, city, phone, created_at FROM Restaurant ORDER BY restaurantID DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add a restaurant
router.post("/add", async (req, res) => {
  try {
    const { name, address, city, phone } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: "Restaurant name is required" });
    }
    if (name.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Restaurant name must be at least 2 characters" });
    }

    // Check for duplicate name
    const [existing] = await pool.query(
      "SELECT restaurantID FROM Restaurant WHERE name = ?",
      [name.trim()]
    );
    if (existing.length > 0) {
      return res.status(400).json({ error: "Restaurant name already exists" });
    }

    // Phone validation (optional)
    if (phone) {
      const phoneRegex = /^[0-9+\-\(\) ]{7,20}$/;
      if (!phoneRegex.test(phone)) {
        return res.status(400).json({ error: "Invalid phone format" });
      }
    }

    const [result] = await pool.query(
      "INSERT INTO Restaurant (name, address, city, phone) VALUES (?, ?, ?, ?)",
      [name.trim(), address || null, city || null, phone || null]
    );
    res.json({
      message: "Restaurant added successfully",
      restaurantID: result.insertId,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Restaurant name already exists" });
    }
    if (err.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res.status(400).json({ error: "Invalid phone format" });
    }
    res.status(400).json({ error: err.message });
  }
});

export default router;
