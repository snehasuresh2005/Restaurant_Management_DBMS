// backend/routes/orders.js
import express from "express";
import { pool } from "../db.js";
const router = express.Router();

// Place new order using JSON array
router.post("/place", async (req, res) => {
  try {
    const { customerID, employeeID, restaurantID, items } = req.body;

    if (!items || items.length === 0)
      return res.status(400).json({ error: "Items array is required" });

    const itemsJson = JSON.stringify(items);
    const [rows] = await pool.query("CALL place_order_json(?, ?, ?, ?)", [
      customerID,
      employeeID,
      restaurantID,
      itemsJson,
    ]);

    res.json(rows[0][0]); // returns orderID and totalAmount
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// Get all orders
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT o.orderID, c.name AS customer, e.name AS employee,
             o.totalAmount, o.status, o.orderDate
      FROM Orders o
      LEFT JOIN Customer c ON o.customerID = c.customerID
      LEFT JOIN Employee e ON o.employeeID = e.employeeID
      ORDER BY o.orderDate DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update order status
router.patch("/:id/status", async (req, res) => {
  try {
    const orderID = Number(req.params.id);
    const { status } = req.body;
    const allowed = ["pending", "preparing", "served", "completed", "cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const [result] = await pool.query("UPDATE Orders SET status = ? WHERE orderID = ?", [
      status,
      orderID,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ orderID, status });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
