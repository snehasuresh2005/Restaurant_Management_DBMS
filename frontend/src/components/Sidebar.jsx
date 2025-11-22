import { NavLink } from "react-router-dom";

export default function Sidebar() {
  const links = [
    { path: "/", label: "Dashboard" },
    { path: "/menu", label: "Menu" },
    { path: "/orders", label: "Orders" },
    { path: "/reservations", label: "Reservations" },
    { path: "/employees", label: "Employees" },
    { path: "/customers", label: "Customers" },
    { path: "/restaurants", label: "Restaurants" },
  ];

  return (
    <aside className="w-60 bg-white shadow-lg flex flex-col">
      <h2 className="text-2xl font-bold text-center py-5 border-b">
        🍽️ RestoManage
      </h2>
      <nav className="flex-1 p-3 space-y-2">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end
            className={({ isActive }) =>
              `block px-4 py-2 rounded-md font-medium ${
                isActive
                  ? "bg-blue-200 text-blue-800"
                  : "text-gray-700 hover:bg-blue-100"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
