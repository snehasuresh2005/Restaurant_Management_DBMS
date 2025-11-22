import { useEffect, useState } from "react";
import { API_URL } from "../config";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function MenuPage() {
  const [menu, setMenu] = useState([]);
  const [form, setForm] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchMenu = async () => {
    try {
      const res = await fetch(`${API_URL}/menu`);
      const data = await res.json();
      setMenu(data);
    } catch {
      setToast({ message: "Error fetching menu", type: "error" });
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/menu/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({
          message: `Menu item added! ID: ${data.itemID}`,
          type: "success",
        });
        setForm({ name: "", price: "", category: "", description: "" });
        fetchMenu(); // Refetch to show new item with ID
      } else {
        setToast({
          message: data.error || "Failed to add item",
          type: "error",
        });
      }
    } catch {
      setToast({ message: "Error connecting to server", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { key: "itemID", label: "ID" },
    { key: "name", label: "Name" },
    { key: "category", label: "Category" },
    { key: "price", label: "Price", render: (val) => `₹${val}` },
    { key: "supplier", label: "Supplier" },
  ];

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Menu Items</h2>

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
          type="number"
          step="0.01"
          placeholder="Price *"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />
        <input
          type="text"
          placeholder="Category"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.category}
          onChange={(e) => setForm({ ...form, category: e.target.value })}
        />
        <input
          type="text"
          placeholder="Description"
          className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? "Adding..." : "Add Item"}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={menu}
        emptyMessage="No menu items yet"
      />
    </div>
  );
}
