import axiosInstance from "./axios";

// POST http://localhost:8000/api-token-auth/
// Body: { username, password }
// Returns: { token: "abc123..." }
export const loginUser = async (credentials) => {
  const response = await axiosInstance.post("/api-token-auth/", credentials);
  const { token } = response.data;
  localStorage.setItem("token", token);
  // Fetch user info right after login so we know the username
  const userRes = await axiosInstance.get("/product/user/");
  // Find the logged-in user by fetching the list and matching — DRF doesn't
  // have a /me/ endpoint by default. We store username from credentials.
  localStorage.setItem("user", JSON.stringify({ username: credentials.username }));
  return response.data;
};

// Clears token from localStorage (DRF basic token auth has no server-side logout endpoint)
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const isAuthenticated = () => !!localStorage.getItem("token");

export const getCurrentUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};
