// backend/routes/employees.js
import express from "express";
import { pool } from "../db.js";
const router = express.Router();

// Get all employees
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT e.employeeID, e.name, e.position, e.salary, r.name AS restaurant
      FROM Employee e
      JOIN Restaurant r ON e.restaurantID = r.restaurantID
      ORDER BY e.employeeID DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new employee
router.post("/add", async (req, res) => {
  try {
    const { name, address, salary, position, restaurantID } = req.body;

    // Validation
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: "Employee name is required" });
    }
    if (name.trim().length < 2) {
      return res
        .status(400)
        .json({ error: "Name must be at least 2 characters" });
    }
    if (!restaurantID) {
      return res.status(400).json({ error: "Restaurant is required" });
    }

    // Verify restaurant exists
    const [restaurant] = await pool.query(
      "SELECT restaurantID FROM Restaurant WHERE restaurantID = ?",
      [restaurantID]
    );
    if (restaurant.length === 0) {
      return res.status(400).json({ error: "Invalid restaurant ID" });
    }

    // Salary validation
    const salaryNum = parseFloat(salary) || 0;
    if (salaryNum < 0) {
      return res.status(400).json({ error: "Salary cannot be negative" });
    }

    const [result] = await pool.query(
      "INSERT INTO Employee (name, address, salary, position, restaurantID) VALUES (?, ?, ?, ?, ?)",
      [name.trim(), address || null, salaryNum, position || null, restaurantID]
    );
    res.json({
      message: "Employee added successfully",
      employeeID: result.insertId,
    });
  } catch (err) {
    if (err.sqlMessage && err.sqlMessage.includes("salary")) {
      return res.status(400).json({ error: "Salary cannot be negative" });
    }
    res.status(400).json({ error: err.message });
  }
});

export default router;
