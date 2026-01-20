import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_BASE = process.env.REACT_APP_API_BASE_URL;

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(sessionStorage.getItem("user"));
  const token = sessionStorage.getItem("token");

  useEffect(() => {
    if (!user || !user.id || !token) {
      navigate("/login");
      return;
    }

    axios
      .get(`${API_BASE}/orders`, {
        params: { user_id: user.id },
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        const data = res.data;
        if (Array.isArray(data)) {
          setOrders(data);
        } else if (data?.orders && Array.isArray(data.orders)) {
          setOrders(data.orders);
        } else {
          setOrders([]);
        }
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [navigate]);

  if (loading) {
    return <div className="form-container">Loading orders...</div>;
  }

  if (!orders.length) {
    return <div className="form-container">No orders found.</div>;
  }

  return (
    <div className="orders-list">
      <h2>Your Orders</h2>

      {orders.map((order, idx) => (
        <div
          key={order.id || idx}
          className="order-item"
          style={{
            border: "1px solid #eee",
            borderRadius: 8,
            margin: "20px 0",
            padding: 14
          }}
        >
          <div><strong>Order ID:</strong> {order.id}</div>
          <div><strong>Date:</strong> {order.created_at?.substring(0, 10) || "N/A"}</div>

          <div>
            <strong>Items:</strong>
            <ul>
              {(order.items || []).map((item, i) => (
                <li key={i}>
                  {item.title || `Product #${item.product_id}`} × {item.quantity}
                  {" "}– ₹{item.price * item.quantity}
                </li>
              ))}
            </ul>
          </div>

          <div><strong>Total:</strong> ₹{order.total}</div>
          {order.discount > 0 && (
            <div><strong>Discount:</strong> ₹{order.discount}</div>
          )}
          <div><strong>Paid:</strong> ₹{order.final_amount}</div>

          <div><strong>Address:</strong> {order.address}</div>
          <div><strong>Status:</strong> {order.status}</div>
        </div>
      ))}
    </div>
  );
}

export default Orders;
