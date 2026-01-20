import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Profile() {
  const navigate = useNavigate();

  // ✅ SINGLE SOURCE OF TRUTH
  const storedUser = sessionStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  // ✅ AUTH GUARD
  useEffect(() => {
    if (!user || !user.id) {
      navigate("/login");
    }
  }, [user, navigate]);

  if (!user) return null; // prevents flicker

  return (
    <div className="form-container" style={{ maxWidth: 400 }}>
      <h2>Your Profile</h2>

      <div>
        <strong>Name:</strong> {user.name}
      </div>

      <div>
        <strong>Email:</strong> {user.email}
      </div>

      <div style={{ marginTop: 20, color: "#999" }}>
        (Profile editing coming soon)
      </div>
    </div>
  );
}

export default Profile;
