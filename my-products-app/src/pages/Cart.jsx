import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getProducts, getProductImages } from "../api/products";
import { createOrder, createOrderItem } from "../api/orders";
import { useState, useEffect } from "react";
import "./Cart.css";

const Cart = () => {
  const { cart, cartItems, removeItem, updateQty, fetchCart } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [ordering, setOrdering] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    if (!isLoggedIn) { navigate("/login"); return; }
    loadProductData();
  }, []);

  const loadProductData = async () => {
    const [prods, imgs] = await Promise.all([getProducts(), getProductImages()]);
    setProducts(prods);
    setImages(imgs);
  };

  // Get product details for a cart item using the product URL from DRF
  const getProductForItem = (item) => {
    return products.find(
      (p) => p.url === item.product || item.product?.includes(`/${p.id}/`)
    );
  };

  // Get image for a product
  const getImageForProduct = (product) => {
    if (!product) return null;
    const img = images.find(
      (i) => i.product === product.url || i.product?.includes(`/${product.id}/`)
    );
    return img ? `http://localhost:8000${img.image}` : null;
  };

  // Calculate subtotal
  const subtotal = cartItems.reduce((sum, item) => {
    const prod = getProductForItem(item);
    return sum + (prod ? parseFloat(prod.price) * item.quantity : 0);
  }, 0);

  const handleProceedToOrder = async () => {
    setOrdering(true);
    try {
      // 1. Create the order
      const order = await createOrder(subtotal.toFixed(2));

      // 2. Create an order item for each cart item
      for (const item of cartItems) {
        const prod = getProductForItem(item);
        if (prod) {
          await createOrderItem(
            order.url,
            prod.url,
            item.quantity,
            (parseFloat(prod.price) * item.quantity).toFixed(2)
          );
        }
      }

      setOrderSuccess(true);
      await fetchCart(); // refresh cart (it'll be empty now in a real app)
    } catch (err) {
      alert("Failed to place order. Please try again.");
    }
    setOrdering(false);
  };

  if (orderSuccess) {
    return (
      <div className="cart-success">
        <div className="success-box">
          <div className="success-icon">✓</div>
          <h2>Order Placed Successfully!</h2>
          <p>Your order has been placed and will be delivered soon.</p>
          <button className="success-btn" onClick={() => navigate("/orders")}>
            View Your Orders
          </button>
          <button className="success-btn secondary" onClick={() => navigate("/")}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-container">
        {/* ── Left: Cart items ─────────────────────── */}
        <div className="cart-main">
          <h1 className="cart-title">Shopping Cart</h1>

          {cartItems.length === 0 ? (
            <div className="cart-empty">
              <p>Your Amazon Cart is empty.</p>
              <button className="shop-btn" onClick={() => navigate("/")}>
                Shop today's deals
              </button>
            </div>
          ) : (
            <div className="cart-items">
              {cartItems.map((item) => {
                const prod = getProductForItem(item);
                const imgSrc = getImageForProduct(prod);
                const itemTotal = prod
                  ? (parseFloat(prod.price) * item.quantity).toFixed(2)
                  : "0.00";

                return (
                  <div key={item.id} className="cart-item">
                    {/* Image */}
                    <div className="ci-img-wrap">
                      {imgSrc ? (
                        <img src={imgSrc} alt={prod?.title} className="ci-img" />
                      ) : (
                        <div className="ci-no-img" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="ci-details">
                      <h3 className="ci-title">{prod?.title || "Loading..."}</h3>
                      <p className="ci-stock">In Stock</p>
                      <p className="ci-seller">Sold by: {prod?.owner}</p>

                      {/* Qty controls + Delete */}
                      <div className="ci-controls">
                        <div className="ci-qty-box">
                          <button
                            className="qty-btn"
                            onClick={() => updateQty(item.id, item.quantity - 1)}
                          >−</button>
                          <span className="qty-num">{item.quantity}</span>
                          <button
                            className="qty-btn"
                            onClick={() => updateQty(item.id, item.quantity + 1)}
                          >+</button>
                        </div>
                        <span className="ci-sep">|</span>
                        <button
                          className="ci-delete"
                          onClick={() => removeItem(item.id)}
                        >
                          Delete
                        </button>
                        <span className="ci-sep">|</span>
                        <button className="ci-save">Save for later</button>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="ci-price">${itemTotal}</div>
                  </div>
                );
              })}

              <div className="cart-subtotal-row">
                Subtotal ({cartItems.length} {cartItems.length === 1 ? "item" : "items"}):
                <strong> ${subtotal.toFixed(2)}</strong>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: Order summary ─────────────────── */}
        {cartItems.length > 0 && (
          <div className="cart-summary">
            <div className="summary-free">
              <span className="check-icon">✓</span> Your order qualifies for FREE Delivery.
            </div>

            <p className="summary-subtotal">
              Subtotal ({cartItems.length} {cartItems.length === 1 ? "item" : "items"}):
              <strong> ${subtotal.toFixed(2)}</strong>
            </p>

            <button
              className="checkout-btn"
              onClick={handleProceedToOrder}
              disabled={ordering}
            >
              {ordering ? "Placing Order..." : "Proceed to Buy"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
