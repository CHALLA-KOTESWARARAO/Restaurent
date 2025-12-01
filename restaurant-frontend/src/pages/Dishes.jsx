import { useEffect, useState } from "react";
import API,{MEDIA} from "../api";
import { Link } from "react-router-dom";

export default function Dishes(){
  const [list,setList]=useState([]);

  useEffect(()=>{ load(); },[]);
  const load=async()=> setList((await API.get("/api/dishes/")).data);

  return(
    <div className="page">
      <Link to="/dishes/add" className="add-btn">+ Add Dish</Link>
      <h2>Menu List</h2>

      <div className="grid">
        {list.map(d=>(
          <div className="dish-card" key={d.id}>
            {d.image && <img src={`${MEDIA}${d.image}`}/>}
            <h4>{d.name}</h4>
            <p>₹{d.price}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
