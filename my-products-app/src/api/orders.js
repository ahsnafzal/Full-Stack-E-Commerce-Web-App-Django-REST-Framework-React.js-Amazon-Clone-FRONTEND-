import axiosInstance from "./axios";

// ── Orders ─────────────────────────────────────────────────────────────────────
// OrderSerializer fields:     url, id, user, created_at, total_price
// OrderItemSerializer fields: url, id, order, product, quantity, price

// GET http://localhost:8000/order/order/
export const getMyOrders = async () => {
  const response = await axiosInstance.get("/order/order/");
  return response.data;
};

// POST http://localhost:8000/order/order/
// Body: { total_price: "99.99" }
// Backend sets user automatically via perform_create
export const createOrder = async (totalPrice) => {
  const response = await axiosInstance.post("/order/order/", {
    total_price: totalPrice,
  });
  return response.data;
};

// GET http://localhost:8000/order/order/{id}/
export const getOrder = async (id) => {
  const response = await axiosInstance.get(`/order/order/${id}/`);
  return response.data;
};

// ── Order Items ───────────────────────────────────────────────────────────────

// POST http://localhost:8000/order/order-item/
// Body: { order: "http://...", product: "http://...", quantity: 1, price: "9.99" }
export const createOrderItem = async (orderUrl, productUrl, quantity, price) => {
  const response = await axiosInstance.post("/order/order-item/", {
    order: orderUrl,
    product: productUrl,
    quantity,
    price,
  });
  return response.data;
};

// GET http://localhost:8000/order/order-item/
export const getOrderItems = async () => {
  const response = await axiosInstance.get("/order/order-item/");
  return response.data;
};
