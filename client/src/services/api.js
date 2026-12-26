import axios from "axios";

// Every API call in the app goes through this one axios instance.
const api = axios.create({ baseURL: "/api/v1" });

// Before each request: attach the JWT, if we have one.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After each response: if a saved token was rejected, log out.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url === "/auth/login";
    if (error.response?.status === 401 && !isLogin && localStorage.getItem("token")) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// The API always sends errors as { error: "message" }.
export function getErrorMessage(err) {
  return err.response?.data?.error || err.message || "Something went wrong";
}

// axios puts the JSON in response.data, so unwrap it once here.
const unwrap = async (request) => (await request).data;

export const authApi = {
  login: (email, password) => unwrap(api.post("/auth/login", { email, password })),
  register: (form) => unwrap(api.post("/auth/register", form)),
  me: () => unwrap(api.get("/auth/me")),
};

export const listingsApi = {
  categories: () => unwrap(api.get("/categories")),
  search: (params) => unwrap(api.get("/listings", { params })),
  mine: () => unwrap(api.get("/listings/mine")),
  get: (id) => unwrap(api.get(`/listings/${id}`)),
  create: (formData) => unwrap(api.post("/listings", formData)),
  update: (id, formData) => unwrap(api.patch(`/listings/${id}`, formData)),
  cancel: (id) => unwrap(api.patch(`/listings/${id}/cancel`)),
  claim: (id, servings) => unwrap(api.post(`/listings/${id}/claims`, { servings })),
};

export const claimsApi = {
  mine: () => unwrap(api.get("/claims/mine")),
  cancel: (id) => unwrap(api.patch(`/claims/${id}/cancel`)),
  complete: (id, pickupCode) => unwrap(api.post(`/claims/${id}/complete`, { pickupCode })),
  review: (id, review) => unwrap(api.post(`/claims/${id}/review`, review)),
};

export const reviewsApi = {
  received: () => unwrap(api.get("/reviews/received")),
};

export const adminApi = {
  users: (status) => unwrap(api.get("/admin/users", { params: { status } })),
  setVerification: (id, status) => unwrap(api.patch(`/admin/users/${id}/verification`, { status })),
  stats: () => unwrap(api.get("/admin/stats")),
};
