import { useEffect, useState } from "react";
import API from "../api";
import { Link } from "react-router-dom";

export default function OrdersList() {
  const [orders, setOrders] = useState([]);

  useEffect(()=>{ load(); }, []);

  const load = async () =>{
    const r = await API.get("/api/orders/");
    setOrders(r.data);
  };

  const delOrder = async(id)=>{
    if(!confirm("Delete Order permanently?")) return;
    await API.delete(`/api/orders/${id}/`);
    load();
  };

  return (
    <div className="table-card">
      <div className="header-row">
        <h2>ORDERS</h2>
        <Link to="/orders/add" className="add-btn">+ New Order</Link>
      </div>

      <table>
        <thead>
          <tr>
            <th>ID</th><th>Customer</th><th>Table</th><th>Status</th><th>Total</th><th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map(o=>(
            <tr key={o.id}>
              <td>{o.id}</td>
              <td>{o.customer_name}</td>
              <td>{o.table_number}</td>
              <td>{o.status}</td>
              <td>₹{o.total_amount}</td>
              <td>
                <Link className="btn-edit" to={`/orders/edit/${o.id}`}>Edit</Link>
                <button className="btn-del" onClick={()=>delOrder(o.id)}>X</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
