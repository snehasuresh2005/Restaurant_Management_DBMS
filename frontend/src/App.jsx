import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import DashboardPage from "./pages/DashboardPage";
import MenuPage from "./pages/MenuPage";
import OrdersPage from "./pages/OrdersPage";
import ReservationPage from "./pages/ReservationPage";
import EmployeesPage from "./pages/EmployeesPage";
import CustomersPage from "./pages/CustomersPage";
import RestaurantsPage from "./pages/RestaurantsPage";

export default function App() {
  return (
    <Router>
      <div className="flex h-screen bg-gray-100">
        <Sidebar />
        <div className="flex flex-col flex-1 overflow-y-auto">
          <Navbar />
          <main className="p-6 overflow-auto">
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/reservations" element={<ReservationPage />} />
              <Route path="/employees" element={<EmployeesPage />} />
              <Route path="/customers" element={<CustomersPage />} />
              <Route path="/restaurants" element={<RestaurantsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}
