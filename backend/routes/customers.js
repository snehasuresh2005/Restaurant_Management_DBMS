// backend/routes/customers.js
import express from "express";
import { pool } from "../db.js";
const router = express.Router();

// Get all customers
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM Customer ORDER BY customerID DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new customer
router.post("/add", async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: "Name is required" });
    }
    if (name.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Name must be at least 2 characters" });
    }

    // Email validation (optional but if provided must be valid)
    if (email) {
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email format" });
      }

      // Check for duplicate email
      const [existing] = await pool.query(
        "SELECT customerID FROM Customer WHERE email = ?",
        [email]
      );
      if (existing.length > 0) {
        return res.status(400).json({ error: "Email already exists" });
      }
    }

    // Phone validation (optional but if provided must be valid)
    if (phone) {
      const phoneRegex = /^[0-9+\-\(\) ]{7,20}$/;
      if (!phoneRegex.test(phone)) {
        return res
          .status(400)
          .json({
            error:
              "Invalid phone format (7-20 digits, +, -, (), spaces allowed)",
          });
      }
    }

    const [result] = await pool.query(
      "INSERT INTO Customer (name, email, phone) VALUES (?, ?, ?)",
      [name.trim(), email || null, phone || null]
    );
    res.json({
      message: "Customer added successfully",
      customerID: result.insertId,
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "Email already exists" });
    }
    if (err.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      return res.status(400).json({ error: "Invalid email or phone format" });
    }
    res.status(400).json({ error: err.message });
  }
});

export default router;
