import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const cartIcon = (
  <span role="img" aria-label="cart" style={{ fontSize: 22, verticalAlign: "middle" }}>
    🛒
  </span>
);

function Header() {
  const token = sessionStorage.getItem("token");
  const user = JSON.parse(sessionStorage.getItem("user"));
  const isLoggedIn = !!token && !!user;

  const [cartCount, setCartCount] = useState(0);

  /* =========================
     CART COUNT
  ========================= */
  useEffect(() => {
    const updateCartCount = () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const count = cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
      setCartCount(count);
    };

    updateCartCount();
    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cart-updated", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cart-updated", updateCartCount);
    };
  }, []);

  /* =========================
     LOGOUT
  ========================= */
  const handleLogout = () => {
    const storedUser = JSON.parse(sessionStorage.getItem("user"));

    sessionStorage.clear();

    if (storedUser?.id) {
      localStorage.removeItem(`addresses_${storedUser.id}`);
    }

    localStorage.removeItem("selectedCheckoutAddress");
    localStorage.removeItem("selectedCheckoutCoupon");
    localStorage.removeItem("checkoutCart");
    localStorage.removeItem("cart");

    window.location.href = "/login";
  };

  return (
    <header className="header">
      <div className="logo" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <img
          src="/favicon.png"
          alt="UshaSree Logo"
          style={{ width: 28, height: 28, borderRadius: "6px", marginRight: 5 }}
        />
        <Link
          to="/"
          style={{ color: "#fff", textDecoration: "none", fontSize: 22, fontWeight: 600 }}
        >
          UshaSree Stores
        </Link>
      </div>

      <nav>
        <Link to="/">Home</Link>

        <Link to="/cart" style={{ position: "relative", marginLeft: 10 }}>
          {cartIcon}
          {cartCount > 0 && (
            <span
              style={{
                position: "absolute",
                top: -6,
                right: -10,
                background: "#4b5d7b",
                color: "#fff",
                borderRadius: "50%",
                fontSize: 12,
                minWidth: 18,
                height: 18,
                padding: "0 5px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: "bold",
                border: "2px solid #fff"
              }}
            >
              {cartCount}
            </span>
          )}
        </Link>

        {isLoggedIn ? (
          <>
            <Link to="/orders">Orders</Link>
            <Link to="/profile">Hello, {user.name}</Link>
            <button
              onClick={handleLogout}
              style={{
                marginLeft: 16,
                background: "#fff",
                color: "#2874f0",
                border: "none",
                padding: "6px 14px",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: 500
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/signup">Signup</Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Header;
