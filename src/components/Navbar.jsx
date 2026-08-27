import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./Navbar.css";

const Navbar = ({ onSearch }) => {
  const { user, isLoggedIn, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (onSearch) onSearch(searchTerm);
    navigate(`/?search=${encodeURIComponent(searchTerm)}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      {/* ── Row 1: Main bar ─────────────────────────────── */}
      <div className="navbar-main">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <span className="logo-text">amazon</span>
        </Link>

        {/* Deliver to */}
        <div className="navbar-deliver">
          <span className="deliver-label">Deliver to</span>
          <span className="deliver-location">Pakistan</span>
        </div>

        {/* Search bar */}
        <form className="navbar-search" onSubmit={handleSearch}>
          <select className="search-category">
            <option>All</option>
          </select>
          <input
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="search-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2.5"/>
              <path d="M20 20l-4-4" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </button>
        </form>

        {/* Language */}
        <div className="navbar-lang">
          <span>EN</span>
          <span className="caret">▾</span>
        </div>

        {/* Account */}
        <div className="navbar-account" onClick={!isLoggedIn ? () => navigate("/login") : undefined}>
          <span className="account-greeting">
            Hello, {isLoggedIn ? user?.username : "Sign in"}
          </span>
          <div className="account-row">
            <span className="account-main">Account &amp; Lists</span>
            <span className="caret">▾</span>
          </div>
          {isLoggedIn && (
            <div className="account-dropdown">
              <Link to="/orders" className="dropdown-item">Your Orders</Link>
              <Link to="/sell" className="dropdown-item">Sell a Product</Link>
              <button onClick={handleLogout} className="dropdown-item dropdown-signout">
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Returns */}
        <Link to="/orders" className="navbar-returns">
          <span className="returns-top">Returns</span>
          <span className="returns-main">&amp; Orders</span>
        </Link>

        {/* Cart */}
        <Link to="/cart" className="navbar-cart">
          <div className="cart-icon-wrap">
            <svg width="34" height="29" viewBox="0 0 34 29" fill="none">
              <path d="M2 1h3.5l4.5 16h16l3-11H9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
              <circle cx="15" cy="26" r="2.2" fill="white"/>
              <circle cx="26" cy="26" r="2.2" fill="white"/>
            </svg>
            <span className="cart-count">{cartCount}</span>
          </div>
          <span className="cart-label">Cart</span>
        </Link>
      </div>

      {/* ── Row 2: Nav strip ────────────────────────────── */}
      <nav className="navbar-strip">
        <Link to="/" className="strip-item strip-menu">
          <svg width="18" height="14" viewBox="0 0 18 14" fill="white">
            <rect width="18" height="2" rx="1"/>
            <rect y="6" width="18" height="2" rx="1"/>
            <rect y="12" width="18" height="2" rx="1"/>
          </svg>
          <span>All</span>
        </Link>
        <Link to="/?category=electronics" className="strip-item">Electronics</Link>
        <Link to="/?category=clothing" className="strip-item">Clothing</Link>
        <Link to="/?category=books" className="strip-item">Books</Link>
        <Link to="/" className="strip-item">Today's Deals</Link>
        <Link to="/" className="strip-item">Customer Service</Link>
        {isLoggedIn && (
          <Link to="/sell" className="strip-item strip-highlight">Sell</Link>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
