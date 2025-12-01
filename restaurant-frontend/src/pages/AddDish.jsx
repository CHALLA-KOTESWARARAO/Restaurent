import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function AddDish() {
  const nav=useNavigate();
  const [data,setData]=useState({name:"",price:"",desc:""});
  const [image,setImg]=useState(null);

  const save=async(e)=>{
    e.preventDefault();
    const fd=new FormData();
    fd.append("name",data.name);
    fd.append("price",data.price);
    fd.append("description",data.desc);
    if(image)fd.append("image",image);

    await API.post("/api/dishes/",fd,{headers:{"Content-Type":"multipart/form-data"}});
    nav("/dishes");
  };

  return(
    <div className="form-card">
      <h2>Add Dish</h2>
      <form onSubmit={save}>
        <input placeholder="Dish Name" onChange={e=>setData({...data,name:e.target.value})}/>
        <input type="number" placeholder="Price" onChange={e=>setData({...data,price:e.target.value})}/>
        <textarea placeholder="Description" onChange={e=>setData({...data,desc:e.target.value})}/>
        <input type="file" onChange={e=>setImg(e.target.files[0])}/>
        <button>Add Dish</button>
      </form>
    </div>
  );
}
