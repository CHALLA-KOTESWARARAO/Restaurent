import { useState } from "react";
import API from "../api";
import { Link } from "react-router-dom";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");

  const send = async (e) => {
    e.preventDefault();
    try {
      await API.post("/api/forgot-password/", { email });
      alert("Password sent to your mail (check console if dev mode).");
    } catch {
      alert("Invalid email");
    }
  };

  return (
    <div className="center-card">
      <h2>Reset Password</h2>
      <form onSubmit={send}>
        <input placeholder="Admin Email" onChange={(e) => setEmail(e.target.value)} />
        <button>Send Reset Mail</button>
      </form>
      <Link to="/">⬅ Back to Login</Link>
    </div>
  );
}
