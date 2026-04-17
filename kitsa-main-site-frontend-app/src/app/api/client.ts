import axios, { AxiosInstance } from "axios";

const getWebsiteUrl = () => {
  return "/api/proxy/website-proxy";
};

const getAgenticPlatformUrl = () => {
  return "/api/proxy/apb-proxy";
};

const getPortalUrl = () => {
  return "/api/proxy/portal-proxy";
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
        // Dispatch event to trigger logout in AuthContext
        if (typeof window !== "undefined") {
          const event = new CustomEvent("unauthorized", {
            detail: {
              message: error.response.data?.message || "Session expired",
              unauthorized: true,
            },
          });
          window.dispatchEvent(event);
        }

        // Enhance error with unauthorized flag
        error.unauthorized = true;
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
  withCredentials: true,
});

apbApiClient.interceptors.request.use(
  async (config) => {
    try {
      // Only set Content-Type to JSON if it's not already set (FormData sets its own)
      if (
        !config.headers["Content-Type"] &&
        !(config.data instanceof FormData)
      ) {
        config.headers["Content-Type"] = "application/json";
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
        // Dispatch event to trigger logout in AuthContext
        if (typeof window !== "undefined") {
          const event = new CustomEvent("unauthorized", {
            detail: {
              message: error.response.data?.message || "Session expired",
              unauthorized: true,
            },
          });
          window.dispatchEvent(event);
        }

        // Enhance error with unauthorized flag
        error.unauthorized = true;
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
        // Dispatch event to trigger logout in AuthContext
        if (typeof window !== "undefined") {
          const event = new CustomEvent("unauthorized", {
            detail: {
              message: error.response.data?.message || "Session expired",
              unauthorized: true,
            },
          });
          window.dispatchEvent(event);
        }

        // Enhance error with unauthorized flag
        error.unauthorized = true;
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

const getUrl = (type: string): string => {
  switch (type) {
    case "website":
      return getWebsiteUrl();

    case "apb":
      return getAgenticPlatformUrl();

    case "portal":
      return getPortalUrl();

    default:
      console.error(`Invalid type: ${type}`);
      return "/";
  }
};

export const createClient = (
  type: string,
  contentType: string = "application/json"
): AxiosInstance => {
  const endpointUrl = getUrl(type);

  const customClient = axios.create({
    baseURL: endpointUrl,
    headers: {
      "Content-Type": contentType,
    },
    withCredentials: true,
  });

  customClient.interceptors.request.use(
    async (config) => {
      try {
        return config;
      } catch (error) {
        return Promise.reject(error);
      }
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  customClient.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      if (error.response) {
        if (error.response.status === 401) {
          // Dispatch event to trigger logout in AuthContext
          if (typeof window !== "undefined") {
            const event = new CustomEvent("unauthorized", {
              detail: {
                message: error.response.data?.message || "Session expired",
                unauthorized: true,
              },
            });
            window.dispatchEvent(event);
          }

          // Enhance error with unauthorized flag
          error.unauthorized = true;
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

  return customClient;
};

/**
 * Public API client — no auth cookies, no unauthorized event dispatch.
 * Use this for endpoints that must be accessible by unauthenticated users.
 */
const publicApiClient = axios.create({
  baseURL: getWebsiteUrl(),
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: false,
});

publicApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data?.status === "FAILED") {
      return Promise.reject(
        new Error(error.response.data.message || "API request failed")
      );
    }
    return Promise.reject(error);
  }
);

export default apiClient;
export { apbApiClient, portalClient, publicApiClient };
