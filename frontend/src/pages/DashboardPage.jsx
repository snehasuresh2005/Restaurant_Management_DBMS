import { useEffect, useState } from "react";
import api from "../api";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchStats() {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get("/stats");
        if (cancelled) return;
        setStats(response.data);
      } catch (err) {
        console.error("Failed to load dashboard stats:", err.message || err);
        if (!cancelled) setError("Unable to load statistics");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-gray-500">Loading dashboard...</div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-red-600">{error || "Unable to load statistics"}</div>
      </div>
    );
  }

  // Ensure stats structure exists with defaults
  const safeStats = {
    counts: stats.counts || {},
    financial: stats.financial || {},
    topPerformers: stats.topPerformers || {},
    recent: stats.recent || { orders: [], reservations: [] },
    orderStatusBreakdown: stats.orderStatusBreakdown || [],
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-800">Dashboard Overview</h2>
        <p className="text-gray-600 mt-1">
          Welcome to the Restaurant Management System
        </p>
      </div>

      {/* Main Statistics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Restaurants"
          value={safeStats.counts.restaurants || 0}
          icon="🏢"
          color="bg-blue-100"
          textColor="text-blue-800"
        />
        <StatCard
          title="Total Employees"
          value={safeStats.counts.employees || 0}
          icon="👥"
          color="bg-green-100"
          textColor="text-green-800"
        />
        <StatCard
          title="Total Customers"
          value={safeStats.counts.customers || 0}
          icon="👤"
          color="bg-purple-100"
          textColor="text-purple-800"
        />
        <StatCard
          title="Menu Items"
          value={safeStats.counts.menuItems || 0}
          icon="🍽️"
          color="bg-orange-100"
          textColor="text-orange-800"
        />
      </div>

      {/* Order Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={safeStats.counts.orders || 0}
          icon="📋"
          color="bg-indigo-100"
          textColor="text-indigo-800"
        />
        <StatCard
          title="Pending Orders"
          value={safeStats.counts.pendingOrders || 0}
          icon="⏳"
          color="bg-yellow-100"
          textColor="text-yellow-800"
        />
        <StatCard
          title="Today's Orders"
          value={safeStats.counts.todayOrders || 0}
          icon="📅"
          color="bg-pink-100"
          textColor="text-pink-800"
        />
        <StatCard
          title="Avg Order Value"
          value={formatCurrency(safeStats.financial.avgOrderValue || 0)}
          icon="💵"
          color="bg-teal-100"
          textColor="text-teal-800"
        />
      </div>

      {/* Financial Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          title="Total Revenue (Completed)"
          value={formatCurrency(safeStats.financial.totalRevenue || 0)}
          icon="💰"
          color="bg-emerald-100"
          textColor="text-emerald-800"
          large
        />
        <StatCard
          title="Total Salary Expenses"
          value={formatCurrency(safeStats.financial.totalSalary || 0)}
          icon="💸"
          color="bg-red-100"
          textColor="text-red-800"
          large
        />
      </div>

      {/* Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TopPerformerCard
          title="Top Restaurant"
          data={safeStats.topPerformers.restaurant}
          icon="🏆"
          fields={[
            { label: "Orders", value: safeStats.topPerformers.restaurant?.orderCount || 0 },
            {
              label: "Revenue",
              value: formatCurrency(safeStats.topPerformers.restaurant?.revenue || 0),
            },
          ]}
        />
        <TopPerformerCard
          title="Top Employee"
          data={safeStats.topPerformers.employee}
          icon="⭐"
          fields={[
            { label: "Position", value: safeStats.topPerformers.employee?.position || "N/A" },
            {
              label: "Orders Served",
              value: safeStats.topPerformers.employee?.ordersServed || 0,
            },
          ]}
        />
        <TopPerformerCard
          title="Top Menu Item"
          data={safeStats.topPerformers.menuItem}
          icon="🌟"
          fields={[
            { label: "Category", value: safeStats.topPerformers.menuItem?.category || "N/A" },
            { label: "Total Sold", value: safeStats.topPerformers.menuItem?.totalSold || 0 },
          ]}
        />
      </div>

      {/* Order Status Breakdown */}
      {safeStats.orderStatusBreakdown && safeStats.orderStatusBreakdown.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Order Status Breakdown</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {safeStats.orderStatusBreakdown.map((item) => (
              <div key={item.status} className="text-center">
                <div className="text-2xl font-bold text-gray-800">{item.count}</div>
                <div className="text-sm text-gray-600 capitalize">{item.status}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Orders</h3>
          {safeStats.recent.orders.length > 0 ? (
            <div className="space-y-3">
              {safeStats.recent.orders.map((order) => (
                <div
                  key={order.orderID}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded"
                >
                  <div>
                    <div className="font-medium text-gray-800">
                      Order #{order.orderID}
                    </div>
                    <div className="text-sm text-gray-600">
                      {order.customerName || "Guest"} • {order.restaurantName || "N/A"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-800">
                      {formatCurrency(order.totalAmount)}
                    </div>
                    <div className={`text-xs px-2 py-1 rounded ${getStatusColor(order.status)}`}>
                      {order.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No recent orders</p>
          )}
        </div>

        {/* Upcoming Reservations */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Upcoming Reservations
          </h3>
          {safeStats.recent.reservations.length > 0 ? (
            <div className="space-y-3">
              {safeStats.recent.reservations.map((res) => (
                <div
                  key={res.reservationID}
                  className="flex justify-between items-center p-3 bg-gray-50 rounded"
                >
                  <div>
                    <div className="font-medium text-gray-800">{res.customerName}</div>
                    <div className="text-sm text-gray-600">
                      {res.restaurantName} • {res.numberOfPeople} people
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-gray-800">
                      {formatDate(res.reservationDate)}
                    </div>
                    <div className="text-xs text-gray-600">{res.reservationTime}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No upcoming reservations</p>
          )}
        </div>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 mx-auto">
            <span className="text-xl text-blue-800">📋</span>
          </div>
          <h3 className="text-lg font-semibold text-blue-800 mt-3">Menu</h3>
          <p className="text-gray-700 mt-2">Add or view food items</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-green-100 mx-auto">
            <span className="text-xl text-green-800">🧾</span>
          </div>
          <h3 className="text-lg font-semibold text-green-800 mt-3">Orders</h3>
          <p className="text-gray-700 mt-2">Manage customer orders</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-yellow-100 mx-auto">
            <span className="text-xl text-yellow-800">📅</span>
          </div>
          <h3 className="text-lg font-semibold text-yellow-800 mt-3">Reservations</h3>
          <p className="text-gray-700 mt-2">Handle table bookings</p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color = "bg-white", textColor = "text-gray-800", large = false }) {
  // card uses consistent white background; `color`/`textColor` are used for the icon badge
  return (
    <div className={`bg-white p-6 rounded-lg shadow`}>
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <div className="text-sm text-gray-600 mb-1">{title}</div>
          <div className={`${large ? "text-3xl" : "text-2xl"} font-bold ${textColor}`}>
            {value}
          </div>
        </div>
        <div className="ml-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
            <span className={`text-xl ${textColor}`}>{icon}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TopPerformerCard({ title, data, icon, fields }) {
  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <div className="flex items-center mb-4">
        <span className="text-2xl mr-2">{icon}</span>
        <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
      </div>
      {data ? (
        <div>
          <div className="text-xl font-bold text-gray-800 mb-3">{data.name}</div>
          <div className="space-y-2">
            {fields.map((field, idx) => (
              <div key={idx} className="flex justify-between text-sm">
                <span className="text-gray-600">{field.label}:</span>
                <span className="font-medium text-gray-800">{field.value}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-gray-500 text-sm">No data available</p>
      )}
    </div>
  );
}

function formatCurrency(amount) {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
      Number(amount) || 0
    );
  } catch {
    return `₹${Number(amount).toFixed(2)}`;
  }
}

function formatDate(dateStr) {
  try {
    const date = new Date(dateStr);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  } catch {
    return dateStr;
  }
}

function getStatusColor(status) {
  const colors = {
    pending: "bg-yellow-100 text-yellow-800",
    preparing: "bg-blue-100 text-blue-800",
    served: "bg-purple-100 text-purple-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
  };
  return colors[status] || "bg-gray-100 text-gray-800";
}
