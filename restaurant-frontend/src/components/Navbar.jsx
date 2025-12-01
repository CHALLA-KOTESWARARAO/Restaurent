import { Link, useNavigate } from "react-router-dom";
// import "./Navbar.css";

export default function Navbar() {
  const nav = useNavigate();
  const logged = localStorage.getItem("access");

  const logout = () => {
    localStorage.removeItem("access");
    nav("/");
  };

  return (
    <nav className="glass-nav">
      <h2>🍽 Restaurant Admin</h2>

      {logged && (
        <ul>
          <li><Link to="/dashboard">Dashboard</Link></li>
          <li><Link to="/dishes">Dishes</Link></li>
          <li><Link to="/orders">Orders</Link></li>
          <li><Link to="/reports/daily-sales">Sales</Link></li>
        </ul>
      )}

      {logged && (
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      )}
    </nav>
  );
}
