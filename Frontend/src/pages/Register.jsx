import React, { useState } from "react";
import api, { setAuthToken } from "../api/api";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const [form, setForm] = useState({
    fullname: { firstName: "", lastName: "" },
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const onChange = (e) => {
    const { name, value } = e.target;
    if (name === "firstName" || name === "lastName") {
      setForm((s) => ({ ...s, fullname: { ...s.fullname, [name]: value } }));
    } else {
      setForm((s) => ({ ...s, [name]: value }));
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/register", form);
      const token = res.data.token;
      if (token) setAuthToken(token);
      alert("Registered successfully");
      navigate("/profile");
    } catch (err) {
      const msg = err?.response?.data?.message || (err?.response?.data?.errors ? err.response.data.errors.map(x=>x.msg).join(", ") : err.message);
      setError(msg);
    }
  };

  return (
    <div className="card">
      <h2>Register</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit}>
        <label>First Name</label>
        <input name="firstName" value={form.fullname.firstName} onChange={onChange} required />

        <label>Last Name</label>
        <input name="lastName" value={form.fullname.lastName} onChange={onChange} required />

        <label>Email</label>
        <input name="email" type="email" value={form.email} onChange={onChange} required />

        <label>Password</label>
        <input name="password" type="password" value={form.password} onChange={onChange} required minLength={8} />

        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default Register;
