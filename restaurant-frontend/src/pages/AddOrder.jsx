import { useEffect, useState } from "react";
import API, { MEDIA } from "../api";
import { useNavigate } from "react-router-dom";

export default function AddOrder() {
  const nav = useNavigate();
  const [dishes, setDishes] = useState([]);
  const [customer, setCustomer] = useState("");
  const [table, setTable] = useState("");
  const [cart, setCart] = useState([]); // 🛒 CART

  useEffect(() => { loadDishes(); }, []);

  const loadDishes = async () => {
    const res = await API.get("/api/dishes/");
    setDishes(res.data);
  };

  // ➕ Add dish to cart
  const addToCart = (dish) => {
    const exists = cart.find((i) => i.dish === dish.id);

    if (exists) {
      // increase quantity
      setCart(
        cart.map(item =>
          item.dish === dish.id
            ? { ...item, quantity: item.quantity + 1, price: dish.price }
            : item
        )
      );
    } else {
      // add new item
      setCart([...cart, { dish: dish.id, quantity: 1, price: dish.price, name: dish.name }]);
    }
  };

  // ➖ Remove item or decrease qty
  const decrease = (id) => {
    const item = cart.find(i => i.dish === id);
    if (item.quantity === 1) {
      setCart(cart.filter(i => i.dish !== id));
    } else {
      setCart(cart.map(i => i.dish===id ? {...i,quantity:i.quantity-1} : i));
    }
  };

  // 🧾 Place Order API
  const placeOrder = async () => {
    if (!customer || !table) return alert("Enter customer & table first");
    if (cart.length === 0) return alert("Cart is empty!");

    await API.post("/api/orders/", {
      customer_name: customer,
      table_number: table,
      items: cart.map(item => ({
        dish: item.dish,
        quantity: item.quantity,
        price: item.price
      }))
    });

    alert("Order placed successfully!");
    nav("/orders");
  };

  const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div style={{display:"flex",gap:"20px",padding:"20px"}}>

      {/* LEFT SIDE — DISH SELECTION */}
      <div style={{width:"65%"}}>
        <h2>Select Items</h2>
        <input placeholder="Customer Name" onChange={(e)=>setCustomer(e.target.value)} />
        <input placeholder="Table Number" onChange={(e)=>setTable(e.target.value)} />

        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))",
          gap:"15px",
          marginTop:"15px"
        }}>
          {dishes.map(d => (
            <div key={d.id} className="glass-box" style={{textAlign:"center",padding:"15px"}}>
              
              {d.image && (
                <img
                  src={`${MEDIA}${d.image}`}
                  width="130"
                  height="130"
                  style={{borderRadius:"10px"}}
                />
              )}

              <h4>{d.name}</h4>
              <p>₹{d.price}</p>

              <button
                style={{background:"#00e676",width:"100%"}}
                onClick={() => addToCart(d)}
              >
                ➕ Add to Cart
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — CART UI */}
      <div className="glass-box" style={{width:"35%",padding:"20px"}}>
        <h2>🛒 Cart</h2>

        {cart.length === 0 && <p>No items added yet...</p>}

        {cart.map((item) => (
          <div key={item.dish} style={{
            display:"flex",
            justifyContent:"space-between",
            margin:"10px 0",
            alignItems:"center"
          }}>
            <b>{item.name}</b>
            <div>
              <button onClick={()=>decrease(item.dish)}>-</button>
              <span style={{margin:"0 10px"}}>{item.quantity}</span>
              <button onClick={()=>addToCart({id:item.dish,name:item.name,price:item.price})}>+</button>
            </div>
            <span>₹{item.price * item.quantity}</span>
          </div>
        ))}

        {cart.length > 0 && (
          <>
            <h3>Total: ₹{total}</h3>
            <button
              onClick={placeOrder}
              style={{
                background:"#2196f3",
                width:"100%",
                marginTop:"15px",
                fontWeight:"bold",
                padding:"12px"
              }}
            >
              Place Order
            </button>
          </>
        )}
      </div>
    </div>
  );
}
