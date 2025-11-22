import { useEffect, useState } from "react";
import { API_URL } from "../config";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [form, setForm] = useState({
    name: "",
    salary: "",
    position: "",
    restaurantID: "",
    address: "",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchEmployees = async () => {
    try {
      const res = await fetch(`${API_URL}/employees`);
      const data = await res.json();
      setEmployees(data);
    } catch {
      setToast({ message: "Error fetching employees", type: "error" });
    }
  };

  const fetchRestaurants = async () => {
    try {
      const res = await fetch(`${API_URL}/restaurants`);
      const data = await res.json();
      setRestaurants(data);
    } catch {
      console.error("Error fetching restaurants");
    }
  };

  useEffect(() => {
    fetchEmployees();
    fetchRestaurants();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/employees/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({
          message: `Employee added! ID: ${data.employeeID}`,
          type: "success",
        });
        setForm({
          name: "",
          salary: "",
          position: "",
          restaurantID: "",
          address: "",
        });
        fetchEmployees();
      } else {
        setToast({
          message: data.error || "Failed to add employee",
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
    { key: "employeeID", label: "ID" },
    { key: "name", label: "Name" },
    { key: "position", label: "Position" },
    { key: "salary", label: "Salary", render: (val) => `₹${val}` },
    { key: "restaurant", label: "Restaurant" },
  ];

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Employees</h2>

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
          placeholder="Position"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.position}
          onChange={(e) => setForm({ ...form, position: e.target.value })}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Salary"
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.salary}
          onChange={(e) => setForm({ ...form, salary: e.target.value })}
        />
        <input
          type="text"
          placeholder="Address"
          className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />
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
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {loading ? "Adding..." : "Add Employee"}
        </button>
      </form>

      <DataTable
        columns={columns}
        data={employees}
        emptyMessage="No employees yet"
      />
    </div>
  );
}
