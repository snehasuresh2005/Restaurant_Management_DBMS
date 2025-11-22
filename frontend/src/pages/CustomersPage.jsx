import { useState, useEffect } from "react";
import { API_URL } from "../config";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/customers`);
      const data = await res.json();
      setCustomers(data);
    } catch {
      setToast({ message: "Error fetching customers", type: "error" });
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);

    // Frontend validation
    if (form.name.trim().length < 2) {
      setToast({
        message: "Name must be at least 2 characters",
        type: "error",
      });
      setLoading(false);
      return;
    }

    if (
      form.email &&
      !/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(form.email)
    ) {
      setToast({ message: "Invalid email format", type: "error" });
      setLoading(false);
      return;
    }

  if (form.phone && !/^[0-9+\-() ]{7,20}$/.test(form.phone)) {
      setToast({
        message: "Invalid phone format (7-20 digits)",
        type: "error",
      });
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/customers/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({
          message: `Customer added! ID: ${data.customerID}`,
          type: "success",
        });
        setForm({ name: "", email: "", phone: "" });
        fetchCustomers();
      } else {
        setToast({
          message: data.error || "Failed to add customer",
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
    { key: "customerID", label: "ID" },
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
  ];

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Customers</h2>

      <form
        onSubmit={handleAdd}
        className="mb-6 bg-white p-4 rounded-lg shadow flex gap-2 flex-wrap"
      >
        <input
          type="text"
          placeholder="Name *"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
          minLength={2}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <input
          type="tel"
          placeholder="Phone (e.g., +1234567890)"
          pattern="[0-9+\-\(\) ]{7,20}"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? "Adding..." : "Add Customer"}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={customers}
        emptyMessage="No customers yet"
      />
    </div>
  );
}
