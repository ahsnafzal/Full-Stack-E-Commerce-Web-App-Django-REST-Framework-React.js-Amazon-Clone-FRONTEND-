import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders, getOrderItems } from "../api/orders";
import { getProducts } from "../api/products";
import { useAuth } from "../context/AuthContext";
import "./Orders.css";

const Orders = () => {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [ords, items, prods] = await Promise.all([
        getMyOrders(),
        getOrderItems(),
        getProducts(),
      ]);
      // Filter only this user's orders
      const myOrders = ords.filter((o) => o.user === user?.username);
      setOrders(myOrders);
      setOrderItems(items);
      setProducts(prods);
    } catch (err) {
      console.error("Failed to load orders:", err);
    }
    setLoading(false);
  };

  // Get order items for a specific order
  const getItemsForOrder = (order) => {
    return orderItems.filter(
      (item) => item.order === order.url || item.order?.includes(`/${order.id}/`)
    );
  };

  // Get product for an order item
  const getProduct = (item) => {
    return products.find(
      (p) => p.url === item.product || item.product?.includes(`/${p.id}/`)
    );
  };

  if (loading) return (
    <div className="orders-loading">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="order-skeleton">
          <div className="sk-header" />
          <div className="sk-body" />
        </div>
      ))}
    </div>
  );

  return (
    <div className="orders-page">
      <div className="orders-container">
        <h1 className="orders-title">Your Orders</h1>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <h2>Looks like you haven't ordered anything yet.</h2>
            <button onClick={() => navigate("/")} className="orders-shop-btn">
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => {
              const items = getItemsForOrder(order);
              const date = new Date(order.created_at).toLocaleDateString("en-US", {
                year: "numeric", month: "long", day: "numeric",
              });

              return (
                <div key={order.id} className="order-card">
                  {/* Order header */}
                  <div className="order-header">
                    <div className="order-header-left">
                      <div>
                        <span className="oh-label">ORDER PLACED</span>
                        <span className="oh-value">{date}</span>
                      </div>
                      <div>
                        <span className="oh-label">TOTAL</span>
                        <span className="oh-value">${parseFloat(order.total_price).toFixed(2)}</span>
                      </div>
                      <div>
                        <span className="oh-label">SHIP TO</span>
                        <span className="oh-value oh-link">{order.user}</span>
                      </div>
                    </div>
                    <div className="order-header-right">
                      <span className="oh-label">ORDER # {order.id}</span>
                    </div>
                  </div>

                  {/* Order body */}
                  <div className="order-body">
                    <div className="order-status">
                      <span className="status-dot" />
                      <span className="status-text">Delivered</span>
                    </div>

                    {items.length > 0 ? (
                      <div className="order-items">
                        {items.map((item) => {
                          const prod = getProduct(item);
                          return (
                            <div key={item.id} className="order-item">
                              <div className="oi-info">
                                <p className="oi-title">{prod?.title || "Product"}</p>
                                <p className="oi-qty">Qty: {item.quantity}</p>
                                <p className="oi-price">${parseFloat(item.price).toFixed(2)}</p>
                              </div>
                              <div className="oi-actions">
                                <button
                                  className="oi-btn"
                                  onClick={() => prod && navigate(`/products/${prod.id}`)}
                                >
                                  View item
                                </button>
                                <button className="oi-btn">Buy it again</button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="no-items">Order details loading...</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
