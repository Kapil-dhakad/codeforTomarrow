// src/App.jsx
import React from "react";
import Navbar from "./components/Navbar";
import AppRouter from "./routes/AppRouter";
import { setAuthToken } from "./api/api";

const token = localStorage.getItem("token");
if (token) setAuthToken(token);

function App() {
  return (
    <>
      <Navbar />
      <main style={{ padding: "20px", maxWidth: 760, margin: "0 auto" }}>
        <AppRouter />
      </main>
    </>
  );
}

export default App;
