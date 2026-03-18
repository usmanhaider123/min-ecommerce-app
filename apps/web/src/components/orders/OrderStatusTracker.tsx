"use client";

import { ORDER_STATUS_FLOW, ORDER_STATUS_LABELS } from "@commerce/shared";
import type { OrderStatus } from "@commerce/shared";
import { clsx } from "clsx";

// ──────────────────────────────────────────────────────────────
// OrderStatusTracker — horizontal stepper showing the order's
// progress through: PLACED → PAID → PACKED → SHIPPED → DELIVERED.
//
// The current step pulses gently to indicate it's the active
// state. Completed steps show a check icon.
// ──────────────────────────────────────────────────────────────

interface Props {
  currentStatus: OrderStatus;
}

const statusIcons: Record<OrderStatus, string> = {
  PLACED: "📋",
  PAID: "💳",
  PACKED: "📦",
  SHIPPED: "🚚",
  DELIVERED: "✅",
};

export function OrderStatusTracker({ currentStatus }: Props) {
  const currentIndex = ORDER_STATUS_FLOW.indexOf(currentStatus);

  return (
    <div className="w-full">
      {/* Desktop: horizontal stepper */}
      <div className="flex items-center justify-between">
        {ORDER_STATUS_FLOW.map((status, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;
          const isPending = index > currentIndex;

          return (
            <div key={status} className="flex-1 flex flex-col items-center relative">
              {/* Connector line (before this step) */}
              {index > 0 && (
                <div
                  className={clsx(
                    "absolute top-5 right-1/2 w-full h-0.5 -translate-y-1/2",
                    isCompleted || isCurrent ? "bg-brand-500" : "bg-surface-200"
                  )}
                  style={{ zIndex: 0 }}
                />
              )}

              {/* Step circle */}
              <div
                className={clsx(
                  "relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-500",
                  isCompleted && "bg-brand-500 text-white shadow-md shadow-brand-500/30",
                  isCurrent && "bg-brand-600 text-white shadow-lg shadow-brand-600/40 animate-pulse-soft ring-4 ring-brand-100",
                  isPending && "bg-surface-100 text-surface-400"
                )}
              >
                {isCompleted ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  <span className="text-sm">{statusIcons[status]}</span>
                )}
              </div>

              {/* Label */}
              <span
                className={clsx(
                  "mt-2 text-xs font-medium text-center",
                  isCurrent ? "text-brand-700 font-semibold" : isCompleted ? "text-surface-600" : "text-surface-400"
                )}
              >
                {ORDER_STATUS_LABELS[status]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
