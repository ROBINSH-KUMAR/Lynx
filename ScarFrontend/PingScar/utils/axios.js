
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Keep track of an ongoing refresh request
let refreshPromise = null;

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    // Only handle 401 errors
    if (error.response?.status !== 401 || !originalRequest) {
      return Promise.reject(error);
    }

    // Don't retry the refresh request itself
    if (originalRequest.url?.includes("/auth/refresh-token")) {
      return Promise.reject(error);
    }

    // Don't retry the same request more than once
    if (originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      // If another request is already refreshing,
      // wait for that same refresh request.
      if (!refreshPromise) {
        refreshPromise = api
          .post("/auth/refresh-token")
          .finally(() => {
            refreshPromise = null;
          });
      }

      await refreshPromise;

      // Retry the original request
      return api(originalRequest);

    } catch (refreshError) {
      // Refresh failed: the session is no longer usable.
      return Promise.reject(refreshError);
    }
  }
);

export default api;
