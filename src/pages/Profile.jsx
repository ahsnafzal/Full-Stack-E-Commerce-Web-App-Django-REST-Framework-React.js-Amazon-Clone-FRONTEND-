import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getProducts, getProductImages, deleteProduct } from "../api/products";
import { getMyOrders, getOrderItems } from "../api/orders";
import "./Profile.css";

const Profile = () => {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("orders");

  // Data
  const [myProducts, setMyProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    fetchAll();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [prods, imgs, ords, items] = await Promise.all([
        getProducts(),
        getProductImages(),
        getMyOrders(),
        getOrderItems(),
      ]);
      // Only show THIS user's products on profile
      setMyProducts(prods.filter((p) => p.owner === user?.username));
      setImages(imgs);
      setOrders(ords.filter((o) => o.user === user?.username));
      setOrderItems(items);
    } catch (err) {
      console.error("Failed to load profile data:", err);
    }
    setLoading(false);
  };

  const getImageForProduct = (product) => {
    const img = images.find(
      (i) => i.product === product.url || i.product?.includes(`/${product.id}/`)
    );
    return img ? img.image : null;
  };

  const getItemsForOrder = (order) => {
    return orderItems.filter(
      (item) => item.order === order.url || item.order?.includes(`/${order.id}/`)
    );
  };

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setMyProducts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch {
      alert("Failed to delete product.");
    }
    setDeleting(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // ── Tab: Orders ──────────────────────────────────────────
  const OrdersTab = () => (
    <div className="tab-content">
      <div className="tab-header">
        <h2>Your Orders</h2>
        <span className="tab-count">{orders.length} orders</span>
      </div>
      {orders.length === 0 ? (
        <div className="empty-tab">
          <span>📦</span>
          <p>No orders yet.</p>
          <button onClick={() => navigate("/")} className="tab-action-btn">Start Shopping</button>
        </div>
      ) : (
        orders.map((order) => {
          const items = getItemsForOrder(order);
          const date = new Date(order.created_at).toLocaleDateString("en-US", {
            year: "numeric", month: "long", day: "numeric",
          });
          return (
            <div key={order.id} className="profile-order-card">
              <div className="poc-header">
                <div className="poc-meta">
                  <div><span className="poc-label">ORDER PLACED</span><span className="poc-value">{date}</span></div>
                  <div><span className="poc-label">TOTAL</span><span className="poc-value">${parseFloat(order.total_price).toFixed(2)}</span></div>
                  <div><span className="poc-label">ORDER #</span><span className="poc-value">{order.id}</span></div>
                </div>
                <span className="poc-status delivered">Delivered</span>
              </div>
              <div className="poc-body">
                {items.length === 0 ? (
                  <p className="poc-no-items">Order #{order.id} — ${parseFloat(order.total_price).toFixed(2)}</p>
                ) : (
                  items.map((item) => (
                    <div key={item.id} className="poc-item">
                      <div className="poc-item-info">
                        <p className="poc-item-title">Item #{item.id}</p>
                        <p className="poc-item-detail">Qty: {item.quantity} · ${parseFloat(item.price).toFixed(2)}</p>
                      </div>
                      <button className="poc-item-btn">Buy again</button>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  // ── Tab: My Products ─────────────────────────────────────
  const ProductsTab = () => (
    <div className="tab-content">
      <div className="tab-header">
        <h2>My Listings</h2>
        <button className="sell-new-btn" onClick={() => navigate("/sell")}>
          + List New Product
        </button>
      </div>
      {myProducts.length === 0 ? (
        <div className="empty-tab">
          <span>🏪</span>
          <p>You haven't listed any products yet.</p>
          <button onClick={() => navigate("/sell")} className="tab-action-btn">Start Selling</button>
        </div>
      ) : (
        <div className="my-products-grid">
          {myProducts.map((product) => {
            const imgSrc = getImageForProduct(product);
            return (
              <div key={product.id} className="my-product-card">
                {/* Image */}
                <div className="mpc-img-wrap">
                  {imgSrc ? (
                    <img src={imgSrc} alt={product.title} className="mpc-img" />
                  ) : (
                    <div className="mpc-no-img">📷</div>
                  )}
                </div>

                {/* Info */}
                <div className="mpc-info">
                  <h3 className="mpc-title">{product.title}</h3>
                  <p className="mpc-price">${parseFloat(product.price).toFixed(2)}</p>
                  <p className="mpc-desc">{product.description}</p>
                </div>

                {/* Actions */}
                <div className="mpc-actions">
                  <button
                    className="mpc-view-btn"
                    onClick={() => navigate(`/products/${product.id}`)}
                  >
                    View Listing
                  </button>
                  <button
                    className="mpc-edit-btn"
                    onClick={() => navigate(`/products/${product.id}`, { state: { startEditing: true } })}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="mpc-delete-btn"
                    onClick={() => setDeleteTarget(product)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  // ── Tab: Account Settings ────────────────────────────────
  const SettingsTab = () => (
    <div className="tab-content">
      <div className="tab-header"><h2>Account Settings</h2></div>

      <div className="settings-section">
        <h3 className="settings-section-title">Account Info</h3>
        <div className="settings-card">
          <div className="settings-row">
            <span className="settings-label">Username</span>
            <span className="settings-value">{user?.username}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Account Type</span>
            <span className="settings-value">Buyer & Seller</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Products Listed</span>
            <span className="settings-value">{myProducts.length}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">Orders Placed</span>
            <span className="settings-value">{orders.length}</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title">Quick Actions</h3>
        <div className="settings-actions">
          <button className="settings-action-btn" onClick={() => navigate("/sell")}>
            🏪 List a New Product
          </button>
          <button className="settings-action-btn" onClick={() => navigate("/orders")}>
            📦 View All Orders
          </button>
          <button className="settings-action-btn" onClick={() => navigate("/cart")}>
            🛒 View Cart
          </button>
        </div>
      </div>

      <div className="settings-section">
        <h3 className="settings-section-title danger-title">Danger Zone</h3>
        <div className="settings-card">
          <div className="settings-row">
            <div>
              <p className="settings-label">Sign out of your account</p>
              <p className="settings-hint">You will be redirected to the homepage.</p>
            </div>
            <button className="signout-btn" onClick={handleLogout}>Sign Out</button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* ── Sidebar ─────────────────────────── */}
        <aside className="profile-sidebar">
          {/* Avatar */}
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="profile-greeting">Hello,</p>
              <p className="profile-username">{user?.username}</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="profile-nav">
            <button
              className={`pnav-item ${activeTab === "orders" ? "active" : ""}`}
              onClick={() => setActiveTab("orders")}
            >
              <span className="pnav-icon">📦</span>
              <span>Your Orders</span>
              {orders.length > 0 && <span className="pnav-badge">{orders.length}</span>}
            </button>
            <button
              className={`pnav-item ${activeTab === "products" ? "active" : ""}`}
              onClick={() => setActiveTab("products")}
            >
              <span className="pnav-icon">🏪</span>
              <span>My Listings</span>
              {myProducts.length > 0 && <span className="pnav-badge">{myProducts.length}</span>}
            </button>
            <button
              className={`pnav-item ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <span className="pnav-icon">⚙️</span>
              <span>Account Settings</span>
            </button>
          </nav>

          {/* Shortcuts */}
          <div className="profile-shortcuts">
            <button className="shortcut-btn" onClick={() => navigate("/sell")}>
              + Sell a Product
            </button>
            <button className="shortcut-btn secondary" onClick={() => navigate("/")}>
              ← Back to Shop
            </button>
          </div>
        </aside>

        {/* ── Main Content ─────────────────────── */}
        <main className="profile-main">
          {loading ? (
            <div className="profile-loading">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="profile-skeleton" />
              ))}
            </div>
          ) : (
            <>
              {activeTab === "orders" && <OrdersTab />}
              {activeTab === "products" && <ProductsTab />}
              {activeTab === "settings" && <SettingsTab />}
            </>
          )}
        </main>
      </div>

      {/* ── Delete Product Modal ─────────────── */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon">🗑️</div>
            <h3 className="modal-title">Delete Product?</h3>
            <p className="modal-sub">
              Permanently delete <strong>"{deleteTarget.title}"</strong>?
              This cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="modal-delete-btn" onClick={handleDeleteProduct} disabled={deleting}>
                {deleting ? "Deleting..." : "Yes, Delete It"}
              </button>
              <button className="modal-cancel-btn" onClick={() => setDeleteTarget(null)}>
                Keep It
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;