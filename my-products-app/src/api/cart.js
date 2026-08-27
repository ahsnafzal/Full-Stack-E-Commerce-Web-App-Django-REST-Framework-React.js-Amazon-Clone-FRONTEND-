import axiosInstance from "./axios";

// ── Cart ──────────────────────────────────────────────────────────────────────
// CartSerializer fields: id, url, user
// CartItemSerializer fields: id, url, cart, product, quantity

// GET http://localhost:8000/cart/cart/
// Returns all carts — we filter for the logged-in user's cart on the frontend
export const getMyCart = async () => {
  const response = await axiosInstance.get("/cart/cart/");
  return response.data;
};

// POST http://localhost:8000/cart/cart/
// Backend sets user automatically via perform_create
export const createCart = async () => {
  const response = await axiosInstance.post("/cart/cart/", {});
  return response.data;
};

// ── Cart Items ────────────────────────────────────────────────────────────────

// GET http://localhost:8000/cart/cart-item/
export const getCartItems = async () => {
  const response = await axiosInstance.get("/cart/cart-item/");
  return response.data;
};

// POST http://localhost:8000/cart/cart-item/
// Body: { cart: "http://localhost:8000/cart/cart/1/", product: "http://...", quantity: 1 }
// NOTE: HyperlinkedModelSerializer requires FULL URLs not just IDs
export const addToCart = async (cartUrl, productUrl, quantity = 1) => {
  const response = await axiosInstance.post("/cart/cart-item/", {
    cart: cartUrl,
    product: productUrl,
    quantity,
  });
  return response.data;
};

// PATCH http://localhost:8000/cart/cart-item/{id}/
export const updateCartItem = async (id, quantity) => {
  const response = await axiosInstance.patch(`/cart/cart-item/${id}/`, { quantity });
  return response.data;
};

// DELETE http://localhost:8000/cart/cart-item/{id}/
export const removeCartItem = async (id) => {
  await axiosInstance.delete(`/cart/cart-item/${id}/`);
};
