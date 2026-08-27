import { createContext, useContext, useState, useEffect } from "react";
import { getMyCart, getCartItems, createCart, addToCart, removeCartItem, updateCartItem } from "../api/cart";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { isLoggedIn } = useAuth();
  const [cart, setCart] = useState(null);       // the Cart object
  const [cartItems, setCartItems] = useState([]); // CartItem objects
  const [loading, setLoading] = useState(false);

  // Load cart whenever user logs in
  useEffect(() => {
    if (isLoggedIn) {
      fetchCart();
    } else {
      setCart(null);
      setCartItems([]);
    }
  }, [isLoggedIn]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const carts = await getMyCart();
      // DRF returns ALL carts — we take the first one belonging to the user
      // In a real app you'd filter by user, but since token auth means only
      // their carts are returned (or we just take the latest), this works fine.
      if (carts.length > 0) {
        setCart(carts[carts.length - 1]); // use the most recent cart
        const items = await getCartItems();
        // Filter items that belong to this cart
        const myCartUrl = carts[carts.length - 1].url;
        setCartItems(items.filter((item) => item.cart === myCartUrl));
      } else {
        // No cart exists yet — create one
        const newCart = await createCart();
        setCart(newCart);
        setCartItems([]);
      }
    } catch (err) {
      console.error("Failed to fetch cart:", err);
    }
    setLoading(false);
  };

  // Add product to cart — productUrl is the HyperlinkedModelSerializer URL
  const addItem = async (productUrl) => {
    if (!cart) return;
    try {
      // Check if product is already in cart
      const existing = cartItems.find((item) => item.product === productUrl);
      if (existing) {
        // Increase quantity instead of adding duplicate
        await updateCartItem(existing.id, existing.quantity + 1);
      } else {
        await addToCart(cart.url, productUrl, 1);
      }
      await fetchCart(); // refresh cart
    } catch (err) {
      console.error("Failed to add to cart:", err);
    }
  };

  const removeItem = async (itemId) => {
    try {
      await removeCartItem(itemId);
      setCartItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      console.error("Failed to remove item:", err);
    }
  };

  const updateQty = async (itemId, quantity) => {
    if (quantity < 1) return removeItem(itemId);
    try {
      await updateCartItem(itemId, quantity);
      setCartItems((prev) =>
        prev.map((i) => (i.id === itemId ? { ...i, quantity } : i))
      );
    } catch (err) {
      console.error("Failed to update quantity:", err);
    }
  };

  // Total number of items in cart (for Navbar badge)
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, cartItems, loading, cartCount, addItem, removeItem, updateQty, fetchCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be inside CartProvider");
  return ctx;
};
