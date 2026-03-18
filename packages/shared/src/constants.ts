// ──────────────────────────────────────────────────────────────
// packages/shared/src/constants.ts
// Centralised constants so the order lifecycle and category
// list stay in sync everywhere.
// ──────────────────────────────────────────────────────────────

import type { OrderStatus } from "./types";

/**
 * The fixed sequence an order progresses through.
 * Used by the backend simulator and the frontend progress bar.
 */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "PLACED",
  "PAID",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
];

/** Human-friendly labels for each status (for UI) */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PLACED: "Order Placed",
  PAID: "Payment Confirmed",
  PACKED: "Packed & Ready",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
};

/** Pre-defined product categories for seed data and filters */
export const PRODUCT_CATEGORIES = [
  "Electronics",
  "Clothing",
  "Books",
  "Home & Kitchen",
  "Sports",
] as const;

/** Delay (ms) between each status transition in the simulator */
export const STATUS_TRANSITION_DELAY_MS = 8_000;

/** Socket.io event names — single source of truth */
export const SOCKET_EVENTS = {
  ORDER_CREATED: "order.created",
  ORDER_STATUS_UPDATED: "order.status_updated",
  JOIN_ORDER_ROOM: "order.join",
  LEAVE_ORDER_ROOM: "order.leave",
} as const;
