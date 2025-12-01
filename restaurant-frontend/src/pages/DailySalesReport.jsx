import { useState,useEffect } from "react";
import API from "../api";

export default function DailySalesReport(){
  const today = new Date().toISOString().slice(0,10);
  const [date,setDate]=useState(today);
  const [r,setR]=useState(null);

  const load=async()=>{
    const d = await API.get("/api/reports/daily-sales/",{params:{date}});
    setR(d.data);
  };

  useEffect(()=>{load();},[]);

  return(
    <div className="table-card">
      <div className="header-row">
        <h2>DAILY SALES REPORT</h2>
        <input type="date" value={date} onChange={e=>setDate(e.target.value)}
          style={{padding:"6px"}}/>
        <button onClick={load} className="add-btn">Load</button>
      </div>

      {r && <>
        <h3>Total Sales: ₹{r.total_sales}</h3>
        <h4>Total Orders: {r.total_orders}</h4>

        <table style={{marginTop:"20px"}}>
          <thead><tr><th>Dish</th><th>Qty</th><th>Amount</th></tr></thead>
          <tbody>
            {r.dish_breakdown.map(d=>(
              <tr key={d.dish_id}>
                <td>{d.dish_name}</td>
                <td>{d.total_quantity}</td>
                <td>₹{d.total_amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>}
    </div>
  );
}
