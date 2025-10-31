import React from "react";
import { Link } from "react-router-dom";
import { setAuthToken } from "../api/api";

const Navbar = () => {
  const handleLogout = () => {
    setAuthToken(null);
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/api/v1/users/logout`, {
      method: "POST",
      credentials: "include",
    }).catch(()=>{});
    window.location.href = "/login";
  };

  const token = localStorage.getItem("token");

  return (
    <nav className="nav">
      <div className="nav-left">
        <Link to="/">MyAuthApp</Link>
      </div>
      <div className="nav-right">
        {!token ? (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        ) : (
          <>
            <Link to="/profile">Profile</Link>
            <button onClick={handleLogout} className="linklike">Logout</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
