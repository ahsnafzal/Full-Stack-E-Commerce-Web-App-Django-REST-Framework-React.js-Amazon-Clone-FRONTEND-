import axiosInstance from "./axios";

// ── Products ──────────────────────────────────────────────────────────────────
// Your ProductSerializer fields: id, url, owner, category, title, description, price

// GET http://localhost:8000/product/product/
export const getProducts = async () => {
  const response = await axiosInstance.get("/product/product/");
  return response.data;
  // Returns array: [{ id, url, owner, category, title, description, price }, ...]
};

// GET http://localhost:8000/product/product/{id}/
export const getProduct = async (id) => {
  const response = await axiosInstance.get(`/product/product/${id}/`);
  return response.data;
};

// POST http://localhost:8000/product/product/
// Requires auth token. owner is set automatically by perform_create on backend.
export const createProduct = async (productData) => {
  const response = await axiosInstance.post("/product/product/", productData);
  return response.data;
};

// PUT http://localhost:8000/product/product/{id}/
export const updateProduct = async (id, productData) => {
  const response = await axiosInstance.put(`/product/product/${id}/`, productData);
  return response.data;
};

// DELETE http://localhost:8000/product/product/{id}/
export const deleteProduct = async (id) => {
  await axiosInstance.delete(`/product/product/${id}/`);
};

// ── Product Images ─────────────────────────────────────────────────────────────
// Your ProductImageSerializer fields: url, id, product, image

// GET http://localhost:8000/product/productimage/
export const getProductImages = async () => {
  const response = await axiosInstance.get("/product/productimage/");
  return response.data;
};

// POST http://localhost:8000/product/productimage/
// IMPORTANT: Do NOT manually set Content-Type here.
// When sending FormData, the browser automatically sets:
//   Content-Type: multipart/form-data; boundary=----WebKitFormBoundaryXXXX
// If you manually set "multipart/form-data" WITHOUT the boundary,
// Django cannot parse the file and returns 500.
export const uploadProductImage = async (formData) => {
  // No headers override needed — axios.js interceptor handles FormData automatically
  const response = await axiosInstance.post("/product/productimage/", formData);
  return response.data;
};

// ── Categories ────────────────────────────────────────────────────────────────
// Your CategorySerializer fields: url, id, category

// GET http://localhost:8000/product/category/
export const getCategories = async () => {
  const response = await axiosInstance.get("/product/category/");
  return response.data;
};