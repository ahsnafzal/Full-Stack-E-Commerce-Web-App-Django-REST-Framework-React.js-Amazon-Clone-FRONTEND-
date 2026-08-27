import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { getProducts, getProductImages, getCategories } from "../api/products";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import "./ProductList.css";

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [images, setImages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const { user, isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    setError("");
    try {
      const [prods, imgs, cats] = await Promise.all([
        getProducts(),
        getProductImages(),
        getCategories(),
      ]);
      setProducts(prods);
      setImages(imgs);
      setCategories(cats);
    } catch {
      setError("Failed to load products. Is your Django server running on 127.0.0.1:8000?");
    }
    setLoading(false);
  };

  // KEY FEATURE: Filter OUT the logged-in user's own products from homepage
  // Owner's products are shown only on their profile page
  const visibleProducts = products.filter((p) => {
    // Hide products owned by the currently logged-in user
    if (isLoggedIn && p.owner === user?.username) return false;
    return true;
  });

  // Then apply search and category filters on top
  const filteredProducts = visibleProducts.filter((p) => {
    const matchesSearch =
      !searchQuery ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" ||
      categories.find(
        (c) => c.url === p.category &&
          c.category.toLowerCase().includes(selectedCategory.toLowerCase())
      );

    return matchesSearch && matchesCategory;
  });

  // Count how many of user's products are hidden
  const myProductsCount = products.filter(
    (p) => isLoggedIn && p.owner === user?.username
  ).length;

  return (
    <div className="product-list-page">

      {/* ── Hero Banner ──────────────────────────── */}
      <div className="hero-banner">
        <div className="hero-content">
          <h1 className="hero-title">Welcome to Our Store</h1>
          <p className="hero-sub">Millions of products. Free delivery on eligible orders.</p>
          {!isLoggedIn && (
            <div className="hero-cta">
              <button className="hero-signin-btn" onClick={() => navigate("/login")}>
                Sign in for the best experience
              </button>
              <button className="hero-register-btn" onClick={() => navigate("/register")}>
                Create account
              </button>
            </div>
          )}
        </div>
        <div className="hero-gradient-bottom" />
      </div>

      {/* ── Banner for owners: your products are on your profile ── */}
      {isLoggedIn && myProductsCount > 0 && (
        <div className="seller-notice">
          <span>🏪</span>
          <span>
            You have <strong>{myProductsCount} product{myProductsCount !== 1 ? "s" : ""}</strong> listed for sale.
            Your own products are not shown here — they appear on your{" "}
            <span className="seller-notice-link" onClick={() => navigate("/profile")}>
              Profile page
            </span>.
          </span>
        </div>
      )}

      {/* ── Guest sign-up prompt banner ─────────── */}
      {!isLoggedIn && (
        <div className="guest-banner">
          <div className="guest-banner-text">
            <strong>Sign in</strong> to add items to your cart, track orders, and sell your products.
          </div>
          <div className="guest-banner-btns">
            <button onClick={() => navigate("/login")} className="guest-signin-btn">Sign in</button>
            <button onClick={() => navigate("/register")} className="guest-register-btn">Create account</button>
          </div>
        </div>
      )}

      {/* ── Category filter pills ────────────────── */}
      <div className="category-bar">
        <button
          className={`cat-pill ${selectedCategory === "all" ? "active" : ""}`}
          onClick={() => setSelectedCategory("all")}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            className={`cat-pill ${selectedCategory === cat.category.toLowerCase() ? "active" : ""}`}
            onClick={() => setSelectedCategory(cat.category.toLowerCase())}
          >
            {cat.category}
          </button>
        ))}
      </div>

      <div className="product-list-body">

        {/* Search results heading */}
        {searchQuery && (
          <h2 className="results-heading">
            {filteredProducts.length} result{filteredProducts.length !== 1 ? "s" : ""} for <em>"{searchQuery}"</em>
          </h2>
        )}

        {/* Loading skeletons */}
        {loading && (
          <div className="loading-grid">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton-img" />
                <div className="skeleton-line long" />
                <div className="skeleton-line short" />
                <div className="skeleton-line medium" />
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="error-banner">
            <strong>⚠ {error}</strong>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && filteredProducts.length === 0 && !searchQuery && (
          <div className="empty-state">
            <p>No products available yet.</p>
            <p className="empty-sub">Be the first to <span className="empty-sell-link" onClick={() => navigate(isLoggedIn ? "/sell" : "/register")}>sell a product</span>!</p>
          </div>
        )}

        {!loading && !error && filteredProducts.length === 0 && searchQuery && (
          <div className="empty-state">
            <p>No results for <em>"{searchQuery}"</em></p>
            <p className="empty-sub">Try different keywords or browse all products.</p>
            <button className="empty-clear-btn" onClick={() => navigate("/")}>Clear search</button>
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} images={images} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductList;