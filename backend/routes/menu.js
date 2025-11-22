// backend/routes/menu.js
import express from "express";
import { pool } from "../db.js";
const router = express.Router();

// Get menu items
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT m.itemID, m.name, m.price, m.category, s.name AS supplier
      FROM Menu_Item m
      LEFT JOIN Supplier s ON m.supplierID = s.supplierID
      ORDER BY m.itemID DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new menu item
router.post("/add", async (req, res) => {
  try {
    const { name, description, price, category, supplierID } = req.body;
    if (!name) return res.status(400).json({ error: "Name is required" });
    if (!price || price < 0)
      return res.status(400).json({ error: "Valid price is required" });
    const [result] = await pool.query(
      "INSERT INTO Menu_Item (name, description, price, category, supplierID) VALUES (?, ?, ?, ?, ?)",
      [name, description || null, price, category || null, supplierID || null]
    );
    res.json({
      message: "Menu item added successfully",
      itemID: result.insertId,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;
