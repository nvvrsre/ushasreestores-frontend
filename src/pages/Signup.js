import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      // ✅ DO NOT PREFIX /api
      await axios.post("/api/auth/signup", {
        name,
        email,
        password
      });

      const res = await axios.post("/api/auth/login", {
        email,
        password
      });

      const { token, user } = res.data;

      if (!user || !user.id) {
        throw new Error("Invalid login response");
      }

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      localStorage.removeItem("addresses");

      setMsg("Signup successful! Logging you in...");
      setTimeout(() => navigate("/"), 800);

    } catch (err) {
      setMsg(err.response?.data?.message || "Signup failed. Try again.");
    }
  };

  return (
    <form className="form-container" onSubmit={handleSignup}>
      <h2>Signup</h2>

      <input
        type="text"
        placeholder="Name"
        required
        value={name}
        onChange={e => setName(e.target.value)}
      />

      <input
        type="email"
        placeholder="Email"
        required
        value={email}
        onChange={e => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        required
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button type="submit">Signup</button>

      {msg && (
        <div style={{ color: msg.includes("successful") ? "green" : "red", marginTop: 10 }}>
          {msg}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        Already have an account? <Link to="/login">Login</Link>
      </div>
    </form>
  );
}

export default Signup;
