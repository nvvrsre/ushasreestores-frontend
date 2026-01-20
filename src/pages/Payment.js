import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

function Payment() {
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user"));
  const token = sessionStorage.getItem("token");

  if (!user || !user.id) {
    return <div>Please login again</div>;
  }

  const [cart, setCart] = useState([]);
  const [address, setAddress] = useState(null);
  const [card, setCard] = useState({ number: "", cvv: "", month: "", year: "" });
  const [msg, setMsg] = useState("");
  const [placingOrder, setPlacingOrder] = useState(false);

  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [discount, setDiscount] = useState(0);
  const [finalAmount, setFinalAmount] = useState(0);
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    setCart(JSON.parse(localStorage.getItem("checkoutCart") || "[]"));
    setAddress(JSON.parse(localStorage.getItem("selectedCheckoutAddress") || "null"));
  }, []);

  const baseTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  /* ---------- AVAILABLE PROMOS ---------- */
  useEffect(() => {
    if (!baseTotal) return;

    axios.get(`${API_BASE}/promotions/available`, {
      params: {
        user_id: user.id,
        cart_total: baseTotal,
        product_count: cart.length
      }
    })
    .then(res => setOffers(res.data || []))
    .catch(() => setOffers([]));
  }, [cart]);

  /* ---------- APPLY PROMO ---------- */
  useEffect(() => {
    async function applyPromo() {
      if (!coupon || !baseTotal) {
        setDiscount(0);
        setFinalAmount(baseTotal);
        setAppliedCoupon(null);
        return;
      }

      try {
        const res = await axios.post(`${API_BASE}/promotions/apply`, {
          user_id: user.id,
          cart_total: baseTotal,
          product_count: cart.length,
          code: coupon
        });

        setDiscount(res.data.total_discount || 0);
        setFinalAmount(res.data.final_amount || baseTotal);
        setAppliedCoupon(res.data.applied_promos?.[0] || null);
        setMsg("");
      } catch {
        setDiscount(0);
        setFinalAmount(baseTotal);
        setAppliedCoupon(null);
        setMsg("❌ Invalid or ineligible coupon");
      }
    }

    applyPromo();
  }, [coupon]);

  const validateCard = () =>
    card.number.length === 16 &&
    card.cvv.length === 3 &&
    card.month.length === 2 &&
    card.year.length === 2;

  const handleCardChange = e => {
    const { name, value } = e.target;
    setCard({ ...card, [name]: value.replace(/\D/g, "") });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (placingOrder) return;
    setPlacingOrder(true);
    setMsg("");

    if (!address) {
      setMsg("Address missing");
      setPlacingOrder(false);
      return;
    }

    if (!validateCard()) {
      setMsg("Invalid card details");
      setPlacingOrder(false);
      return;
    }

    const payableAmount = finalAmount > 0 ? finalAmount : baseTotal;

    try {
      /* ---------- PAYMENT ---------- */
      const paymentRes = await axios.post(`${API_BASE}/payment`, {
        user_id: user.id,
        order_id: 0,
        amount: payableAmount,
        method: "Card",
        address: address.address || "",
        card
      });

      if (paymentRes.data?.status !== "success") {
        throw new Error("Payment failed");
      }

      /* ---------- ORDER ---------- */
      const orderRes = await axios.post(
        `${API_BASE}/orders`,
        {
          user_id: user.id,
          items: cart.map(i => ({
            product_id: i.id,
            quantity: i.quantity,
            price: i.price
          })),
          address: address.address || "",
          coupon_code: appliedCoupon?.code || null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      localStorage.clear();
      window.dispatchEvent(new Event("cart-updated"));

      localStorage.setItem("lastOrder", JSON.stringify({
        ...orderRes.data,
        items: cart,
        address: address.address
      }));

      setMsg("✅ Payment & Order Successful");
      setTimeout(() => navigate("/order-summary"), 1200);

    } catch (err) {
      setMsg(err.response?.data?.message || "❌ Payment or Order failed");
    } finally {
      setPlacingOrder(false);
    }
  };

  if (!cart.length || !address) {
    return <div>No order data</div>;
  }

  return (
    <div className="form-container">
      <h2>Payment</h2>

      {offers.length > 0 && (
        <>
          <h4>Available Offers</h4>
          <ul>
            {offers.map(o => (
              <li key={o.id}>
                {o.description} {o.code && <b>({o.code})</b>}
              </li>
            ))}
          </ul>
        </>
      )}

      <input
        value={coupon}
        onChange={e => setCoupon(e.target.value.trim().toUpperCase())}
        placeholder="Coupon Code"
      />

      <p>Discount: ₹{discount}</p>
      <p>Final Amount: ₹{finalAmount || baseTotal}</p>

      <form onSubmit={handlePayment}>
        <input name="number" value={card.number} onChange={handleCardChange} placeholder="Card Number" />
        <input name="cvv" value={card.cvv} onChange={handleCardChange} placeholder="CVV" />
        <input name="month" value={card.month} onChange={handleCardChange} placeholder="MM" />
        <input name="year" value={card.year} onChange={handleCardChange} placeholder="YY" />

        <button disabled={placingOrder}>
          {placingOrder ? "Processing..." : "Pay & Place Order"}
        </button>
      </form>

      {msg && <p>{msg}</p>}
    </div>
  );
}

export default Payment;
