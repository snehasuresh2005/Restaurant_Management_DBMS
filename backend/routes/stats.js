import express from "express";
import { pool } from "../db.js";

const router = express.Router();

// GET /api/stats - Get comprehensive dashboard statistics
router.get("/", async (req, res) => {
  try {
    // Use Promise.allSettled to handle potential errors gracefully
    const results = await Promise.allSettled([
      // Restaurant count
      pool.query("SELECT COUNT(*) as count FROM Restaurant"),
      
      // Employee count
      pool.query("SELECT COUNT(*) as count FROM Employee"),
      
      // Customer count
      pool.query("SELECT COUNT(*) as count FROM Customer"),
      
      // Order count
      pool.query("SELECT COUNT(*) as count FROM Orders"),
      
      // Menu item count
      pool.query("SELECT COUNT(*) as count FROM Menu_Item"),
      
      // Total salary
      pool.query("SELECT IFNULL(SUM(salary), 0) as total FROM Employee"),
      
      // Pending orders
      pool.query("SELECT COUNT(*) as count FROM Orders WHERE status = 'pending'"),
      
      // Today's orders
      pool.query("SELECT COUNT(*) as count FROM Orders WHERE DATE(orderDate) = CURDATE()"),
      
  // Total revenue (completed orders)
  pool.query("SELECT IFNULL(SUM(totalAmount), 0) as total FROM Orders WHERE status = 'completed'"),
      
  // Average order value (across all orders)
  // Previously this averaged only completed orders which could show 0 if none were completed.
  pool.query("SELECT IFNULL(AVG(totalAmount), 0) as avg FROM Orders"),
      
      // Top restaurant by order count
      pool.query(`
        SELECT r.restaurantID, r.name, COUNT(o.orderID) as orderCount, IFNULL(SUM(o.totalAmount), 0) as revenue
        FROM Restaurant r
        LEFT JOIN Orders o ON r.restaurantID = o.restaurantID
        GROUP BY r.restaurantID, r.name
        ORDER BY orderCount DESC
        LIMIT 1
      `),
      
      // Top employee by orders served
      pool.query(`
        SELECT e.employeeID, e.name, e.position, COUNT(o.orderID) as ordersServed
        FROM Employee e
        LEFT JOIN Orders o ON e.employeeID = o.employeeID
        GROUP BY e.employeeID, e.name, e.position
        ORDER BY ordersServed DESC
        LIMIT 1
      `),
      
      // Top menu item by quantity sold
      pool.query(`
        SELECT m.itemID, m.name, m.category, IFNULL(SUM(oi.quantity), 0) as totalSold
        FROM Menu_Item m
        LEFT JOIN Order_Item oi ON m.itemID = oi.itemID
        GROUP BY m.itemID, m.name, m.category
        ORDER BY totalSold DESC
        LIMIT 1
      `),
      
      // Recent orders
      pool.query(`
        SELECT o.orderID, o.status, o.totalAmount, o.orderDate,
               c.name as customerName, r.name as restaurantName
        FROM Orders o
        LEFT JOIN Customer c ON o.customerID = c.customerID
        LEFT JOIN Restaurant r ON o.restaurantID = r.restaurantID
        ORDER BY o.orderDate DESC
        LIMIT 5
      `),
      
      // Upcoming reservations
      pool.query(`
        SELECT res.reservationID, res.reservationDate, res.reservationTime, 
               res.numberOfPeople, res.status,
               c.name as customerName, r.name as restaurantName
        FROM Reservation res
        JOIN Customer c ON res.customerID = c.customerID
        JOIN Restaurant r ON res.restaurantID = r.restaurantID
        WHERE res.reservationDate >= CURDATE() AND res.status = 'booked'
        ORDER BY res.reservationDate, res.reservationTime
        LIMIT 5
      `),
      
      // Order status breakdown
      pool.query(`
        SELECT status, COUNT(*) as count
        FROM Orders
        GROUP BY status
      `),
    ]);

    // Helper to safely extract values from settled promises
    const getValue = (result, defaultValue = []) => {
      if (result.status === 'fulfilled') {
        // pool.query returns [rows, fields], we need just rows
        return result.value[0] || defaultValue;
      }
      console.error('Query failed:', result.reason);
      return defaultValue;
    };

    const [
      restaurantCount,
      employeeCount,
      customerCount,
      orderCount,
      menuItemCount,
      totalSalary,
      pendingOrders,
      todayOrders,
      totalRevenue,
      avgOrderValue,
      topRestaurant,
      topEmployee,
      topMenuItem,
      recentOrders,
      upcomingReservations,
      statusBreakdown,
    ] = results.map(r => getValue(r));

    res.json({
      counts: {
        restaurants: restaurantCount[0]?.count || 0,
        employees: employeeCount[0]?.count || 0,
        customers: customerCount[0]?.count || 0,
        orders: orderCount[0]?.count || 0,
        menuItems: menuItemCount[0]?.count || 0,
        pendingOrders: pendingOrders[0]?.count || 0,
        todayOrders: todayOrders[0]?.count || 0,
      },
      financial: {
        totalSalary: parseFloat(totalSalary[0]?.total || 0),
        totalRevenue: parseFloat(totalRevenue[0]?.total || 0),
        avgOrderValue: parseFloat(avgOrderValue[0]?.avg || 0),
      },
      topPerformers: {
        restaurant: topRestaurant[0] || null,
        employee: topEmployee[0] || null,
        menuItem: topMenuItem[0] || null,
      },
      recent: {
        orders: recentOrders || [],
        reservations: upcomingReservations || [],
      },
      orderStatusBreakdown: statusBreakdown || [],
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
