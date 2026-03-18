"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useOrders } from "@/hooks/useQueries";
import { useAppSelector } from "@/hooks/useStore";
import { ORDER_STATUS_LABELS } from "@commerce/shared";
import type { OrderStatus } from "@commerce/shared";
import { Spinner } from "@/components/ui/Spinner";
import { clsx } from "clsx";

// ──────────────────────────────────────────────────────────────
// Orders Page — list of all orders for the logged-in user.
// Each row links to the order detail page with live tracking.
// ──────────────────────────────────────────────────────────────

const statusColors: Record<OrderStatus, string> = {
  PLACED:    "bg-amber-50 text-amber-700 border-amber-200",
  PAID:      "bg-blue-50 text-blue-700 border-blue-200",
  PACKED:    "bg-indigo-50 text-indigo-700 border-indigo-200",
  SHIPPED:   "bg-purple-50 text-purple-700 border-purple-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function OrdersPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const user = useAppSelector((s) => s.auth.user);
  const { data: orders, isLoading } = useOrders();

  if (!mounted || isLoading) return <Spinner className="py-20" size="lg" />;

  if (!user) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <p className="text-surface-500 mb-4">Please sign in to view orders.</p>
        <Link href="/login" className="btn-primary">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <h1 className="font-display font-bold text-3xl text-surface-900 mb-8">Your Orders</h1>

      {!orders?.length ? (
        <div className="card p-12 text-center">
          <svg className="w-20 h-20 mx-auto text-surface-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-surface-400 mb-6">No orders yet</p>
          <Link href="/products" className="btn-primary">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              href={`/orders/${order.id}`}
              className="card p-5 flex flex-col sm:flex-row sm:items-center gap-4 hover:shadow-md hover:shadow-surface-900/10 transition-all"
            >
              {/* Order info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-mono text-xs text-surface-400">
                    #{order.id.slice(-8).toUpperCase()}
                  </span>
                  <span className={clsx("badge border", statusColors[order.status])}>
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <p className="text-sm text-surface-500">
                  {order.items.length} item{order.items.length !== 1 ? "s" : ""} &middot;{" "}
                  <span suppressHydrationWarning>
                    {new Date(order.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </p>
              </div>

              {/* Total */}
              <div className="text-right">
                <span className="font-display font-bold text-lg text-surface-900">
                  ${order.total.toFixed(2)}
                </span>
              </div>

              {/* Arrow */}
              <svg className="w-5 h-5 text-surface-300 flex-shrink-0 hidden sm:block" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
