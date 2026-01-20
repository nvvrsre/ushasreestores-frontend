import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMsg("");

    try {
      const res = await axios.post("/api/auth/login", {
        email,
        password
      });

      const { token, user } = res.data;

      if (!user || !user.id) {
        throw new Error("Invalid auth response");
      }

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("user", JSON.stringify(user));

      localStorage.removeItem("selectedCheckoutAddress");

      setMsg("Login successful!");
      setTimeout(() => {
        window.location.href = "/";
      }, 500);

    } catch (err) {
      setMsg("Invalid email or password.");
    }
  };

  return (
    <form className="form-container" onSubmit={handleLogin}>
      <h2>Login</h2>

      <input
        type="email"
        required
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      />

      <input
        type="password"
        required
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      />

      <button type="submit">Login</button>

      {msg && (
        <div style={{ color: msg.includes("successful") ? "green" : "red" }}>
          {msg}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        New user? <Link to="/signup">Signup</Link>
      </div>
    </form>
  );
}

export default Login;
