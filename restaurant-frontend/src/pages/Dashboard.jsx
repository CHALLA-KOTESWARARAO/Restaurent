import { useEffect, useState } from "react";
import API from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState({ dishes: 0, orders: 0 });

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    const a = await API.get("/api/dishes/");
    const b = await API.get("/api/orders/");
    setStats({ dishes: a.data.length, orders: b.data.length });
  };

  return (
    <div className="grid">
      <div className="glass-box">
        <h3>Total Dishes</h3>
        <h1>{stats.dishes}</h1>
      </div>
      <div className="glass-box">
        <h3>Total Orders</h3>
        <h1>{stats.orders}</h1>
      </div>
    </div>
  );
}
