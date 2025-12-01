import { useEffect, useState } from "react";
import API, { MEDIA } from "../api";
import { Link } from "react-router-dom";

export default function DishesList() {
  const [dishes, setDishes] = useState([]);

  useEffect(() => { load(); }, []);

  const load = async () => {
    const res = await API.get("/api/dishes/");
    setDishes(res.data);
  };

  const del = async (id) => {
    if (!confirm("Delete dish?")) return;
    await API.delete(`/api/dishes/${id}/`);
    load();
  };

  return (
    <div className="table-card">
      <div className="header-row">
        <h2>DISHES</h2>
        <Link to="/dishes/add" className="add-btn">+ Add Dish</Link>
      </div>

      <table>
        <thead><tr><th>Img</th><th>Name</th><th>Price</th><th></th></tr></thead>
        <tbody>
          {dishes.map(d=>(
            <tr key={d.id}>
              <td>{d.image && <img src={`${MEDIA}${d.image}`} width={50} />}</td>
              <td>{d.name}</td><td>₹{d.price}</td>
              <td>
                <Link to={`/dishes/edit/${d.id}`} className="btn-edit">Edit</Link>
                <button onClick={()=>del(d.id)} className="btn-del">X</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
