import { useEffect, useState } from "react";
import API, { MEDIA } from "../api";
import { useNavigate, useParams } from "react-router-dom";

export default function EditDish() {
  const { id } = useParams();
  const nav = useNavigate();
  const [dish, setDish] = useState(null);
  const [imgNew, setNewImg] = useState(null);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const r = await API.get(`/api/dishes/${id}/`);
    setDish(r.data);
  };

  const update = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", dish.name);
    fd.append("price", dish.price);
    fd.append("description", dish.description || "");
    if (imgNew) fd.append("image", imgNew);

    await API.put(`/api/dishes/${id}/`, fd);
    nav("/dishes");
  };

  if (!dish) return <h2 style={{textAlign:"center"}}>Loading...</h2>;

  return (
    <div className="form-card">
      <h2>Edit Dish</h2>
      <form onSubmit={update}>
        <input value={dish.name} onChange={e=>setDish({...dish,name:e.target.value})}/>
        <input type="number" value={dish.price} onChange={e=>setDish({...dish,price:e.target.value})}/>
        <textarea value={dish.description || ""} onChange={e=>setDish({...dish,description:e.target.value})}/>
        
        {dish.image && <img src={`${MEDIA}${dish.image}`} width="120" style={{margin:"10px auto"}}/>}
        
        <input type="file" onChange={(e)=>setNewImg(e.target.files[0])}/>
        <button>Save</button>
      </form>
    </div>
  );
}
