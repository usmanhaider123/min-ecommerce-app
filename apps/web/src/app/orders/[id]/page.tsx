"use client";

// ──────────────────────────────────────────────────────────────
// Order Detail / Tracking Page
//
// This is the core realtime feature. On mount:
//   1. Fetches order data via TanStack Query
//   2. Joins the Socket.IO order room for live updates
//   3. Listens for Redux state changes from socket events
//   4. Invalidates the query cache on status change so the UI
//      reflects the new state immediately
//
// The OrderStatusTracker component shows visual progress.
// ──────────────────────────────────────────────────────────────

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useOrder, queryKeys } from "@/hooks/useQueries";
import { useSocket } from "@/hooks/useSocket";
import { useAppSelector } from "@/hooks/useStore";
import { ORDER_STATUS_LABELS } from "@commerce/shared";
import { OrderStatusTracker } from "@/components/orders/OrderStatusTracker";
import { Spinner } from "@/components/ui/Spinner";

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { id } = use(params);
  const queryClient = useQueryClient();
  const { data: order, isLoading } = useOrder(id);
  const { joinOrderRoom, leaveOrderRoom } = useSocket();
  const lastUpdate = useAppSelector((s) => s.socket.lastOrderUpdate);
  const isConnected = useAppSelector((s) => s.socket.isConnected);

  // ── Join/leave the socket room for this order ─────────────
  useEffect(() => {
    if (id && isConnected) {
      joinOrderRoom(id);
    }
    return () => {
      if (id) leaveOrderRoom(id);
    };
  }, [id, isConnected, joinOrderRoom, leaveOrderRoom]);

  // ── React to realtime status updates ──────────────────────
  // When a socket event arrives for THIS order, invalidate the
  // cache so TanStack Query refetches fresh data.
  useEffect(() => {
    if (lastUpdate && lastUpdate.orderId === id) {
      queryClient.invalidateQueries({
        queryKey: queryKeys.orders.detail(id),
      });
      // Also refresh the orders list in case user navigates back
      queryClient.invalidateQueries({
        queryKey: queryKeys.orders.all,
      });
    }
  }, [lastUpdate, id, queryClient]);

  if (isLoading) return <Spinner className="py-20" size="lg" />;

  if (!order) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-red-500 mb-4">Order not found.</p>
        <Link href="/orders" className="btn-secondary">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <nav className="flex items-center gap-2 text-sm text-surface-400 mb-2">
            <Link href="/orders" className="hover:text-brand-600 transition-colors">
              Orders
            </Link>
            <span>/</span>
            <span className="text-surface-600">#{order.id.slice(-8).toUpperCase()}</span>
          </nav>
          <h1 className="font-display font-bold text-3xl text-surface-900">
            Order Tracking
          </h1>
        </div>

        {/* Realtime indicator */}
        <div className="flex items-center gap-2">
          <div className={`w-2.5 h-2.5 rounded-full ${mounted && isConnected ? "bg-emerald-400 animate-pulse-soft" : "bg-surface-300"}`} />
          <span className="text-xs text-surface-400">
            {mounted && isConnected ? "Live updates active" : "Connecting..."}
          </span>
        </div>
      </div>

      {/* Status tracker */}
      <div className="card p-8 mb-8">
        <OrderStatusTracker currentStatus={order.status} />

        {order.status === "DELIVERED" && (
          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <p className="text-emerald-700 font-medium">
              Your order has been delivered! Thank you for shopping with us.
            </p>
          </div>
        )}

        {order.status !== "DELIVERED" && (
          <p className="text-center text-sm text-surface-400 mt-6">
            Current status: <span className="font-semibold text-surface-600">{ORDER_STATUS_LABELS[order.status]}</span>
            &nbsp;&middot;&nbsp;Updates appear automatically every ~8 seconds
          </p>
        )}
      </div>

      {/* Order details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Items */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-lg text-surface-900 mb-4">
            Items Ordered
          </h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-2 border-b border-surface-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-surface-800">
                    {item.productName}
                  </p>
                  <p className="text-xs text-surface-400">
                    Qty: {item.quantity} &times; ${item.productPrice.toFixed(2)}
                  </p>
                </div>
                <span className="text-sm font-medium text-surface-700">
                  ${(item.productPrice * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between mt-4 pt-4 border-t border-surface-100">
            <span className="font-display font-semibold text-surface-900">Total</span>
            <span className="font-display font-bold text-xl text-surface-900">
              ${order.total.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Shipping info */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-lg text-surface-900 mb-4">
            Shipping Details
          </h2>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-surface-400 uppercase tracking-wider">
                Address
              </label>
              <p className="text-sm text-surface-700 mt-1">{order.shippingAddress}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-surface-400 uppercase tracking-wider">
                Contact Phone
              </label>
              <p className="text-sm text-surface-700 mt-1">{order.contactPhone}</p>
            </div>
            <div>
              <label className="text-xs font-medium text-surface-400 uppercase tracking-wider">
                Order Date
              </label>
              <p className="text-sm text-surface-700 mt-1" suppressHydrationWarning>
                {new Date(order.createdAt).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            <div>
              <label className="text-xs font-medium text-surface-400 uppercase tracking-wider">
                Last Updated
              </label>
              <p className="text-sm text-surface-700 mt-1" suppressHydrationWarning>
                {new Date(order.updatedAt).toLocaleTimeString("en-US", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
