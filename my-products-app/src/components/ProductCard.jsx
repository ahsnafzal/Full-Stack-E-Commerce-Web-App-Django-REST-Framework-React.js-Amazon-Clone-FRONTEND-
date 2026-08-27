import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./ProductCard.css";

const ProductCard = ({ product, images }) => {
  const { addItem } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);   // loading state
  const [added, setAdded]   = useState(false);   // success state
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Find first image for this product
  const productImage = images?.find((img) =>
    img.product === product.url || img.product?.includes(`/${product.id}/`)
  );

  // Count total images for this product
  const imageCount = images?.filter((img) =>
    img.product === product.url || img.product?.includes(`/${product.id}/`)
  ).length || 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate("/login", { state: { message: "Please sign in to add items to your cart." } });
      return;
    }
    setAdding(true);
    await addItem(product.url);
    setAdding(false);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    setIsWishlisted((prev) => !prev);
  };

  // Price formatting
  const price    = parseFloat(product.price).toFixed(2);
  const whole    = price.split(".")[0];
  const decimal  = price.split(".")[1];

  // Fake original price for "discount" effect (20% higher)
  const fakeOriginal = (parseFloat(product.price) * 1.2).toFixed(2);
  const discount = 20;

  return (
    <div className="product-card">

      {/* ── Wishlist button ──────────────────────────────── */}
      <button
        className={`wishlist-btn ${isWishlisted ? "wishlisted" : ""}`}
        onClick={handleWishlist}
        title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      >
        {isWishlisted ? "♥" : "♡"}
      </button>

      <Link to={`/products/${product.id}`} className="product-card-link">

        {/* ── Image ────────────────────────────────────── */}
        <div className="product-card-img-wrap">
          {productImage ? (
            <img
              src={productImage.image}
              alt={product.title}
              className="product-card-img"
            />
          ) : (
            <div className="product-card-no-img">
              <span className="no-img-icon">📷</span>
              <span>No Image</span>
            </div>
          )}

          {/* Multiple images badge */}
          {imageCount > 1 && (
            <div className="img-count-badge">+{imageCount - 1}</div>
          )}

          {/* Discount badge */}
          <div className="discount-badge">-{discount}%</div>
        </div>

        {/* ── Product info ──────────────────────────────── */}
        <div className="product-card-body">
          <h3 className="product-card-title">{product.title}</h3>

          {/* Rating */}
          <div className="product-card-rating">
            <div className="stars-wrap">
              <span className="stars">★★★★</span>
              <span className="star-half">½</span>
            </div>
            <span className="rating-count">(128)</span>
          </div>

          {/* Price block */}
          <div className="product-card-price-block">
            <div className="product-card-price">
              <sup className="price-currency">$</sup>
              <span className="price-whole">{whole}</span>
              <sup className="price-decimal">{decimal}</sup>
            </div>
            <span className="price-original">${fakeOriginal}</span>
          </div>

          {/* Delivery */}
          <p className="product-card-delivery">
            <span className="delivery-free">FREE</span> delivery <strong>tomorrow</strong>
          </p>

          {/* Seller */}
          <p className="product-card-owner">by <span>{product.owner}</span></p>
        </div>
      </Link>

      {/* ── Modern Add to Cart button ─────────────────────── */}
      <div className="product-card-actions">
        <button
          className={`product-card-atc ${adding ? "loading" : ""} ${added ? "added" : ""}`}
          onClick={handleAddToCart}
          disabled={adding}
        >
          {adding ? (
            <span className="atc-content">
              <span className="atc-spinner" />
              <span>Adding...</span>
            </span>
          ) : added ? (
            <span className="atc-content">
              <span className="atc-check">✓</span>
              <span>Added to Cart!</span>
            </span>
          ) : (
            <span className="atc-content">
              <span className="atc-icon">🛒</span>
              <span>Add to Cart</span>
            </span>
          )}
        </button>

        {/* Quick buy button */}
        <button
          className="product-card-buy"
          onClick={(e) => {
            e.preventDefault();
            navigate(`/products/${product.id}`);
          }}
        >
          Buy Now
        </button>
      </div>
    </div>
  );
};

export default ProductCard;