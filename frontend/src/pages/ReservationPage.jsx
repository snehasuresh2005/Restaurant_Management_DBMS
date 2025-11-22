import { useState, useEffect } from "react";
import { API_URL } from "../config";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function ReservationPage() {
  const [reservations, setReservations] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({
    customerID: "",
    restaurantID: "",
    reservationDate: "",
    reservationTime: "",
    numberOfPeople: "",
    notes: "",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchReservations = async () => {
    try {
      const res = await fetch(`${API_URL}/reservations`);
      const data = await res.json();
      setReservations(data);
    } catch {
      setToast({ message: "Error fetching reservations", type: "error" });
    }
  };

  const fetchRestaurants = async () => {
    try {
      const res = await fetch(`${API_URL}/restaurants`);
      const data = await res.json();
      setRestaurants(data);
    } catch (err) {
      console.error("Error fetching restaurants", err);
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/customers`);
      const data = await res.json();
      setCustomers(data);
    } catch (err) {
      console.error("Error fetching customers", err);
    }
  };

  useEffect(() => {
    fetchReservations();
    fetchRestaurants();
    fetchCustomers();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/reservations/new`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({
          message: `Reservation created! ID: ${data.reservationID}`,
          type: "success",
        });
        setForm({
          customerID: "",
          restaurantID: "",
          reservationDate: "",
          reservationTime: "",
          numberOfPeople: "",
          notes: "",
        });
        fetchReservations();
      } else {
        setToast({
          message: data.error || "Failed to create reservation",
          type: "error",
        });
      }
    } catch {
      setToast({ message: "Error connecting to backend", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "reservationID", label: "ID" },
    { key: "customer", label: "Customer" },
    { key: "restaurant", label: "Restaurant" },
    { key: "reservationDate", label: "Date" },
    { key: "reservationTime", label: "Time" },
    { key: "numberOfPeople", label: "People" },
    { key: "status", label: "Status" },
  ];

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Reservations</h2>

      <form
        onSubmit={handleBook}
        className="mb-6 bg-white p-4 rounded-lg shadow flex gap-2 flex-wrap"
      >
        <select
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.customerID}
          onChange={(e) => setForm({ ...form, customerID: e.target.value })}
        >
          <option value="">Select Customer *</option>
          {customers.map((c) => (
            <option key={c.customerID} value={c.customerID}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.restaurantID}
          onChange={(e) => setForm({ ...form, restaurantID: e.target.value })}
        >
          <option value="">Select Restaurant *</option>
          {restaurants.map((r) => (
            <option key={r.restaurantID} value={r.restaurantID}>
              {r.name}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.reservationDate}
          onChange={(e) =>
            setForm({ ...form, reservationDate: e.target.value })
          }
        />
        <input
          type="time"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.reservationTime}
          onChange={(e) =>
            setForm({ ...form, reservationTime: e.target.value })
          }
        />
        <input
          type="number"
          placeholder="# of People *"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.numberOfPeople}
          onChange={(e) => setForm({ ...form, numberOfPeople: e.target.value })}
        />
        <input
          type="text"
          placeholder="Notes"
          className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? "Booking..." : "Book Reservation"}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={reservations}
        emptyMessage="No reservations yet"
      />
    </div>
  );
}
