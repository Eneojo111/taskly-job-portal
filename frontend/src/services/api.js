import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api/v1",

  timeout: 15000,

  headers: {
    "Content-Type": "application/json",
  },
});

// ATTACH AUTHENTICATION TOKEN TO REQUESTS
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("taskly_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// NORMALIZE API ERRORS
api.interceptors.response.use(
  (response) => response,

  (error) => {
    let userMessage =
      "Something went wrong. Please try again.";

    if (error.response) {
      // SERVER RETURNED AN ERROR RESPONSE
      userMessage =
        error.response.data?.message ||
        "The request could not be completed.";

      if (error.response.status === 401) {
        userMessage =
          error.response.data?.message ||
          "Your session may have expired. Please log in again.";
      }

      if (error.response.status === 403) {
        userMessage =
          error.response.data?.message ||
          "You do not have permission to perform this action.";
      }

      if (error.response.status === 404) {
        userMessage =
          error.response.data?.message ||
          "The requested resource was not found.";
      }

      if (error.response.status >= 500) {
        userMessage =
          "A server error occurred. Please try again later.";
      }
    } else if (error.code === "ECONNABORTED") {
      userMessage =
        "The request timed out. Please check your connection and try again.";
    } else if (error.code === "ERR_NETWORK") {
      userMessage =
        "Unable to connect to the server. Check your internet connection.";
    } else if (error.message === "Network Error") {
      userMessage =
        "A network error occurred. Please try again.";
    }

    // PRESERVE THE ORIGINAL AXIOS ERROR STRUCTURE.
    error.userMessage = userMessage;

    return Promise.reject(error);
  }
);

export default api;
