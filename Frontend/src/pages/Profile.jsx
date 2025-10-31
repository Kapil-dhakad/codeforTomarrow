import React, { useEffect, useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/profile");
        setUser(res.data.data.user);
      } catch (err) {
        setError("Please login to view profile.");
        setTimeout(() => navigate("/login"), 1200);
      }
    };
    fetchProfile();
  }, []);

  if (error) return <div className="card"><div className="error">{error}</div></div>;
  if (!user) return <div className="card">Loading...</div>;

  return (
    <div className="card">
      <h2>Profile</h2>
      <p><strong>Name:</strong> {user.fullname.firstName} {user.fullname.lastName}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <p><small>Created at: {new Date(user.createdAt).toLocaleString()}</small></p>
    </div>
  );
};

export default Profile;
