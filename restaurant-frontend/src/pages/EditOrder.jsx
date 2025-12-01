import { useEffect,useState } from "react";
import API from "../api";
import { useParams,useNavigate } from "react-router-dom";

export default function EditOrder(){
  const nav=useNavigate();
  const {id} = useParams();
  const [order,setOrder]=useState(null);
  const [dishes,setDishes]=useState([]);

  useEffect(()=>{ load(); },[]);

  const load = async()=>{
    const o = await API.get(`/api/orders/${id}/`);
    const d = await API.get("/api/dishes/");
    setOrder(o.data); setDishes(d.data);

    o.data.items.forEach(i=>{
      const el=document.getElementById("qty_"+i.dish);
      if(el) el.value=i.quantity;
    });
  };

  const update=async(e)=>{
    e.preventDefault();
    const items=[];

    dishes.forEach(d=>{
      const q = Number(document.getElementById("qty_"+d.id).value||0);
      if(q>0) items.push({ dish:d.id,quantity:q,price:d.price });
    })

    await API.put(`/api/orders/${id}/`,{
      customer_name:order.customer_name,
      table_number:order.table_number,
      status:order.status,
      items
    });
    nav("/orders");
  }

  if(!order) return <h2 style={{textAlign:"center"}}>Loading...</h2>;

  return(
    <div className="form-card" style={{width:"550px"}}>
      <h2>Edit Order #{id}</h2>
      <form onSubmit={update}>
        <input value={order.customer_name} onChange={e=>setOrder({...order,customer_name:e.target.value})}/>
        <input value={order.table_number} onChange={e=>setOrder({...order,table_number:e.target.value})}/>
        
        <select value={order.status} onChange={e=>setOrder({...order,status:e.target.value})}>
          <option value="PENDING">PENDING</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>

        <h3>Select Items</h3>
        {dishes.map(d=>(
          <div key={d.id} style={{display:"flex",gap:"15px",margin:"4px 0"}}>
            <span style={{width:"55%"}}>{d.name} - ₹{d.price}</span>
            <input id={`qty_${d.id}`} type="number" min="0" style={{width:"60px"}} defaultValue={0}/>
          </div>
        ))}

        <button>Save</button>
      </form>
    </div>
  );
}
