// backend/routes/reservation.js
import express from "express";
import { pool } from "../db.js";
const router = express.Router();

// Create a reservation
router.post("/new", async (req, res) => {
  try {
    const {
      customerID,
      restaurantID,
      reservationDate,
      reservationTime,
      numberOfPeople,
      notes,
    } = req.body;

    const [rows] = await pool.query("CALL make_reservation(?, ?, ?, ?, ?, ?)", [
      customerID,
      restaurantID,
      reservationDate,
      reservationTime,
      numberOfPeople,
      notes,
    ]);

    res.json(rows[0][0]); // returns reservationID
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: err.message });
  }
});

// Get all reservations
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.reservationID, c.name AS customer, res.name AS restaurant,
             r.reservationDate, r.reservationTime, r.numberOfPeople, r.status
      FROM Reservation r
      JOIN Customer c ON r.customerID = c.customerID
      JOIN Restaurant res ON r.restaurantID = res.restaurantID
      ORDER BY r.reservationDate DESC, r.reservationTime DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
