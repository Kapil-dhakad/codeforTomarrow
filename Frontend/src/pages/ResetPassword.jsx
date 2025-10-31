import React, { useState, useEffect } from "react";
import api, { setAuthToken } from "../api/api";
import { useSearchParams, useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const navigate = useNavigate();

  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setError("Reset token missing in URL.");
    }
  }, [token]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!token) return setError("Token missing.");
    try {
      const res = await api.patch(`/resetPassword/${token}`, form);
      const newToken = res.data.token;
      if (newToken) setAuthToken(newToken);
      setMessage(res.data.message || "Password reset successful");
      setTimeout(() => navigate("/profile"), 1500);
    } catch (err) {
      setError(err?.response?.data?.message || "Error resetting password");
    }
  };

  return (
    <div className="card">
      <h2>Reset Password</h2>
      {error && <div className="error">{error}</div>}
      {message && <div className="success">{message}</div>}
      {!message && (
        <form onSubmit={submit}>
          <label>New Password</label>
          <input type="password" required minLength={8} value={form.newPassword} onChange={(e) => setForm(s => ({ ...s, newPassword: e.target.value }))} />

          <label>Confirm Password</label>
          <input type="password" required minLength={8} value={form.confirmPassword} onChange={(e) => setForm(s => ({ ...s, confirmPassword: e.target.value }))} />

          <button type="submit">Submit</button>
        </form>
      )}
    </div>
  );
};

export default ResetPassword;
