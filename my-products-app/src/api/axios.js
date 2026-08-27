import axios from "axios";

// All API calls go through this one instance.
// NOTE: We do NOT set a global Content-Type here.
// - JSON requests: axios sets "application/json" automatically
// - FormData (file uploads): browser sets "multipart/form-data; boundary=XXXX"
//   The boundary is critical — hardcoding Content-Type breaks file uploads (500 error).
const axiosInstance = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 10000,
});

// Request interceptor — runs before EVERY request
axiosInstance.interceptors.request.use(
  (config) => {
    // 1. Attach auth token if it exists
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }

    // 2. Smart Content-Type handling:
    //    FormData = file upload → let browser set multipart + boundary automatically
    //    Anything else → JSON
    if (config.data instanceof FormData) {
      // MUST delete this — if Content-Type is set without boundary, Django returns 500
      delete config.headers["Content-Type"];
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle 401 globally (token expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;