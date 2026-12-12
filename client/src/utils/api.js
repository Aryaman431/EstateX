import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiUrl = configuredApiUrl || (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");
const normalizedApiUrl = apiUrl.replace(/\/+$/, "");
const apiBaseUrl = normalizedApiUrl === "/api" || /\/api$/i.test(normalizedApiUrl)
  ? normalizedApiUrl
  : `${normalizedApiUrl}/api`;

export const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { "Content-Type": "application/json" }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const responseData = error.response?.data;
    const detail = Array.isArray(responseData?.details)
      ? responseData.details.map(item => item.msg).filter(Boolean).join(", ")
      : responseData?.details;
    const message = [responseData?.error, detail].filter(Boolean).join(": ") || error.message || "An error occurred";
    return Promise.reject(new Error(message));
  }
);

export const propertyApi = {
  getAll: (params) => api.get("/properties", { params }),
  getById: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post("/properties", data),
  update: (id, data) => api.patch(`/properties/${id}`, data),
  delete: (id) => api.delete(`/properties/${id}`)
};

export const valuationApi = {
  estimate: (data) => api.post("/valuation", data)
};

export const enquiryApi = {
  getAll: (params) => api.get("/enquiries", { params }),
  create: (data) => api.post("/enquiries", data)
};

export const dashboardApi = {
  getSummary: (role) => api.get("/dashboard/summary", { params: { role } })
};

export const healthApi = {
  check: () => api.get("/health")
};
