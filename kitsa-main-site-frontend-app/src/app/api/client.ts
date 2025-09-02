import axios from "axios";

const getWebsiteUrl = () => {
  if (process.env.NODE_ENV === "development") {
    return "/api/website-proxy";
  }
  return "/api/website-proxy";
};

const getAgenticPlatformUrl = () => {
  return "/api/apb-proxy";
};

const getPortalUrl = () => {
  if (process.env.NODE_ENV === "development") {
    return "/api/portal-proxy";
  }
  return "/api/portal-proxy";
};

const apiClient = axios.create({
  baseURL: getWebsiteUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = localStorage.getItem("auth-token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Handle unauthorized (maybe redirect to login)
      }

      if (error.response.data?.status === "FAILED") {
        return Promise.reject(
          new Error(error.response.data.message || "API request failed")
        );
      }
    }
    return Promise.reject(error);
  }
);

const apbApiClient = axios.create({
  baseURL: getAgenticPlatformUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

apbApiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = localStorage.getItem("auth-token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

apbApiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Handle unauthorized (maybe redirect to login)
      }

      if (error.response.data?.status === "FAILED") {
        return Promise.reject(
          new Error(error.response.data.message || "API request failed")
        );
      }
    }
    return Promise.reject(error);
  }
);

const portalClient = axios.create({
  baseURL: getPortalUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

portalClient.interceptors.request.use(
  async (config) => {
    try {
      const token = localStorage.getItem("auth-token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    } catch (error) {
      return Promise.reject(error);
    }
  },
  (error) => {
    return Promise.reject(error);
  }
);

portalClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        // Handle unauthorized (maybe redirect to login)
      }

      if (error.response.data?.status === "FAILED") {
        return Promise.reject(
          new Error(error.response.data.message || "API request failed")
        );
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
export { apbApiClient, portalClient };
