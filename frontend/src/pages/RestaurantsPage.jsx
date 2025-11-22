import { useEffect, useState } from "react";
import axios from "../api";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function RestaurantsPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    phone: "",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchRestaurants = async () => {
    try {
      const res = await axios.get("/restaurants");
      setRestaurants(res.data);
    } catch {
      setToast({ message: "Error fetching restaurants", type: "error" });
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.post("/restaurants/add", form);
      setToast({
        message: `Restaurant added! ID: ${res.data.restaurantID}`,
        type: "success",
      });
      setForm({ name: "", address: "", city: "", phone: "" });
      fetchRestaurants();
    } catch (err) {
      setToast({
        message: err.response?.data?.error || "Error adding restaurant",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "restaurantID", label: "ID" },
    { key: "name", label: "Name" },
    { key: "address", label: "Address" },
    { key: "city", label: "City" },
    { key: "phone", label: "Phone" },
  ];

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Restaurants</h2>

      <form
        onSubmit={handleAdd}
        className="mb-6 bg-white p-4 rounded-lg shadow flex gap-2 flex-wrap"
      >
        <input
          type="text"
          placeholder="Name *"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Address"
          className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
        <input
          type="text"
          placeholder="City"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
        />
        <input
          type="text"
          placeholder="Phone"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? "Adding..." : "Add Restaurant"}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={restaurants}
        emptyMessage="No restaurants yet"
      />
    </div>
  );
}
