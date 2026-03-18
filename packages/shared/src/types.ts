// ──────────────────────────────────────────────────────────────
// packages/shared/src/types.ts
// Domain types shared across API, Web, and Mobile apps.
// Every interface here maps 1:1 to either a Prisma model or
// an API response shape, keeping the entire stack in sync.
// ──────────────────────────────────────────────────────────────

/** Supported roles for RBAC checks */
export type UserRole = "CUSTOMER" | "ADMIN";

/** Possible states in the order lifecycle (ordered) */
export type OrderStatus =
  | "PLACED"   // order just created from cart
  | "PAID"     // payment confirmed (simulated)
  | "PACKED"   // warehouse picked + packed
  | "SHIPPED"  // handed off to carrier
  | "DELIVERED"; // final state

// ─── User ────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: string; // ISO-8601
}

/** What the login/register endpoints return */
export interface AuthResponse {
  user: User;
  token: string; // JWT
}

// ─── Product / Catalog ───────────────────────────────────────
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;       // stored as cents in DB, exposed as dollars
  category: string;
  imageUrl: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

/** Shape returned by GET /products (paginated) */
export interface PaginatedProducts {
  data: Product[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ─── Cart ────────────────────────────────────────────────────
export interface CartItem {
  id: string;
  productId: string;
  product: Product;     // always populated via JOIN / populate
  quantity: number;
}

export interface Cart {
  id: string;
  userId: string;
  items: CartItem[];
  /** Computed on the server for display (sum of price × qty) */
  total: number;
}

// ─── Order ───────────────────────────────────────────────────
export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  shippingAddress: string;
  contactPhone: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Socket.io event payloads ────────────────────────────────
export interface OrderCreatedEvent {
  orderId: string;
  status: OrderStatus;
}

export interface OrderStatusUpdatedEvent {
  orderId: string;
  previousStatus: OrderStatus;
  newStatus: OrderStatus;
  updatedAt: string;
}

// ─── API error shape (consistent across all endpoints) ───────
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>; // field-level validation
}
