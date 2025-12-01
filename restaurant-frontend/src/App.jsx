import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import DishesList from "./pages/DishesList";
import AddDish from "./pages/AddDish";
import EditDish from "./pages/EditDish";
import OrdersList from "./pages/OrdersList";
import AddOrder from "./pages/AddOrder";
import EditOrder from "./pages/EditOrder";
import DailySalesReport from "./pages/DailySalesReport";

function Private({ children }) {
  return localStorage.getItem("access") ? children : <Navigate to="/" />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
        <Route path="/dishes" element={<Private><DishesList /></Private>} />
        <Route path="/dishes/add" element={<Private><AddDish /></Private>} />
        <Route path="/dishes/edit/:id" element={<Private><EditDish /></Private>} />

        <Route path="/orders" element={<Private><OrdersList /></Private>} />
        <Route path="/orders/add" element={<Private><AddOrder /></Private>} />
        <Route path="/orders/edit/:id" element={<Private><EditOrder /></Private>} />

        <Route path="/reports/daily-sales" element={<Private><DailySalesReport /></Private>} />
      </Routes>
    </BrowserRouter>
  );
}
