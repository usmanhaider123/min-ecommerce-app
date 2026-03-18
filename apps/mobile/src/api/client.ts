// ──────────────────────────────────────────────────────────────
// src/api/client.ts
// Centralised HTTP client for the mobile app.
//
// Mirrors the web app's api.ts exactly — same endpoints, same
// response types, same error shape. The only difference is token
// storage: we use expo-secure-store instead of localStorage.
// ──────────────────────────────────────────────────────────────

import Constants from "expo-constants";
import * as SecureStore from "expo-secure-store";
import type {
  AuthResponse,
  PaginatedProducts,
  Product,
  Cart,
  Order,
} from "@commerce/shared";
import type {
  RegisterInput,
  LoginInput,
  AddCartItemInput,
  UpdateCartItemInput,
  CheckoutInput,
  ProductQuery,
} from "@commerce/shared";

// ─── Configuration ──────────────────────────────────────────
// Priority:
//   1. EXPO_PUBLIC_API_URL in .env — use for production/staging deployments.
//   2. Derived from Metro's hostUri at runtime — automatically correct for
//      any network (home, office, hotspot) without editing .env.
//      Constants.expoConfig.hostUri = "<ip>:<metroPort>" e.g. "172.20.10.5:8081"
//   3. localhost fallback for iOS simulator.
function resolveBaseUrl(): string {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const host = hostUri.split(":")[0];
    return `http://${host}:4000`;
  }
  return "http://localhost:4000";
}

const BASE_URL = resolveBaseUrl();

// ─── Token management ───────────────────────────────────────
// We keep an in-memory copy so synchronous callers don't need
// to await SecureStore on every request. The cached value is
// synced whenever setToken / clearToken is called.
let cachedToken: string | null = null;

export async function loadToken(): Promise<string | null> {
  try {
    cachedToken = await SecureStore.getItemAsync("token");
  } catch {
    cachedToken = null;
  }
  return cachedToken;
}

export async function setToken(token: string): Promise<void> {
  cachedToken = token;
  await SecureStore.setItemAsync("token", token);
}

export async function clearToken(): Promise<void> {
  cachedToken = null;
  await SecureStore.deleteItemAsync("token");
}

export function getToken(): string | null {
  return cachedToken;
}

// ─── Core fetch wrapper ─────────────────────────────────────

export class ApiError extends Error {
  status: number;
  errors?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...((options.headers as Record<string, string>) ?? {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  // Handle 204 No Content (e.g. after delete)
  if (res.status === 204) return undefined as T;

  const data = await res.json();

  if (!res.ok) {
    throw new ApiError(
      data.message ?? "Request failed",
      res.status,
      data.errors
    );
  }

  return data as T;
}

// ─── Auth ───────────────────────────────────────────────────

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

// ─── Products ───────────────────────────────────────────────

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

  get: (id: string) => request<Product>(`/products/${id}`),
};

// ─── Cart ───────────────────────────────────────────────────

export const cartApi = {
  get: () => request<Cart>("/cart"),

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

// ─── Orders ─────────────────────────────────────────────────

export const orderApi = {
  checkout: (data: CheckoutInput) =>
    request<Order>("/checkout", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  list: () => request<Order[]>("/orders"),

  get: (id: string) => request<Order>(`/orders/${id}`),
};
