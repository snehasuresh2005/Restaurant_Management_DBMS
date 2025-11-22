import { useState, useEffect } from "react";
import { API_URL } from "../config";
import DataTable from "../components/DataTable";
import Toast from "../components/Toast";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [menu, setMenu] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [cart, setCart] = useState([]);
  const [form, setForm] = useState({
    customerID: "",
    employeeID: "",
    restaurantID: "",
  });
  const [toast, setToast] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/orders`);
      const data = await res.json();
      setOrders(data);
    } catch {
      setToast({ message: "Error fetching orders", type: "error" });
    }
  };

  useEffect(() => {
    fetchOrders();
    fetch(`${API_URL}/menu`)
      .then((res) => res.json())
      .then(setMenu);
    fetch(`${API_URL}/restaurants`)
      .then((res) => res.json())
      .then(setRestaurants);
    fetch(`${API_URL}/customers`)
      .then((res) => res.json())
      .then(setCustomers);
    fetch(`${API_URL}/employees`)
      .then((res) => res.json())
      .then(setEmployees);
  }, []);

  const addToCart = (item) => {
    const existing = cart.find((c) => c.itemID === item.itemID);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.itemID === item.itemID ? { ...c, qty: c.qty + 1 } : c
        )
      );
    } else {
      setCart([...cart, { itemID: item.itemID, qty: 1 }]);
    }
  };

  const handlePlaceOrder = async () => {
    if (cart.length === 0) {
      setToast({ message: "Cart is empty", type: "error" });
      return;
    }
    if (!form.customerID || !form.restaurantID) {
      setToast({
        message: "Please select customer and restaurant",
        type: "error",
      });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/orders/place`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, items: cart }),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({
          message: `Order placed! ID: ${data.orderID}, Total: ₹${data.totalAmount}`,
          type: "success",
        });
        setCart([]);
        setForm({ customerID: "", employeeID: "", restaurantID: "" });
        fetchOrders();
      } else {
        setToast({
          message: data.error || "Failed to place order",
          type: "error",
        });
      }
    } catch {
      setToast({ message: "Error connecting to server", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const orderColumns = [
    { key: "orderID", label: "Order ID" },
    { key: "customer", label: "Customer" },
    { key: "employee", label: "Employee" },
    { key: "totalAmount", label: "Total", render: (val) => `₹${val}` },
    { key: "status", label: "Status" },
    {
      key: "orderDate",
      label: "Date",
      render: (val) => new Date(val).toLocaleString(),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        row.status !== "completed" ? (
          <button
            onClick={() => handleMarkComplete(row.orderID)}
            className="bg-indigo-600 text-white px-3 py-1 rounded hover:bg-indigo-700 transition-colors"
          >
            Mark Complete
          </button>
        ) : (
          <span className="text-green-600 font-semibold">Completed</span>
        )
      ),
    },
  ];

  async function handleMarkComplete(orderID) {
    try {
      const res = await fetch(`${API_URL}/orders/${orderID}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
      const data = await res.json();
      if (res.ok) {
        setToast({ message: `Order ${orderID} marked completed`, type: "success" });
        fetchOrders();
      } else {
        setToast({ message: data.error || "Failed to update status", type: "error" });
      }
    } catch (err) {
      setToast({ message: "Error connecting to server", type: "error" });
    }
  }

  return (
    <div>
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      <h2 className="text-2xl font-bold mb-4">Orders</h2>

      <div className="mb-6 bg-white p-4 rounded-lg shadow flex gap-2 flex-wrap">
        <select
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          value={form.employeeID}
          onChange={(e) => setForm({ ...form, employeeID: e.target.value })}
        >
          <option value="">Select Employee</option>
          {employees.map((e) => (
            <option key={e.employeeID} value={e.employeeID}>
              {e.name}
            </option>
          ))}
        </select>
        <select
          className="border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <h3 className="font-semibold mb-2 text-lg">Menu Items</h3>
          <div className="bg-white rounded-lg shadow max-h-96 overflow-y-auto">
            {menu.length === 0 ? (
              <p className="p-4 text-gray-500 italic">
                No menu items available
              </p>
            ) : (
              <ul className="divide-y">
                {menu.map((m) => (
                  <li
                    key={m.itemID}
                    className="p-3 flex justify-between items-center hover:bg-gray-50"
                  >
                    <span className="font-medium">
                      {m.name}{" "}
                      <span className="text-green-600">₹{m.price}</span>
                    </span>
                    <button
                      className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600 transition-colors"
                      onClick={() => addToCart(m)}
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-semibold mb-2 text-lg">Cart</h3>
          <div className="bg-white rounded-lg shadow p-4 min-h-[200px]">
            {cart.length === 0 ? (
              <p className="text-gray-500 italic">Cart is empty</p>
            ) : (
              <ul className="divide-y mb-4">
                {cart.map((c) => {
                  const item = menu.find((m) => m.itemID === c.itemID);
                  return (
                    <li
                      key={c.itemID}
                      className="py-2 flex justify-between items-center"
                    >
                      <span>
                        {item?.name} × {c.qty} = ₹
                        {(item?.price * c.qty).toFixed(2)}
                      </span>
                      <button
                        className="text-red-500 font-bold hover:text-red-700"
                        onClick={() =>
                          setCart(cart.filter((x) => x.itemID !== c.itemID))
                        }
                      >
                        ✕
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <button
              onClick={handlePlaceOrder}
              disabled={loading || cart.length === 0}
              className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors mt-2"
            >
              {loading ? "Placing..." : "Place Order"}
            </button>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-bold mb-3">Order History</h3>
      <DataTable
        columns={orderColumns}
        data={orders}
        emptyMessage="No orders yet"
      />
    </div>
  );
}
