import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const CART_KEY_PRIMARY = "cart";
const CART_KEY_FALLBACK = "checkoutCart";

function Checkout() {
  const user_id = sessionStorage.getItem("user_id");
  const addressKey = user_id ? `addresses_${user_id}` : "addresses";

  const [cart, setCart] = useState([]);
  const [addresses, setAddresses] = useState(() =>
    JSON.parse(localStorage.getItem(addressKey) || "[]")
  );
  const [selectedAddress, setSelectedAddress] = useState(0);
  const [showNewAddress, setShowNewAddress] = useState(addresses.length === 0);

  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const primary = JSON.parse(localStorage.getItem(CART_KEY_PRIMARY) || "[]");
    const fallback = JSON.parse(localStorage.getItem(CART_KEY_FALLBACK) || "[]");
    const c = primary.length ? primary : fallback;
    setCart(c);

    // keep compatibility for Payment page
    localStorage.setItem("checkoutCart", JSON.stringify(c));
  }, []);

  useEffect(() => {
    setAddresses(JSON.parse(localStorage.getItem(addressKey) || "[]"));
    setSelectedAddress(0);
    setShowNewAddress(false);
  }, [user_id]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const validateEmail = (email) => /^\S+@\S+\.\S+$/.test(email);
  const validatePhone = (phone) => /^\+91[0-9]{10}$/.test(phone);
  const validateAddressForm = () =>
    form.name.trim() && form.phone.trim() && form.email.trim() && form.address.trim();

  const handleSaveAddress = () => {
    if (!validateAddressForm()) return setMsg("Please fill all fields.");
    if (!validatePhone(form.phone)) return setMsg("Phone must start with +91 and be 10 digits.");
    if (!validateEmail(form.email)) return setMsg("Please enter a valid email address.");

    const newAddresses = [...addresses, { ...form }];
    setAddresses(newAddresses);
    localStorage.setItem(addressKey, JSON.stringify(newAddresses));
    setSelectedAddress(newAddresses.length - 1);
    setShowNewAddress(false);
    setForm({ name: "", phone: "", email: "", address: "" });
    setMsg("");
  };

  const handlePayNow = () => {
    if (addresses.length === 0) return setMsg("Please add an address.");

    const addr = addresses[selectedAddress];
    if (!addr) return setMsg("Please select a delivery address.");

    if (!validatePhone(addr.phone)) return setMsg("Phone must start with +91 and be 10 digits.");
    if (!validateEmail(addr.email)) return setMsg("Please enter a valid email address.");

    localStorage.setItem("selectedCheckoutAddress", JSON.stringify(addr));
    navigate("/payment");
  };

  if (cart.length === 0) return <div className="form-container">No items in cart.</div>;

  return (
    <div className="form-container" style={{ maxWidth: 450 }}>
      <h2>Checkout</h2>

      <b>Order Summary:</b>
      <ul style={{ paddingLeft: 18 }}>
        {cart.map((item) => (
          <li key={item.id}>
            {item.title} x {item.quantity} - ₹{item.price * item.quantity}
          </li>
        ))}
      </ul>
      <div style={{ textAlign: "right" }}>
        Total: <b>₹ {total}</b>
      </div>

      <h3>Delivery Address</h3>

      {addresses.length > 0 && !showNewAddress && (
        <div style={{ marginBottom: 16 }}>
          {addresses.map((addr, idx) => (
            <div
              key={idx}
              style={{
                border: selectedAddress === idx ? "2px solid #42a5f5" : "1px solid #ccc",
                borderRadius: 8,
                padding: 10,
                marginBottom: 10,
                cursor: "pointer"
              }}
              onClick={() => setSelectedAddress(idx)}
            >
              <input
                type="radio"
                checked={selectedAddress === idx}
                onChange={() => setSelectedAddress(idx)}
                style={{ marginRight: 8 }}
              />
              <b>{addr.name}</b>, {addr.phone}, {addr.email}
              <br />
              {addr.address}
            </div>
          ))}

          <button type="button" onClick={() => setShowNewAddress(true)}>
            + Add New Address
          </button>
        </div>
      )}

      {(showNewAddress || addresses.length === 0) && (
        <div style={{ marginBottom: 16 }}>
          <input
            type="text"
            name="name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name"
            required
          />
          <input
            type="text"
            name="phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone (+911234567890)"
            required
          />
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email (for order notification)"
            required
          />
          <textarea
            name="address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="Full Address"
            rows={3}
            required
            style={{ resize: "vertical", minHeight: 60, marginBottom: 8 }}
          />

          <button type="button" style={{ marginTop: 8 }} onClick={handleSaveAddress}>
            Save Address
          </button>

          {addresses.length > 0 && (
            <button
              type="button"
              style={{ marginLeft: 8 }}
              onClick={() => {
                setShowNewAddress(false);
                setMsg("");
              }}
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {addresses.length > 0 && !showNewAddress && (
        <button
          style={{ marginTop: 24, padding: "10px 30px", fontSize: 18 }}
          type="button"
          onClick={handlePayNow}
        >
          Pay Now
        </button>
      )}

      {msg && (
        <div style={{ color: msg.startsWith("❌") ? "red" : "green", marginTop: 10 }}>
          {msg}
        </div>
      )}
    </div>
  );
}

export default Checkout;
