// ──────────────────────────────────────────────────────────────
// src/lib/api.ts
// Centralised HTTP client. Every API call goes through here so
// we get consistent auth header injection, error handling, and
// base URL management in one place.
// ──────────────────────────────────────────────────────────────

import type {
  AuthResponse, PaginatedProducts, Product, Cart, Order,
  RegisterInput, LoginInput, CreateProductInput, UpdateProductInput,
  AddCartItemInput, UpdateCartItemInput, CheckoutInput, ProductQuery,
} from "@commerce/shared";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Get the stored JWT token from localStorage.
 * Returns null if not authenticated.
 */
function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

/**
 * Core fetch wrapper that:
 * 1. Prepends the API base URL
 * 2. Sets Content-Type and Authorization headers
 * 3. Parses JSON response
 * 4. Throws with the server's error message on non-2xx status
 */
async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };

  // Attach JWT if available
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Handle non-JSON responses (e.g. 204 No Content)
  if (res.status === 204) return undefined as T;

  const data = await res.json();

  if (!res.ok) {
    // Throw the server's error message so React Query can display it
    const error = new Error(data.message ?? "Request failed") as any;
    error.status = res.status;
    error.errors = data.errors;
    throw error;
  }

  return data as T;
}

// ─── Auth ────────────────────────────────────────────────────

export const authApi = {
  register: (data: RegisterInput) =>
    request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: LoginInput) =>
    request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Products ────────────────────────────────────────────────

export const productApi = {
  list: (params?: Partial<ProductQuery>) => {
    const searchParams = new URLSearchParams();
    if (params?.page) searchParams.set("page", String(params.page));
    if (params?.limit) searchParams.set("limit", String(params.limit));
    if (params?.category) searchParams.set("category", params.category);
    if (params?.search) searchParams.set("search", params.search);
    if (params?.sortBy) searchParams.set("sortBy", params.sortBy);

    const qs = searchParams.toString();
    return request<PaginatedProducts>(`/products${qs ? `?${qs}` : ""}`);
  },

  get: (id: string) =>
    request<Product>(`/products/${id}`),

  create: (data: CreateProductInput) =>
    request<Product>("/admin/products", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: UpdateProductInput) =>
    request<Product>(`/admin/products/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
};

// ─── Cart ────────────────────────────────────────────────────

export const cartApi = {
  get: () =>
    request<Cart>("/cart"),

  addItem: (data: AddCartItemInput) =>
    request<Cart>("/cart/items", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateItem: (itemId: string, data: UpdateCartItemInput) =>
    request<Cart>(`/cart/items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  removeItem: (itemId: string) =>
    request<Cart>(`/cart/items/${itemId}`, {
      method: "DELETE",
    }),
};

// ─── Orders ──────────────────────────────────────────────────

export const orderApi = {
  checkout: (data: CheckoutInput) =>
    request<Order>("/checkout", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: () =>
    request<Order[]>("/orders"),

  get: (id: string) =>
    request<Order>(`/orders/${id}`),

  updateStatus: (id: string, status: string) =>
    request<Order>(`/admin/orders/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};
