import { useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [username,setUsername]=useState("");
  const [password,setPassword]=useState("");
  const [error,setError]=useState("");
  const nav = useNavigate();

  const submit = async(e)=>{
    e.preventDefault();
    try{
      const res = await API.post("/api/login/",{username,password});
      localStorage.setItem("access",res.data.access);
      setError("");
      nav("/dashboard");
    }catch(err){
      console.log(err.response?.data);
      setError("❌ Invalid username or password");
    }
  }

  return (
    <div className="center-card">
      <h2>Admin Login</h2>
      <form onSubmit={submit}>
        <input value={username} onChange={(e)=>setUsername(e.target.value)} placeholder="Username"/>
        <input value={password} type="password" onChange={(e)=>setPassword(e.target.value)} placeholder="Password"/>
        <button>Login</button>
      </form>

      {error && <p style={{color:"red",marginTop:"10px"}}>{error}</p>}
    </div>
  );
}
