import React, { useState } from "react";
import api from "../api/api";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");
    try {
      const res = await api.post("/forgotPassword", { email });
      setMessage(res.data.message || "If the user exists, a password reset link has been sent.");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="card">
      <h2>Forgot Password</h2>
      {message && <div className="info">{message}</div>}
      <form onSubmit={submit}>
        <label>Enter your email</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <button type="submit">Send Reset Link</button>
      </form>
    </div>
  );
};

export default ForgotPassword;
