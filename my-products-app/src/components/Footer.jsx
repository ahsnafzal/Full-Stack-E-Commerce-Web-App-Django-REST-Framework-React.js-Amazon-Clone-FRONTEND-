import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="footer">

      {/* ── Back to top ─────────────────────────────────────── */}
      <div className="footer-top-btn" onClick={scrollToTop}>
        Back to top
      </div>

      {/* ── Main links grid ──────────────────────────────────── */}
      <div className="footer-main">
        <div className="footer-col">
          <h3 className="footer-col-title">Get to Know Us</h3>
          <ul className="footer-links">
            <li><a href="#about">About Us</a></li>
            <li><a href="#careers">Careers</a></li>
            <li><a href="#press">Press Releases</a></li>
            <li><a href="#science">Amazon Science</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Make Money with Us</h3>
          <ul className="footer-links">
            <li><Link to="/sell">Sell on Amazon</Link></li>
            <li><a href="#affiliate">Become an Affiliate</a></li>
            <li><a href="#advertise">Advertise Your Products</a></li>
            <li><a href="#publish">Self-Publish with Us</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Amazon Payment Products</h3>
          <ul className="footer-links">
            <li><a href="#card">Amazon Business Card</a></li>
            <li><a href="#reload">Shop with Points</a></li>
            <li><a href="#credit">Reload Your Balance</a></li>
            <li><a href="#currency">Amazon Currency Converter</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h3 className="footer-col-title">Let Us Help You</h3>
          <ul className="footer-links">
            <li><Link to="/orders">Your Orders</Link></li>
            <li><a href="#returns">Returns & Replacements</a></li>
            <li><a href="#shipping">Shipping Rates</a></li>
            <li><a href="#help">Help</a></li>
          </ul>
        </div>
      </div>

      {/* ── Divider ──────────────────────────────────────────── */}
      <div className="footer-divider" />

      {/* ── Bottom bar ───────────────────────────────────────── */}
      <div className="footer-bottom">
        <div className="footer-logo-area">
          <Link to="/" className="footer-logo">amazon<span>.</span></Link>
          <div className="footer-locale">
            <button className="locale-btn">🌐 English</button>
            <button className="locale-btn">🇵🇰 Pakistan</button>
          </div>
        </div>

        <div className="footer-legal">
          <a href="#conditions">Conditions of Use</a>
          <a href="#privacy">Privacy Notice</a>
          <a href="#ads">Interest-Based Ads</a>
          <span>© 2024, Amazon.com, Inc. or its affiliates</span>
        </div>
      </div>

    </footer>
  );
};

export default Footer;